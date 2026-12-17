#!/usr/bin/env python3
"""In bang tong hop ke khung chuan cho Case Study 3 (tuong ung Anh 02, 04, 05)."""

import argparse
import json
import os


def count_lines(path: str) -> int:
    """Dem so dong khong rong cua tep van ban."""
    if not os.path.exists(path):
        return 0
    with open(path, encoding="utf-8", errors="ignore") as f:
        return sum(1 for line in f if line.strip())


def load_json(path: str, default):
    """Doc tep JSON an toan voi gia tri mac dinh."""
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def print_collection_table(run_dir: str) -> None:
    """In bang thong ke nguon thu thap va 30 mau doi chung (Anh 02)."""
    dt_fuzz = len(load_json(os.path.join(run_dir, "raw/dnstwist_paypal.json"), []))
    dt_dict = len(load_json(os.path.join(run_dir, "raw/dnstwist_dict.json"), []))
    crt_gen = len(load_json(os.path.join(run_dir, "raw/crtsh_paypal.json"), []))
    op_cnt = count_lines(os.path.join(run_dir, "raw/openphish_all.txt"))
    pdb_cnt = count_lines(os.path.join(run_dir, "raw/phishing_db_active.txt"))
    cands = load_json(os.path.join(run_dir, "alerts/candidates_scored.json"), [])
    alerts = load_json(os.path.join(run_dir, "alerts/alerts_all.json"), [])
    s12_path = os.path.join(run_dir, "alerts/sample_12_domains.txt")
    s12 = [l.strip() for l in open(s12_path, encoding="utf-8") if l.strip()] if os.path.exists(s12_path) else []

    print("+------------------------------+------------------+--------------+--------------------------------------------+")
    print("| Nguon thu thap               | Trang thai       | Ban ghi tho  | Ghi chu & Dong gop sau hop nhat            |")
    print("+------------------------------+------------------+--------------+--------------------------------------------+")
    print(f"| dnstwist (--registered fuzz) | Tuong tac DNS    | {dt_fuzz:>12,} | Bien the typosquatting da dang ky DNS      |")
    print(f"| dnstwist (dictionary 60 tu)  | Tu dien chung    | {dt_dict:>12,} | Bien the combosquatting tu tu dien 60 tu   |")
    print(f"| crt.sh (CT log con han)      | CT Log           | {crt_gen:>12,} | Chung chi SSL/TLS chua het han             |")
    print(f"| OpenPhish (feed.txt)         | Feed cong dong   | {op_cnt:>12,} | Feed URL phishing hoat dong                |")
    print(f"| Phishing.Database (active)   | Feed cong dong   | {pdb_cnt:>12,} | Loc khop tren toan bo duong dan URL        |")
    print("+------------------------------+------------------+--------------+--------------------------------------------+")
    print(f"Summary: Candidates={len(cands):,} | Alerts={len(alerts):,} | Sample_Targets={len(s12)}")

    if s12:
        print(f"\n--- {len(s12)} Sample Targets for Step 2 Verification (alerts/sample_12_domains.txt) ---")
        half = (len(s12) + 1) // 2
        for i in range(half):
            left = f"{i+1:>2}. {s12[i]:<54}"
            right = f"{i+1+half:>2}. {s12[i+half]}" if i + half < len(s12) else ""
            print(left + right)


def print_alerts_table(run_dir: str, state_dir: str, limit: int = 26) -> None:
    """In bang canh bao som da dang ngu canh (Anh 05)."""
    cands = load_json(os.path.join(run_dir, "alerts/candidates_scored.json"), [])
    alerts = load_json(os.path.join(run_dir, "alerts/alerts_all.json"), [])
    seen = load_json(os.path.join(state_dir, "seen_alerts.json"), {})

    picked = []
    paas_cnt = 0
    for a in alerts:
        if a.get("infra_context") == "abused_paas":
            if paas_cnt >= 8:
                continue
            paas_cnt += 1
        picked.append(a)
        if len(picked) >= limit:
            break

    print(f"Summary: Candidates={len(cands):,} | Alerts={len(alerts):,} | Tracked_State={len(seen):,} domains")
    print("+----+----------+-----+-----------------+----------------------------------------------------+--------------+----------------------------------------------+")
    print("| #  | Severity | Scr | Infra Context   | Domain                                             | Sources      | Triggered Reasons                            |")
    print("+----+----------+-----+-----------------+----------------------------------------------------+--------------+----------------------------------------------+")
    for i, a in enumerate(picked, 1):
        sev = str(a.get("severity", ""))[:8]
        scr = int(a.get("risk_score", 0))
        ctx = str(a.get("infra_context", ""))[:15]
        dom = str(a.get("domain", ""))[:50]
        src = ",".join(a.get("sources", []))[:12]
        rsn = ",".join(a.get("reasons", []))[:44]
        print(f"| {i:<2} | {sev:<8} | {scr:>3} | {ctx:<15} | {dom:<50} | {src:<12} | {rsn:<44} |")
    print("+----+----------+-----+-----------------+----------------------------------------------------+--------------+----------------------------------------------+")


def print_infra_table(run_dir: str) -> None:
    """In bang ha tang 5 lop cac mien song va khoi gom cum (Anh 04)."""
    inf = load_json(os.path.join(run_dir, "enriched/infra_report.json"), {})
    domains = inf.get("domains", []) if isinstance(inf, dict) else []
    live = [d for d in domains if (d.get("dns") or {}).get("ipv4")]
    dead_cnt = len(domains) - len(live)

    print(f"=== PASSIVE 5-LAYER INFRASTRUCTURE PIVOT ({len(domains)} Targets: {len(live)} Live/Resolved, {dead_cnt} Dead/NXDOMAIN) ===")
    print("+----+---------------------------------------------------+-----------------+------+-----------------------------------+------------+---------------------------+--------+")
    print("| #  | Domain                                            | IPv4            | HTTP | ASN / Organization                | Type       | Registrar                 | Age(d) |")
    print("+----+---------------------------------------------------+-----------------+------+-----------------------------------+------------+---------------------------+--------+")
    for idx, d in enumerate(live, 1):
        dom = d["domain"][:49]
        dns = d.get("dns") or {}
        ip = str(dns.get("ipv4") or "-")[:15]
        http = str(dns.get("http_status") or "-")[:4]
        if http == "UNRE":
            http = "UNR"
        ipinfo = d.get("ipinfo") or {}
        org = str(ipinfo.get("org") or "RATE_LIMITED")[:33]
        itype = str(ipinfo.get("infra_type") or "-")[:10]
        reg = d.get("registration") or {}
        registrar = str(reg.get("registrar") or reg.get("whois_source") or "-")[:25]
        age = str(reg.get("domain_age_days") if reg.get("domain_age_days") is not None else "-")[:6]
        print(f"| {idx:<2} | {dom:<49} | {ip:<15} | {http:<4} | {org:<33} | {itype:<10} | {registrar:<25} | {age:>6} |")
    print("+----+---------------------------------------------------+-----------------+------+-----------------------------------+------------+---------------------------+--------+")

    clusters = inf.get("clusters") or {}
    print("\n=== INFRASTRUCTURE CLUSTERING (LAYER 5) ===")
    for c in clusters.get("shared_ip", []):
        print(f"[IP Cluster]  {c['ipv4']} ({c.get('hosting_type','')} - {c.get('org','')}): {', '.join(c['domains'])}")
        print(f"              -> {c.get('note','')}")
    for c in clusters.get("shared_asn", []):
        print(f"[ASN Cluster] {c['asn_org']}: {', '.join(c['domains'])}")


def main() -> None:
    parser = argparse.ArgumentParser(description="In bang tong hop ke khung cho Case Study 3.")
    parser.add_argument("--mode", choices=["collection", "alerts", "infra"], required=True)
    parser.add_argument("--base-dir", default=os.path.expanduser("~/osint-cases/case-03"))
    args = parser.parse_args()

    run_dir = os.path.realpath(os.path.join(args.base_dir, "latest"))
    state_dir = os.path.join(args.base_dir, "state")

    if args.mode == "collection":
        print_collection_table(run_dir)
    elif args.mode == "alerts":
        print_alerts_table(run_dir, state_dir)
    elif args.mode == "infra":
        print_infra_table(run_dir)


if __name__ == "__main__":
    main()
