"""Phân tích hạ tầng thụ động 5 lớp, kiểm tra trạng thái web và gom cụm máy chủ cho CS3."""

import argparse
from collections import defaultdict
from datetime import datetime, timezone
import json
import os
import re
import subprocess
import sys
import time
import requests

TIMEOUT_DIG = 25
TIMEOUT_HTTP = 30
TIMEOUT_RDAP = 40
HEADERS = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"}
IPV4_RE = re.compile(r"^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$")

CDN_WAF_KEYWORDS = (
    "cloudflare", "akamai", "fastly", "cloudfront", "incapsula",
    "imperva", "sucuri", "ddos-guard", "stackpath", "vercel",
    "netlify", "github", "google", "amazon",
)

ABUSED_PAAS_SUFFIXES = (
    "pages.dev", "workers.dev", "vercel.app", "netlify.app",
    "firebaseapp.com", "web.app", "github.io", "gitlab.io",
    "weebly.com", "wixsite.com", "000webhostapp.com", "blogspot.com",
    "sites.google.com", "duckdns.org", "ngrok-free.app", "ngrok.io",
    "herokuapp.com", "glitch.me", "replit.co", "azurewebsites.net",
    "cloudfront.net", "s3.amazonaws.com", "trycloudflare.com",
)

SECOND_LEVEL_SUFFIXES = {
    "co.uk", "org.uk", "ac.uk", "com.au", "net.au", "org.au",
    "com.vn", "net.vn", "org.vn", "edu.vn", "gov.vn",
    "co.jp", "ne.jp", "or.jp", "com.br", "com.sg",
    "co.nz", "co.za", "com.mx", "com.tw", "com.hk", "co.kr", "co.in",
}


def extract_root_domain(domain: str) -> str:
    """Rút trích tên miền gốc có thể đăng ký từ tên miền đầy đủ hoặc subdomain."""
    clean = domain.strip().lower().rstrip(".")
    parts = [p for p in clean.split(".") if p]
    if len(parts) <= 2:
        return clean
    last_two = ".".join(parts[-2:])
    if last_two in SECOND_LEVEL_SUFFIXES and len(parts) >= 3:
        return ".".join(parts[-3:])
    return last_two


def is_abused_paas(domain: str) -> bool:
    """Kiểm tra tên miền thuộc hạ tầng PaaS dùng chung để tránh lấy nhầm tuổi tên miền nhà cung cấp."""
    return any(domain == suf or domain.endswith("." + suf) for suf in ABUSED_PAAS_SUFFIXES)


def run_cmd(args: list[str], timeout_sec: int, retries: int = 2) -> list[str]:
    """Chạy lệnh hệ thống có thử lại khi mạng Tor DNS nghẽn tạm thời."""
    for attempt in range(retries):
        try:
            proc = subprocess.run(
                args,
                capture_output=True,
                text=True,
                timeout=timeout_sec,
                check=False,
            )
            lines = [
                line.strip()
                for line in proc.stdout.splitlines()
                if line.strip() and not line.strip().startswith(";;")
            ]
            if lines or attempt == retries - 1:
                return lines
        except Exception:
            pass
        if attempt < retries - 1:
            time.sleep(2)
    return []


def layer1_dns_mail(domain: str, root_domain: str) -> dict:
    """Lớp 1: Truy vấn bản ghi A (lọc sạch CNAME), CNAME, NS, MX và trạng thái HTTP đầu trang."""
    raw_a = run_cmd(["dig", "+short", "+time=8", "+tries=3", "A", domain], TIMEOUT_DIG)
    ipv4_list = [line for line in raw_a if IPV4_RE.match(line)]

    cname_direct = run_cmd(["dig", "+short", "+time=8", "+tries=3", "CNAME", domain], TIMEOUT_DIG)
    cname_from_a = [line for line in raw_a if not IPV4_RE.match(line)]
    cname_chain = []
    for item in cname_direct + cname_from_a:
        val = item.rstrip(".").lower()
        if val and val not in cname_chain:
            cname_chain.append(val)

    ns_raw = run_cmd(["dig", "+short", "+time=8", "+tries=3", "NS", domain], TIMEOUT_DIG)
    if not ns_raw and root_domain != domain:
        ns_raw = run_cmd(["dig", "+short", "+time=8", "+tries=3", "NS", root_domain], TIMEOUT_DIG)
    ns_records = sorted({line.rstrip(".").lower() for line in ns_raw if line})
    is_paypal_ns = any(ns == "paypal.com" or ns.endswith(".paypal.com") for ns in ns_records)

    mx_raw = run_cmd(["dig", "+short", "+time=8", "+tries=3", "MX", domain], TIMEOUT_DIG)
    if not mx_raw and root_domain != domain:
        mx_raw = run_cmd(["dig", "+short", "+time=8", "+tries=3", "MX", root_domain], TIMEOUT_DIG)
    mx_records = [line.rstrip(".").lower() for line in mx_raw if line]

    http_status = None
    http_location = ""
    if ipv4_list:
        for scheme in ("https", "http"):
            try:
                resp = requests.head(f"{scheme}://{domain}", headers=HEADERS, timeout=15, allow_redirects=False)
                http_status = resp.status_code
                http_location = str(resp.headers.get("Location", "") or "")
                break
            except Exception:
                continue
        if http_status is None:
            http_status = "UNREACHABLE"

    return {
        "ipv4": ipv4_list[0] if ipv4_list else "",
        "all_ipv4": ipv4_list,
        "cname_chain": cname_chain,
        "ns": ns_records,
        "is_paypal_ns": is_paypal_ns,
        "mx": mx_records,
        "has_mx": len(mx_records) > 0,
        "http_status": http_status,
        "http_location": http_location,
    }


def classify_hosting(org: str) -> str:
    """Phân loại IP thuộc lớp trung gian CDN/WAF hay máy chủ VPS gốc."""
    if not org:
        return "Unknown"
    low = org.lower()
    if any(kw in low for kw in CDN_WAF_KEYWORDS):
        return "CDN/WAF"
    return "Dedicated/VPS Origin"


def _get_with_retry(url: str, headers: dict, timeout_sec: int, retries: int = 2) -> requests.Response | None:
    """Gửi yêu cầu HTTP GET có thử lại khi gặp timeout qua mạng Tor."""
    for attempt in range(retries):
        try:
            return requests.get(url, headers=headers, timeout=timeout_sec)
        except Exception:
            if attempt < retries - 1:
                time.sleep(2)
    return None


def layer2_ipinfo(ip: str, cache: dict[str, dict]) -> dict:
    """Lớp 2: Tra cứu ASN/tổ chức từ ipinfo.io, dự phòng sang ipwho.is và ip-api.com."""
    if not ip:
        return {"org": "", "city": "", "country": "", "hosting_type": "Unknown", "source": "none"}
    if ip in cache:
        return cache[ip]

    rate_limited = False
    resp = _get_with_retry(f"https://ipinfo.io/{ip}/json", HEADERS, TIMEOUT_HTTP)
    if resp is not None:
        if resp.status_code == 200:
            data = resp.json()
            org = str(data.get("org", "") or "")
            if org:
                info = {
                    "org": org,
                    "city": str(data.get("city", "") or ""),
                    "country": str(data.get("country", "") or ""),
                    "hosting_type": classify_hosting(org),
                    "source": "ipinfo.io",
                }
                cache[ip] = info
                return info
        elif resp.status_code in (403, 429):
            rate_limited = True

    resp2 = _get_with_retry(f"https://ipwho.is/{ip}", HEADERS, TIMEOUT_HTTP)
    if resp2 is not None:
        if resp2.status_code == 200:
            data2 = resp2.json()
            if data2.get("success") is True:
                conn = data2.get("connection") or {}
                asn = conn.get("asn")
                org_name = str(conn.get("org") or conn.get("isp") or "")
                org = f"AS{asn} {org_name}".strip() if asn else org_name
                info = {
                    "org": org,
                    "city": str(data2.get("city", "") or ""),
                    "country": str(data2.get("country_code", "") or ""),
                    "hosting_type": classify_hosting(org),
                    "source": "ipwho.is",
                }
                cache[ip] = info
                return info
        elif resp2.status_code in (403, 429):
            rate_limited = True

    resp3 = _get_with_retry(
        f"http://ip-api.com/json/{ip}?fields=status,countryCode,city,as,org",
        HEADERS,
        TIMEOUT_HTTP,
    )
    if resp3 is not None and resp3.status_code == 200:
        data3 = resp3.json()
        if data3.get("status") == "success":
            org = str(data3.get("as") or data3.get("org") or "")
            info = {
                "org": org,
                "city": str(data3.get("city", "") or ""),
                "country": str(data3.get("countryCode", "") or ""),
                "hosting_type": classify_hosting(org),
                "source": "ip-api.com",
            }
            cache[ip] = info
            return info

    fallback_type = "RATE_LIMITED" if rate_limited else "Lookup_Failed"
    info = {"org": "", "city": "", "country": "", "hosting_type": fallback_type, "source": "failed"}
    cache[ip] = info
    return info


def layer3_shodan_internetdb(ip: str, cache: dict[str, dict]) -> dict:
    """Lớp 3: Lấy cổng mở, hostname dùng chung, thẻ và lỗ hổng thụ động từ Shodan InternetDB."""
    empty = {"ports": [], "hostnames": [], "tags": [], "vulns": []}
    if not ip:
        return empty
    if ip in cache:
        return cache[ip]

    result = dict(empty)
    resp = _get_with_retry(f"https://internetdb.shodan.io/{ip}", HEADERS, TIMEOUT_HTTP)
    if resp is not None and resp.status_code == 200:
        try:
            data = resp.json()
            result = {
                "ports": data.get("ports", []) or [],
                "hostnames": data.get("hostnames", []) or [],
                "tags": data.get("tags", []) or [],
                "vulns": data.get("vulns", []) or [],
            }
        except Exception:
            pass

    cache[ip] = result
    return result


def parse_iso_utc(raw_date: str) -> datetime | None:
    """Chuẩn hóa chuỗi ngày đăng ký về UTC để tính tuổi tên miền an toàn."""
    if not raw_date:
        return None
    text = raw_date.strip()
    candidates = [text.replace("Z", "+00:00")]
    if "T" in text:
        candidates.append(text.split("T", 1)[0])
    if " " in text:
        candidates.append(text.split(" ", 1)[0])

    for cand in candidates:
        try:
            dt = datetime.fromisoformat(cand)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(timezone.utc)
        except ValueError:
            continue

    for fmt in ("%Y-%m-%d", "%d-%b-%Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(text[:11].strip(), fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    return None


def _extract_rdap_registrar(data: dict) -> str:
    """Rút trích tên nhà đăng ký từ danh sách thực thể trong phản hồi RDAP."""
    for entity in data.get("entities", []) or []:
        roles = [r.lower() for r in (entity.get("roles") or [])]
        if "registrar" not in roles:
            continue
        vcard = entity.get("vcardArray")
        if isinstance(vcard, list) and len(vcard) >= 2 and isinstance(vcard[1], list):
            for prop in vcard[1]:
                if isinstance(prop, list) and len(prop) >= 4 and prop[0] == "fn":
                    return str(prop[3]).strip()
        if entity.get("handle"):
            return str(entity["handle"]).strip()
    return ""


def _extract_rdap_abuse_email(entities: list) -> str:
    """Tìm đệ quy địa chỉ email báo cáo lạm dụng (abuse) trong cây thực thể RDAP."""
    for entity in entities or []:
        if not isinstance(entity, dict):
            continue
        roles = [r.lower() for r in (entity.get("roles") or [])]
        if "abuse" in roles:
            vcard = entity.get("vcardArray")
            if isinstance(vcard, list) and len(vcard) >= 2 and isinstance(vcard[1], list):
                for prop in vcard[1]:
                    if isinstance(prop, list) and len(prop) >= 4 and prop[0] == "email":
                        return str(prop[3]).strip()
        nested = _extract_rdap_abuse_email(entity.get("entities", []) or [])
        if nested:
            return nested
    return ""


def layer4_domain_age(root_domain: str, now_utc: datetime, cache: dict[str, dict], skip_paas: bool = False) -> dict:
    """Lớp 4: Truy vấn ngày đăng ký, registrar và abuse email qua RDAP HTTPS và dự phòng WHOIS."""
    if skip_paas:
        return {
            "root_domain": root_domain,
            "creation_date": "",
            "domain_age_days": None,
            "registrar": "",
            "abuse_email": "",
            "whois_source": "skipped_paas",
        }
    if root_domain in cache:
        return cache[root_domain]

    creation_date = ""
    registrar = ""
    abuse_email = ""
    source = "none"

    resp = _get_with_retry(
        f"https://rdap.org/domain/{root_domain}",
        {"Accept": "application/rdap+json, application/json", **HEADERS},
        TIMEOUT_RDAP,
    )
    if resp is not None and resp.status_code == 200:
        try:
            data = resp.json()
            for ev in data.get("events", []) or []:
                action = str(ev.get("eventAction", "")).lower()
                if action in ("registration", "created") and ev.get("eventDate"):
                    creation_date = str(ev["eventDate"]).strip()
                    source = "rdap"
                    break
            registrar = _extract_rdap_registrar(data)
            abuse_email = _extract_rdap_abuse_email(data.get("entities", []) or [])
        except Exception:
            pass

    if not creation_date or not registrar:
        lines = run_cmd(["whois", root_domain], 30)
        for line in lines:
            low = line.lower()
            if not creation_date and any(k in low for k in ("creation date:", "created:", "registered on:", "registration time:")):
                creation_date = line.split(":", 1)[1].strip()
                if source == "none":
                    source = "whois"
            elif not registrar and low.startswith("registrar:"):
                registrar = line.split(":", 1)[1].strip()
            elif not abuse_email and "abuse contact email:" in low:
                abuse_email = line.split(":", 1)[1].strip()

    dt = parse_iso_utc(creation_date)
    age_days = max(0, (now_utc - dt).days) if dt else None

    result = {
        "root_domain": root_domain,
        "creation_date": creation_date,
        "domain_age_days": age_days,
        "registrar": registrar,
        "abuse_email": abuse_email,
        "whois_source": source,
    }
    cache[root_domain] = result
    return result


def layer5_cluster_infrastructure(records: list[dict]) -> dict:
    """Lớp 5: Tự động gom cụm tên miền dùng chung IPv4, ASN hoặc máy chủ tên NS."""
    by_ip: dict[str, list[dict]] = defaultdict(list)
    by_asn: dict[str, list[str]] = defaultdict(list)
    by_ns: dict[str, list[str]] = defaultdict(list)

    for rec in records:
        dom = rec["domain"]
        ip = rec["dns"]["ipv4"]
        org = rec["ipinfo"]["org"]
        if ip:
            by_ip[ip].append(rec)
        if org:
            by_asn[org].append(dom)
        for ns in rec["dns"]["ns"]:
            by_ns[ns].append(dom)

    shared_ip_clusters = []
    for ip, items in sorted(by_ip.items()):
        if len(items) < 2:
            continue
        hosting = items[0]["ipinfo"]["hosting_type"]
        note = (
            "IP thuộc lớp trung gian CDN/WAF; giữ mức tin cậy A2 và không kết luận đơn nhất chủ thể."
            if hosting == "CDN/WAF"
            else "Nhiều tên miền trỏ về cùng IP Dedicated/VPS Origin; nghi ngờ cao dùng chung hạ tầng chiến dịch."
        )
        shared_ip_clusters.append({
            "ipv4": ip,
            "hosting_type": hosting,
            "org": items[0]["ipinfo"]["org"],
            "domains": sorted(x["domain"] for x in items),
            "note": note,
        })

    shared_asn_clusters = [
        {"asn_org": org, "domains": sorted(set(doms))}
        for org, doms in sorted(by_asn.items())
        if len(set(doms)) >= 2
    ]
    shared_ns_clusters = [
        {"nameserver": ns, "domains": sorted(set(doms))}
        for ns, doms in sorted(by_ns.items())
        if len(set(doms)) >= 2
    ]

    return {
        "shared_ip": shared_ip_clusters,
        "shared_asn": shared_asn_clusters,
        "shared_ns": shared_ns_clusters,
    }


def format_pivot_text(generated_utc: str, records: list[dict], clusters: dict) -> str:
    """Xuất báo cáo văn bản ngắn gọn phục vụ kiểm tra nhanh trên Terminal và chụp ảnh."""
    lines = [
        f"=== PHAN TICH HA TANG THU DONG 5 LOP ({generated_utc}) ===",
        f"Tong ten mien phan tich: {len(records)}",
        "",
    ]
    for rec in records:
        dns = rec["dns"]
        ipinfo = rec["ipinfo"]
        shodan = rec["shodan"]
        reg = rec["registration"]
        cohosted = ", ".join(shodan["hostnames"][:5]) if shodan["hostnames"] else "NONE"
        if reg["whois_source"] == "skipped_paas":
            rdap_line = "RDAP/Age : SKIPPED (Shared PaaS/Hosting)"
        else:
            age_str = f"{reg['domain_age_days']} ngay" if reg["domain_age_days"] is not None else "N/A"
            rdap_line = f"RDAP/Age : created={reg['creation_date'] or 'N/A'} | age={age_str} | registrar={reg['registrar'] or 'N/A'} | abuse={reg['abuse_email'] or 'N/A'}"

        lines.extend([
            f"========== {rec['domain']} ({rec['infra_context']}) ==========",
            f"DNS_IPv4 : {dns['ipv4'] or 'NONE'} | HTTP={dns['http_status'] or 'DEAD_NXDOMAIN'} | CNAME: {', '.join(dns['cname_chain']) or 'NONE'}",
            f"DNS_NS   : {', '.join(dns['ns']) or 'NONE'} (PayPal_NS={dns['is_paypal_ns']}) | MX={dns['has_mx']}",
            f"IPInfo   : {ipinfo['org'] or 'NONE'} | {ipinfo['city']} {ipinfo['country']} | Loai={ipinfo['hosting_type']} ({ipinfo['source']})",
            f"ShodanDB : ports={shodan['ports']} | tags={shodan['tags']} | vulns={shodan['vulns']} | co-hosted={cohosted}",
            rdap_line,
            "",
        ])

    lines.append("=== GOM CUM HA TANG DUNG CHUNG (CLUSTERING) ===")
    if not any(clusters.values()):
        lines.append("Khong ghi nhan cum dung chung IPv4/ASN/NS tu 2 ten mien tro len.")
    for c in clusters["shared_ip"]:
        lines.append(f"[IP Cluster] {c['ipv4']} ({c['hosting_type']} - {c['org']}): {', '.join(c['domains'])}")
        lines.append(f"  -> Nhan dinh: {c['note']}")
    for c in clusters["shared_asn"]:
        lines.append(f"[ASN Cluster] {c['asn_org']}: {', '.join(c['domains'])}")
    for c in clusters["shared_ns"]:
        lines.append(f"[NS Cluster] {c['nameserver']}: {', '.join(c['domains'])}")

    return "\n".join(lines) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description="Phân tích hạ tầng thụ động 5 lớp cho OSINT CS3.")
    parser.add_argument("--targets", required=True, help="Đường dẫn tệp chứa danh sách tên miền cần phân tích.")
    parser.add_argument("--out-json", required=True, help="Đường dẫn tệp JSON đầu ra.")
    parser.add_argument("--out-txt", required=True, help="Đường dẫn tệp văn bản tóm tắt đầu ra.")
    args = parser.parse_args()

    if not os.path.exists(args.targets):
        print(f"[ERROR] Khong tim thay tep muc tieu: {args.targets}", file=sys.stderr)
        sys.exit(1)

    targets = []
    with open(args.targets, encoding="utf-8") as f:
        for line in f:
            dom = line.strip().lower().lstrip("*.")
            if dom and not dom.startswith("#") and dom not in targets:
                targets.append(dom)

    now_utc = datetime.now(timezone.utc)
    generated_str = now_utc.strftime("%Y-%m-%dT%H:%M:%SZ")

    ipinfo_cache: dict[str, dict] = {}
    shodan_cache: dict[str, dict] = {}
    rdap_cache: dict[str, dict] = {}

    records = []
    for dom in targets:
        root_dom = extract_root_domain(dom)
        paas_flag = is_abused_paas(dom)
        dns_info = layer1_dns_mail(dom, root_dom)
        ip = dns_info["ipv4"]
        ip_info = layer2_ipinfo(ip, ipinfo_cache)
        shodan_info = layer3_shodan_internetdb(ip, shodan_cache)
        reg_info = layer4_domain_age(root_dom, now_utc, rdap_cache, skip_paas=paas_flag)

        records.append({
            "analyzed_at_utc": generated_str,
            "domain": dom,
            "infra_context": "abused_paas" if paas_flag else "attacker_domain",
            "dns": dns_info,
            "ipinfo": ip_info,
            "shodan": shodan_info,
            "registration": reg_info,
        })

    clusters = layer5_cluster_infrastructure(records)

    for out_path in (args.out_json, args.out_txt):
        parent = os.path.dirname(out_path)
        if parent:
            os.makedirs(parent, exist_ok=True)

    payload = {
        "generated_at_utc": generated_str,
        "total_targets": len(records),
        "domains": records,
        "clusters": clusters,
    }
    with open(args.out_json, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

    pivot_text = format_pivot_text(generated_str, records, clusters)
    with open(args.out_txt, "w", encoding="utf-8") as f:
        f.write(pivot_text)

    print(f"[{generated_str}] Infra analysis completed: targets={len(records)}, ip_clusters={len(clusters['shared_ip'])}, ns_clusters={len(clusters['shared_ns'])}")


if __name__ == "__main__":
    main()
