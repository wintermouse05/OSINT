"""Bộ chấm điểm rủi ro 2 lớp, chuẩn hóa nguồn và phát cảnh báo sớm chống lặp cho CS3."""

import argparse
from datetime import datetime, timezone
import json
import os
import re
import sys
import unicodedata
from urllib.parse import unquote, urlparse

BRAND = "paypal"
IPV4_RE = re.compile(r"^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$")

# Ánh xạ ký tự đồng dạng (ASCII leetspeak, Cyrillic, Greek, Latin mở rộng) về ASCII chuẩn
HOMOGLYPH_MAP = str.maketrans({
    "1": "l", "0": "o", "4": "a", "3": "e", "5": "s",
    "\u0430": "a", "\u0435": "e", "\u043e": "o", "\u0440": "p",
    "\u0441": "c", "\u0443": "y", "\u0445": "x", "\u0456": "i", "\u04cf": "l",
    "\u03b1": "a", "\u03b5": "e", "\u03bf": "o", "\u03c1": "p", "\u03c5": "y", "\u03b9": "i",
    "\u0251": "a", "\u2113": "l", "\u0131": "i",
})

# Danh sách từ/thương hiệu hợp pháp gần âm để loại trừ dương tính giả khi dùng Damerau-Levenshtein d <= 1
NEGATIVE_EXCLUSION_WORDS = frozenset({
    "paypak", "paypass", "payplan", "payday", "paypad",
    "paypage", "payper", "payplus", "papal", "payload",
    "payment", "payments", "paypalish",
})

# Các hậu tố hạ tầng PaaS/hosting miễn phí thường bị lạm dụng dựng trang phishing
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

CONFIRMED_FEED_SOURCES = ("openphish", "phishing_db")
FAST_FEED_MARKERS = ("pay", "p4y", "pey", "aypal", "pypal", "xn--", "%")
HIGH_RISK_TLDS = (
    ".xyz", ".top", ".cfd", ".icu", ".shop", ".online", ".site", ".click",
    ".tk", ".ml", ".ga", ".cf", ".buzz", ".vip", ".live", ".work", ".support",
)

FALLBACK_OFFICIAL_ROOTS = ("paypal.com", "paypalinc.com", "paypalcorp.com", "paypalobjects.com")
FALLBACK_LURE_WORDS = ("login", "verify", "secure", "signin", "account", "update", "billing", "support")


def load_word_list(filename: str, run_dir: str, fallback: tuple[str, ...]) -> tuple[str, ...]:
    """Đọc tệp cấu hình danh sách từ (allowlist hoặc từ điển lure), bỏ qua dòng chú thích #."""
    script_dir = os.path.dirname(os.path.abspath(__file__))
    candidates = (
        f"/media/sf_osint_scripts/{filename}",
        os.path.join(script_dir, filename),
        os.path.join(run_dir, "scripts", filename),
        filename,
    )
    for path in candidates:
        if os.path.exists(path):
            items = []
            with open(path, encoding="utf-8") as f:
                for line in f:
                    s = line.strip().lower()
                    if s and not s.startswith("#") and s not in items:
                        items.append(s)
            if items:
                return tuple(items)
    print(f"[WARN] Khong tim thay tep {filename}; su dung danh sach du phong toi gian ({len(fallback)} muc).", file=sys.stderr)
    return fallback


def normalize_domain(name: str) -> str:
    """Chuẩn hóa tên miền về chữ thường, loại bỏ tiền tố wildcard nếu có."""
    return name.lower().strip().lstrip("*.").rstrip(".")


def is_ipv4(value: str) -> bool:
    """Nhận diện địa chỉ IPv4 trần để tách khỏi tập kiểm chứng chuyên cho tên miền."""
    return bool(IPV4_RE.match(value))


def extract_root_domain(domain: str) -> str:
    """Rút trích tên miền gốc (eTLD+1) phục vụ phân tách vị trí thương hiệu trong subdomain."""
    parts = [p for p in domain.split(".") if p]
    if len(parts) <= 2:
        return domain
    last_two = ".".join(parts[-2:])
    if last_two in SECOND_LEVEL_SUFFIXES and len(parts) >= 3:
        return ".".join(parts[-3:])
    return last_two


def is_abused_paas(domain: str) -> bool:
    """Kiểm tra tên miền thuộc các nền tảng PaaS/hosting miễn phí thường bị lạm dụng."""
    return any(domain == suf or domain.endswith("." + suf) for suf in ABUSED_PAAS_SUFFIXES)


def decode_idna_safe(domain: str) -> str:
    """Giải mã Punycode (xn--) sang Unicode phục vụ nhận diện homograph mà vẫn giữ khóa ASCII."""
    if "xn--" not in domain:
        return domain
    try:
        return domain.encode("ascii").decode("idna").lower()
    except Exception:
        return domain


def normalize_for_brand(text: str) -> str:
    """Chuẩn hóa NFKC và quy đổi ký tự đồng dạng trên chuỗi đã giải mã."""
    nfkc = unicodedata.normalize("NFKC", text).lower()
    return nfkc.translate(HOMOGLYPH_MAP).replace("rn", "m")


def damerau_levenshtein(a: str, b: str) -> int:
    """Tính khoảng cách chỉnh sửa Damerau-Levenshtein (chèn, xóa, thay thế, đảo 2 ký tự kề)."""
    la, lb = len(a), len(b)
    if abs(la - lb) > 2:
        return abs(la - lb)
    dp = [[0] * (lb + 1) for _ in range(la + 1)]
    for i in range(la + 1):
        dp[i][0] = i
    for j in range(lb + 1):
        dp[0][j] = j
    for i in range(1, la + 1):
        for j in range(1, lb + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            dp[i][j] = min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost,
            )
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                dp[i][j] = min(dp[i][j], dp[i - 2][j - 2] + cost)
    return dp[la][lb]


def is_official_brand(domain: str, official_roots: tuple[str, ...]) -> bool:
    """Loại trừ các tên miền chính thức của PayPal đã xác minh quyền sở hữu."""
    return any(domain == r or domain.endswith("." + r) for r in official_roots)


def match_brand_similarity(domain: str) -> bool:
    """Kiểm tra giả mạo thương hiệu bằng chuẩn hóa homoglyph và Damerau-Levenshtein d <= 1."""
    decoded = decode_idna_safe(domain)
    tokens = re.split(r"[.-]+", decoded)
    for token in tokens:
        cleaned = normalize_for_brand(token)
        if not cleaned or cleaned in NEGATIVE_EXCLUSION_WORDS:
            continue
        if BRAND in cleaned:
            return True
        if damerau_levenshtein(cleaned, BRAND) <= 1:
            return True
    return False


def match_full_url_brand(url: str, host: str) -> bool:
    """Khớp thương hiệu trên toàn bộ URL đã giải mã phần trăm (%xx), Punycode và NFKC."""
    if not is_ipv4(host) and match_brand_similarity(host):
        return True
    decoded_url = unquote(url)
    return BRAND in normalize_for_brand(decoded_url)


def detect_brand_position(domain: str, sample_urls: list[str]) -> tuple[str, bool]:
    """Xác định vị trí thương hiệu (root_domain / subdomain / url_path) và lỗi giả mạo subdomain."""
    root_dom = extract_root_domain(domain)
    if domain != root_dom and not is_abused_paas(domain):
        sub_part = domain[: -(len(root_dom) + 1)]
        sub_norm = normalize_for_brand(decode_idna_safe(sub_part))
        root_has_brand = match_brand_similarity(root_dom)
        # Bắt thủ đoạn đặt paypal.com.<domain_la> hoặc paypal-<tu>.<domain_la> trên phần subdomain
        if not root_has_brand and ("paypal.com" in sub_norm or match_brand_similarity(sub_part)):
            return "subdomain", True

    if match_brand_similarity(domain):
        return ("subdomain" if is_abused_paas(domain) else "root_domain"), False

    for u in sample_urls:
        if BRAND in normalize_for_brand(unquote(u)):
            return "url_path", False
    return "none", False


def parse_utc_timestamp(raw_ts: str) -> datetime | None:
    """Chuẩn hóa nhiều định dạng thời gian về datetime UTC có múi giờ đầy đủ."""
    if not raw_ts:
        return None
    text = raw_ts.strip()
    try:
        dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except ValueError:
        pass

    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d"):
        try:
            return datetime.strptime(text[:19].strip(), fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    return None


def load_json_list(path: str) -> list:
    """Đọc tệp JSON dạng mảng an toàn để không gián đoạn tiến trình nếu tệp rỗng."""
    if not os.path.exists(path) or os.path.getsize(path) < 3:
        return []
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, list) else []
    except Exception:
        return []


def load_url_feed_lines(path: str, prefilter: bool = False) -> list[tuple[str, str]]:
    """Đọc danh sách URL hoặc tên miền từ tệp feed; bật prefilter cho tệp lớn để tăng tốc."""
    items = []
    if not os.path.exists(path) or os.path.getsize(path) == 0:
        return items
    with open(path, encoding="utf-8", errors="ignore") as f:
        for line in f:
            s = line.strip()
            if not s or s.startswith("#"):
                continue
            if prefilter:
                low = s.lower()
                if not any(m in low for m in FAST_FEED_MARKERS):
                    continue
            host = urlparse(s).hostname if "://" in s else s.split("/", 1)[0]
            if host:
                items.append((normalize_domain(host), s))
    return items


def load_phishstats(path: str) -> list[tuple[str, str, str]]:
    """Đọc danh sách URL và thời gian ghi nhận từ PhishStats JSON."""
    out = []
    for item in load_json_list(path):
        if isinstance(item, dict):
            url = str(item.get("url", "") or "").strip()
            ts = str(item.get("date", "") or "").strip()
            host = urlparse(url).hostname if "://" in url else ""
            if host:
                out.append((normalize_domain(host), url, ts))
    return out


def load_urlscan(path: str) -> list[tuple[str, str, str]]:
    """Đọc tên miền, URL trang và thời điểm quét từ urlscan.io."""
    if not os.path.exists(path):
        return []
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        out = []
        for r in data.get("results", []) or []:
            page = r.get("page", {}) or {}
            task = r.get("task", {}) or {}
            dom = str(page.get("domain", "") or "")
            url = str(page.get("url", "") or task.get("url", "") or "")
            ts = str(task.get("time", "") or "")
            if dom:
                out.append((normalize_domain(dom), url, ts))
        return out
    except Exception:
        return []


def find_lure_hits(domain: str, sample_urls: list[str], lure_words: tuple[str, ...]) -> list[str]:
    """Tìm từ khóa dụ dỗ sau khi quy đổi homoglyph để tránh ký tự Cyrillic tách đôi 'paypal' thành 'pay'."""
    url_paths = " ".join(unquote(urlparse(u).path) for u in sample_urls if "://" in u)
    # Chuẩn hóa đồng dạng trước khi xóa chuỗi paypal để tên miền homograph không bị dính nhầm 'pay'
    scan_text = normalize_for_brand(f"{decode_idna_safe(domain)} {url_paths}")
    cleaned_scan = scan_text.replace("paypal", " ").replace("paypa1", " ").replace("p4ypal", " ")
    tokens = set(re.split(r"[^a-z0-9]+", cleaned_scan))

    hits = []
    for word in lure_words:
        if len(word) <= 3:
            if word in tokens:
                hits.append(word)
        elif word in tokens or word in cleaned_scan:
            hits.append(word)
    return sorted(hits)


def classify_infra_context(domain: str, sources: set[str], brand_position: str) -> str:
    """Phân loại ngữ cảnh hạ tầng: abused_paas, compromised_host hay attacker_domain."""
    if is_abused_paas(domain):
        return "abused_paas"
    if any(s in sources for s in CONFIRMED_FEED_SOURCES) and brand_position == "url_path":
        return "compromised_host"
    return "attacker_domain"


def get_severity(score: int) -> str:
    """Ánh xạ điểm rủi ro sang 4 mức độ nghiêm trọng chuẩn SOC."""
    if score >= 85:
        return "CRITICAL"
    if score >= 60:
        return "HIGH"
    if score >= 40:
        return "MEDIUM"
    return "LOW"


def score_candidate(domain: str, info: dict, now_dt: datetime, lure_words: tuple[str, ...]) -> tuple[int, list[str], list[str], float | None, str, str]:
    """Chấm điểm rủi ro 2 lớp kết hợp phân loại ngữ cảnh hạ tầng và vị trí giả mạo thương hiệu."""
    score = 0
    reasons = []
    brand_position, is_subdomain_spoof = detect_brand_position(domain, info["sample_urls"])
    infra_context = classify_infra_context(domain, info["sources"], brand_position)

    # Lớp 1: Kích hoạt cứng khi URL xuất hiện trong nguồn phishing đã xác nhận
    if any(src in info["sources"] for src in CONFIRMED_FEED_SOURCES):
        score += 90
        reasons.append("confirmed_phishing_feed(+90)")

    # Lớp 2: Chấm điểm heuristic đa tín hiệu
    if "dnstwist" in info["sources"] or match_brand_similarity(domain):
        score += 25
        reasons.append("brand_similarity(+25)")

    if is_subdomain_spoof:
        score += 15
        reasons.append("subdomain_brand_spoof(+15)")

    lure_hits = find_lure_hits(domain, info["sample_urls"], lure_words)
    if len(lure_hits) >= 2:
        score += 30
        reasons.append("multi_lure_words(+30)")
    elif len(lure_hits) == 1:
        score += 20
        reasons.append("single_lure_word(+20)")

    ssl_dt = parse_utc_timestamp(info["ssl_not_before"])
    if ssl_dt is not None:
        age_days = max(0, (now_dt - ssl_dt).days)
        if age_days <= 7:
            score += 25
            reasons.append("recent_ssl_7d(+25)")
        elif age_days <= 30:
            score += 15
            reasons.append("recent_ssl_30d(+15)")

    if any(domain.endswith(tld) for tld in HIGH_RISK_TLDS):
        score += 15
        reasons.append("high_risk_tld(+15)")

    final_score = min(100, score)
    ref_dt = ssl_dt or parse_utc_timestamp(info["source_timestamp"])
    latency_hours = round(max(0.0, (now_dt - ref_dt).total_seconds() / 3600.0), 2) if ref_dt else None

    return final_score, reasons, lure_hits, latency_hours, infra_context, brand_position


def load_seen_state(state_path: str) -> dict:
    """Đọc trạng thái cảnh báo đã phát ở các chu kỳ trước để chống lặp."""
    if not os.path.exists(state_path):
        return {}
    try:
        with open(state_path, encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def main() -> None:
    parser = argparse.ArgumentParser(description="Bộ chấm điểm rủi ro 2 lớp và cảnh báo sớm CS3.")
    parser.add_argument("--run-dir", default=".", help="Thư mục gốc của phiên quét hiện tại.")
    parser.add_argument("--state-dir", default="../state", help="Thư mục lưu trạng thái seen_alerts.json.")
    parser.add_argument("--reset-state", action="store_true", help="Xóa trạng thái cảnh báo cũ trước khi chấm phiên T1 mới.")
    args = parser.parse_args()

    run_dir = os.path.abspath(args.run_dir)
    state_dir = os.path.abspath(args.state_dir)
    raw_dir = os.path.join(run_dir, "raw")
    alerts_dir = os.path.join(run_dir, "alerts")
    os.makedirs(alerts_dir, exist_ok=True)
    os.makedirs(state_dir, exist_ok=True)

    official_roots = load_word_list("official_paypal_domains.txt", run_dir, FALLBACK_OFFICIAL_ROOTS)
    lure_words = load_word_list("paypal_lure_dictionary.txt", run_dir, FALLBACK_LURE_WORDS)

    now_dt = datetime.now(timezone.utc)
    now_utc = now_dt.strftime("%Y-%m-%dT%H:%M:%SZ")
    print(f"[{now_utc}] Running phishing_monitor (brand={BRAND}, allowlist={len(official_roots)}, dict={len(lure_words)}, reset={args.reset_state})")

    candidates: dict[str, dict] = {}
    ip_candidates: dict[str, dict] = {}

    def add_candidate(
        raw_dom: str,
        source: str,
        ssl_ts: str = "",
        src_ts: str = "",
        full_url: str = "",
        fuzzer: str = "",
        ssl_issuer: str = "",
    ) -> None:
        dom = normalize_domain(raw_dom)
        if not dom:
            return
        if is_ipv4(dom):
            ip_entry = ip_candidates.setdefault(
                dom,
                {
                    "sources": set(),
                    "ssl_not_before": "",
                    "ssl_issuer": "",
                    "source_timestamp": "",
                    "dnstwist_fuzzer": set(),
                    "sample_urls": [],
                },
            )
            ip_entry["sources"].add(source)
            if full_url and full_url not in ip_entry["sample_urls"] and len(ip_entry["sample_urls"]) < 5:
                ip_entry["sample_urls"].append(full_url)
            return
        if is_official_brand(dom, official_roots):
            return
        entry = candidates.setdefault(
            dom,
            {
                "sources": set(),
                "ssl_not_before": "",
                "ssl_issuer": "",
                "source_timestamp": "",
                "dnstwist_fuzzer": set(),
                "sample_urls": [],
            },
        )
        entry["sources"].add(source)
        if ssl_ts and not entry["ssl_not_before"]:
            entry["ssl_not_before"] = ssl_ts
        if ssl_issuer and not entry["ssl_issuer"]:
            entry["ssl_issuer"] = ssl_issuer
        if src_ts and not entry["source_timestamp"]:
            entry["source_timestamp"] = src_ts
        if fuzzer:
            entry["dnstwist_fuzzer"].add(fuzzer)
        if full_url and full_url not in entry["sample_urls"] and len(entry["sample_urls"]) < 5:
            entry["sample_urls"].append(full_url)

    for fname in ("dnstwist_paypal.json", "dnstwist_dict.json"):
        for x in load_json_list(os.path.join(raw_dir, fname)):
            if isinstance(x, dict) and x.get("domain"):
                add_candidate(x["domain"], "dnstwist", fuzzer=str(x.get("fuzzer", "") or ""))

    for dom, url, ts in load_urlscan(os.path.join(raw_dir, "urlscan_results.json")):
        add_candidate(dom, "urlscan", src_ts=ts, full_url=url)

    for fname in ("crtsh_paypal.json", "crtsh_targeted.json"):
        for item in load_json_list(os.path.join(raw_dir, fname)):
            if not isinstance(item, dict):
                continue
            not_before = str(item.get("not_before", "") or "").strip()
            issuer = str(item.get("issuer_name", "") or "").strip()
            cn = normalize_domain(str(item.get("common_name", "") or ""))
            san_raw = str(item.get("name_value", "") or "")
            san_matched = []
            for line in san_raw.splitlines():
                d = normalize_domain(line)
                if d and not is_ipv4(d) and match_brand_similarity(d) and not is_official_brand(d, official_roots):
                    san_matched.append(d)
            if san_matched:
                for d in san_matched:
                    add_candidate(d, "crtsh", ssl_ts=not_before, src_ts=not_before, ssl_issuer=issuer)
            elif cn:
                add_candidate(cn, "crtsh", ssl_ts=not_before, src_ts=not_before, ssl_issuer=issuer)

    # Đọc nguyên bản feed OpenPhish, Phishing.Database và URLhaus ngay trong Python để đồng bộ chuẩn hóa
    openphish_path = os.path.join(raw_dir, "openphish_all.txt")
    if not os.path.exists(openphish_path):
        openphish_path = os.path.join(raw_dir, "openphish_paypal.txt")
    openphish_matched = 0
    for dom, full_url in load_url_feed_lines(openphish_path):
        if match_full_url_brand(full_url, dom):
            openphish_matched += 1
            add_candidate(dom, "openphish", full_url=full_url)

    phishing_db_path = os.path.join(raw_dir, "phishing_db_active.txt")
    phishing_db_matched = 0
    for dom, full_url in load_url_feed_lines(phishing_db_path, prefilter=True):
        if match_full_url_brand(full_url, dom):
            phishing_db_matched += 1
            add_candidate(dom, "phishing_db", full_url=full_url if "://" in full_url else "")

    state_path = os.path.join(state_dir, "seen_alerts.json")
    seen_state = {} if args.reset_state else load_seen_state(state_path)

    scored_all = []
    alerts_all = []
    alerts_new = []
    tier_counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0}

    preliminary = []
    for dom, info in sorted(candidates.items(), key=lambda kv: kv[0]):
        score, reasons, lure_hits, latency_hours, infra_context, brand_position = score_candidate(dom, info, now_dt, lure_words)
        severity = get_severity(score)
        tier_counts[severity] += 1
        preliminary.append((dom, info, score, severity, reasons, lure_hits, latency_hours, infra_context, brand_position))

    preliminary.sort(key=lambda r: (-r[2], -int("openphish" in r[1]["sources"]), -len(r[1]["sources"]), -len(r[4]), r[0]))

    for dom, info, score, severity, reasons, lure_hits, latency_hours, infra_context, brand_position in preliminary:
        is_alert = score >= 60
        is_new_alert = False
        if is_alert:
            if dom not in seen_state:
                is_new_alert = True
                seen_state[dom] = {
                    "first_seen_utc": now_utc,
                    "last_seen_utc": now_utc,
                    "seen_count": 1,
                    "max_score": score,
                    "severity": severity,
                }
            else:
                prev = seen_state[dom]
                prev_max = max(int(prev.get("max_score", 0)), score)
                prev["last_seen_utc"] = now_utc
                prev["seen_count"] = int(prev.get("seen_count", 0)) + 1
                prev["max_score"] = prev_max
                prev["severity"] = get_severity(prev_max)

        record = {
            "detected_at_utc": now_utc,
            "domain": dom,
            "risk_score": score,
            "severity": severity,
            "is_new_alert": is_new_alert,
            "infra_context": infra_context,
            "brand_position": brand_position,
            "sources": sorted(info["sources"]),
            "dnstwist_fuzzer": sorted(info["dnstwist_fuzzer"]),
            "reasons": reasons,
            "matched_lures": lure_hits,
            "ssl_not_before": info["ssl_not_before"],
            "ssl_issuer": info["ssl_issuer"],
            "source_timestamp": info["source_timestamp"] or info["ssl_not_before"],
            "detection_latency_hours": latency_hours,
            "sample_urls": info["sample_urls"],
        }
        scored_all.append(record)
        if is_alert:
            alerts_all.append(record)
            if is_new_alert:
                alerts_new.append(record)
                print(
                    f"[NEW ALERT][{severity}] score={score} ctx={infra_context} domain={dom} "
                    f"sources={','.join(record['sources'])} reasons={','.join(reasons)}"
                )

    with open(state_path, "w", encoding="utf-8") as f:
        json.dump(seen_state, f, indent=2, ensure_ascii=False)
    with open(os.path.join(alerts_dir, "candidates_scored.json"), "w", encoding="utf-8") as f:
        json.dump(scored_all, f, indent=2, ensure_ascii=False)
    with open(os.path.join(alerts_dir, "alerts_all.json"), "w", encoding="utf-8") as f:
        json.dump(alerts_all, f, indent=2, ensure_ascii=False)
    with open(os.path.join(alerts_dir, "alerts_new.json"), "w", encoding="utf-8") as f:
        json.dump(alerts_new, f, indent=2, ensure_ascii=False)
    ip_alerts = []
    for ip_addr, ip_info in sorted(ip_candidates.items()):
        sc, rs, lh, lat, _, _ = score_candidate(ip_addr, ip_info, now_dt, lure_words)
        ip_alerts.append({
            "detected_at_utc": now_utc,
            "ip": ip_addr,
            "risk_score": sc,
            "severity": get_severity(sc),
            "infra_context": "ip_based_url",
            "sources": sorted(ip_info["sources"]),
            "reasons": rs,
            "matched_lures": lh,
            "sample_urls": ip_info["sample_urls"],
        })

    with open(os.path.join(alerts_dir, "ip_alerts.json"), "w", encoding="utf-8") as f:
        json.dump(ip_alerts, f, indent=2, ensure_ascii=False)
    with open(os.path.join(alerts_dir, "ip_based_urls.txt"), "w", encoding="utf-8") as f:
        for item in ip_alerts:
            for u in item["sample_urls"]:
                f.write(u + "\n")

    print(
        f"[{now_utc}] Completed. Candidates={len(candidates)} "
        f"(CRITICAL={tier_counts['CRITICAL']}, HIGH={tier_counts['HIGH']}, "
        f"MEDIUM={tier_counts['MEDIUM']}, LOW={tier_counts['LOW']}), "
        f"Alerts_All={len(alerts_all)}, Alerts_New={len(alerts_new)}, "
        f"FeedHits=(openphish:{openphish_matched}, phishing_db:{phishing_db_matched}), IP_Alerts={len(ip_alerts)}"
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        sys.exit(1)
