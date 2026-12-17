#!/usr/bin/env bash
set -e

SECONDS=0
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BASE_DIR="$HOME/osint-cases/case-03"
LATEST_LINK="$BASE_DIR/latest"
STATE_DIR="$BASE_DIR/state"
PIVOT_LIMIT="${PIVOT_LIMIT:-50}"

if [ ! -e "$LATEST_LINK" ]; then
  echo "[ERROR] Khong tim thay phien quet gan nhat ($LATEST_LINK). Hay chay cs3_step1_collect.sh truoc." >&2
  exit 1
fi

RUN_DIR=$(readlink -f "$LATEST_LINK")
RUN_ID=$(basename "$RUN_DIR")
mkdir -p "$RUN_DIR"/{enriched,screenshots,logs} "$STATE_DIR"
cd "$RUN_DIR"

if [ -z "${VT_API_KEY:-}" ]; then
  for env_cand in "$SCRIPT_DIR/../../../../data/api_keys.env" "$BASE_DIR/.env" "/media/sf_osint_scripts/.env" "$SCRIPT_DIR/.env"; do
    if [ -f "$env_cand" ]; then
      set -a
      . "$env_cand"
      set +a
      break
    fi
  done
fi

if [ -z "${VT_API_KEY:-}" ]; then
  echo "[ERROR] Thieu VT_API_KEY. Hay khai bao VT_API_KEY trong data/api_keys.env hoac export VT_API_KEY." >&2
  exit 1
fi

if [ ! -s "$RUN_DIR/alerts/sample_12_domains.txt" ]; then
  echo "[ERROR] Tep $RUN_DIR/alerts/sample_12_domains.txt rong. Hay chay cs3_step1_collect.sh truoc." >&2
  exit 1
fi

if [ -f "$SCRIPT_DIR/infra_analyzer.py" ]; then
  cp $SCRIPT_DIR/infra_analyzer.py "$BASE_DIR/scripts/infra_analyzer.py"
fi
python3 -m py_compile "$BASE_DIR/scripts/infra_analyzer.py"

# Pre-flight OPSEC: thử tối đa 3 lần qua Tor
IS_TOR="false"
TOR_IP="unknown"
for attempt in 1 2 3; do
  TOR_JSON=$(curl -sfL --max-time 45 "https://check.torproject.org/api/ip" || true)
  IS_TOR=$(echo "$TOR_JSON" | jq -r '.IsTor // false' 2>/dev/null || echo "false")
  TOR_IP=$(echo "$TOR_JSON" | jq -r '.IP // "unknown"' 2>/dev/null || echo "unknown")
  [ "$IS_TOR" = "true" ] && break
  [ "$attempt" -lt 3 ] && sleep 4
done
if [ "$IS_TOR" != "true" ]; then
  echo "[ERROR] Pre-flight OPSEC that bai: khong xac nhan duoc ket noi Tor (IsTor=$IS_TOR). Hay kiem tra Whonix-Gateway." >&2
  exit 1
fi

TOTAL_DOMS=$(grep -c '[^[:space:]]' "$RUN_DIR/alerts/sample_12_domains.txt" || echo 0)

run_verification() {
  echo "[$(date -u +"%Y-%m-%dT%H:%M:%SZ")] Verification started (Run=$RUN_ID, TorExit=$TOR_IP, Targets=$TOTAL_DOMS, PivotLimit=$PIVOT_LIMIT)"
  if [ "${SKIP_VT:-0}" = "1" ] && [ -s "$RUN_DIR/enriched/vt_checks.json" ]; then
    echo "--- Reusing existing VirusTotal results (SKIP_VT=1) ---"
  else
    echo "--- VirusTotal API v3 Verification ($RUN_ID) ---"
    echo "[" > "$RUN_DIR/enriched/vt_checks.json"
    FIRST=1
    IDX=0
    while IFS= read -r dom; do
      [ -z "$dom" ] && continue
      IDX=$((IDX + 1))
      echo "Checking VT ($IDX/$TOTAL_DOMS): $dom"
      RES="{}"
      for attempt in 1 2 3; do
        HTTP_VT=$(curl -sL --max-time 45 -w "%{http_code}" -o "$RUN_DIR/enriched/vt_tmp.json" -H "x-apikey: $VT_API_KEY" "https://www.virustotal.com/api/v3/domains/$dom" || echo "000")
        if [ "$HTTP_VT" != "000" ] && [ "$HTTP_VT" != "429" ] && [ "$HTTP_VT" != "502" ] && [ "$HTTP_VT" != "504" ] && jq -e . "$RUN_DIR/enriched/vt_tmp.json" >/dev/null 2>&1; then
          RES=$(cat "$RUN_DIR/enriched/vt_tmp.json")
          break
        fi
        [ "$attempt" -lt 3 ] && sleep 8
      done
      rm -f "$RUN_DIR/enriched/vt_tmp.json"

      if [ "$FIRST" -eq 0 ]; then
        echo "," >> "$RUN_DIR/enriched/vt_checks.json"
      fi
      FIRST=0
      echo "$RES" | jq --arg d "$dom" '{
        domain: $d,
        stats: (.data.attributes.last_analysis_stats // {}),
        reputation: (.data.attributes.reputation // 0),
        categories: (.data.attributes.categories // {}),
        creation_date: (.data.attributes.creation_date // null),
        registrar: (.data.attributes.registrar // ""),
        total_votes: (.data.attributes.total_votes // {}),
        last_dns_records: ([(.data.attributes.last_dns_records // [])[] | {type, value}] | .[0:10]),
        error: (.error.code // null)
      }' >> "$RUN_DIR/enriched/vt_checks.json"

      if [ "$IDX" -lt "$TOTAL_DOMS" ]; then
        sleep 16
      fi
    done < "$RUN_DIR/alerts/sample_12_domains.txt"
    echo "]" >> "$RUN_DIR/enriched/vt_checks.json"
  fi

  echo "--- VirusTotal Summary ---"
  jq -r '.[] | "\(.domain)\tmalicious=\(.stats.malicious // 0)\tsuspicious=\(.stats.suspicious // 0)\trep=\(.reputation)\treg=\(.registrar)\(if .error then "\terr=" + .error else "" end)"' "$RUN_DIR/enriched/vt_checks.json"

  jq -r '.[] | select((.stats.malicious // 0) >= 3) | .domain' "$RUN_DIR/enriched/vt_checks.json" | sort -u > "$RUN_DIR/enriched/tp_domains.txt"
  echo "--- Confirmed True Positive Domains (malicious >= 3) ---"
  cat "$RUN_DIR/enriched/tp_domains.txt"

  echo ""
  echo "--- urlscan.io Per-Domain Sandbox Lookup & Screenshots ---"
  echo "[" > "$RUN_DIR/enriched/urlscan_12_checks.json"
  FIRST=1
  IDX=0
  while IFS= read -r dom; do
    [ -z "$dom" ] && continue
    IDX=$((IDX + 1))
    echo "Checking urlscan.io ($IDX/$TOTAL_DOMS): $dom"
    US="{}"
    for attempt in 1 2 3; do
      if [ -n "${URLSCAN_API_KEY:-}" ]; then
        HTTP_US=$(curl -sL -H "Accept: application/json" -H "API-Key: $URLSCAN_API_KEY" --max-time 45 -w "%{http_code}" -o "$RUN_DIR/enriched/us_tmp.json" "https://urlscan.io/api/v1/search/?q=domain:$dom&size=1" || echo "000")
      else
        HTTP_US=$(curl -sL -H "Accept: application/json" --max-time 45 -w "%{http_code}" -o "$RUN_DIR/enriched/us_tmp.json" "https://urlscan.io/api/v1/search/?q=domain:$dom&size=1" || echo "000")
      fi
      if [ "$HTTP_US" = "200" ] && jq -e . "$RUN_DIR/enriched/us_tmp.json" >/dev/null 2>&1; then
        US=$(cat "$RUN_DIR/enriched/us_tmp.json")
        break
      fi
      if [ "$HTTP_US" = "429" ]; then
        sleep 15
      elif [ "$attempt" -lt 3 ]; then
        sleep 5
      fi
    done
    rm -f "$RUN_DIR/enriched/us_tmp.json"

    RESULT_URL=$(echo "$US" | jq -r '.results[0].result // ""')
    VERDICT_JSON="{}"
    if [ -n "$RESULT_URL" ]; then
      V_RAW=$(curl -sfL -H "Accept: application/json" --max-time 30 "$RESULT_URL" || echo "{}")
      if echo "$V_RAW" | jq -e '.verdicts' >/dev/null 2>&1; then
        VERDICT_JSON=$(echo "$V_RAW" | jq '.verdicts')
      fi
    fi

    if [ "$FIRST" -eq 0 ]; then
      echo "," >> "$RUN_DIR/enriched/urlscan_12_checks.json"
    fi
    FIRST=0
    echo "$US" | jq --arg d "$dom" --argjson v "$VERDICT_JSON" '{
      domain: $d,
      total: (.total // 0),
      uuid: (.results[0].task.uuid // ""),
      title: (.results[0].page.title // ""),
      status: (.results[0].page.status // null),
      server: (.results[0].page.server // ""),
      tls_issuer: (.results[0].page.tlsIssuer // ""),
      ip: (.results[0].page.ip // ""),
      asnname: (.results[0].page.asnname // ""),
      verdict_malicious: ($v.overall.malicious // null),
      verdict_score: ($v.overall.score // null),
      verdict_brands: ($v.urlscan.brands // []),
      screenshot_url: (.results[0].task.screenshotURL // ""),
      result_url: (.results[0].result // "")
    }' >> "$RUN_DIR/enriched/urlscan_12_checks.json"

    SHOT=$(echo "$US" | jq -r '.results[0].task.screenshotURL // ""')
    if [ -n "$SHOT" ]; then
      SHOT_PATH="$RUN_DIR/screenshots/urlscan_${dom}.png"
      curl -sfL --max-time 40 "$SHOT" -o "$SHOT_PATH" || rm -f "$SHOT_PATH"
    fi

    if [ "$IDX" -lt "$TOTAL_DOMS" ]; then
      sleep 7
    fi
  done < "$RUN_DIR/alerts/sample_12_domains.txt"
  echo "]" >> "$RUN_DIR/enriched/urlscan_12_checks.json"

  echo "--- urlscan.io Summary ---"
  jq -r '.[] | "\(.domain)\tstatus=\(.status // "N/A")\tmalicious=\(.verdict_malicious // "N/A")\tbrands=\((.verdict_brands // []) | join(","))\tshot=\(if .screenshot_url != "" then "OK" else "NONE" end)"' "$RUN_DIR/enriched/urlscan_12_checks.json"

  echo ""
  echo "--- 5-Layer Passive Infrastructure Analysis (infra_analyzer.py) ---"
  # Bảo đảm toàn bộ mẫu kiểm chứng đều được phân tích hạ tầng + bổ sung các tên miền gốc đa dạng từ alerts_all.json tới PIVOT_LIMIT
  {
    cat "$RUN_DIR/enriched/tp_domains.txt" 2>/dev/null || true
    cat "$RUN_DIR/alerts/sample_12_domains.txt" 2>/dev/null || true
    jq -r '.[].domain' "$RUN_DIR/alerts/alerts_all.json" 2>/dev/null | awk -F. '{root=$(NF-1)"."$NF; if (!seen_root[root]++) print $0}' || true
  } | awk 'NF && !seen[$0]++' > "$RUN_DIR/enriched/pivot_all.txt"

  if [ "$PIVOT_LIMIT" -gt 0 ]; then
    head -n "$PIVOT_LIMIT" "$RUN_DIR/enriched/pivot_all.txt" > "$RUN_DIR/enriched/pivot_targets.txt"
  else
    cp "$RUN_DIR/enriched/pivot_all.txt" "$RUN_DIR/enriched/pivot_targets.txt"
  fi
  rm -f "$RUN_DIR/enriched/pivot_all.txt"

  python3 "$BASE_DIR/scripts/infra_analyzer.py" \
    --targets "$RUN_DIR/enriched/pivot_targets.txt" \
    --out-json "$RUN_DIR/enriched/infra_report.json" \
    --out-txt "$RUN_DIR/enriched/infra_pivot.txt" 2>&1 | tee "$RUN_DIR/logs/infra.log"

  cat "$RUN_DIR/enriched/infra_pivot.txt"

  # Kiểm chứng riêng các URL chạy bằng IPv4 trần (nếu có) qua VirusTotal /ip_addresses/
  if [ -s "$RUN_DIR/alerts/ip_alerts.json" ] && [ "$(jq 'length' "$RUN_DIR/alerts/ip_alerts.json" 2>/dev/null || echo 0)" -gt 0 ]; then
    echo "--- VirusTotal IP Alerts Verification ---"
    echo "[" > "$RUN_DIR/enriched/vt_ip_checks.json"
    IP_FIRST=1
    for ipaddr in $(jq -r '.[].ip' "$RUN_DIR/alerts/ip_alerts.json"); do
      RES_IP=$(curl -sL --max-time 35 -H "x-apikey: $VT_API_KEY" "https://www.virustotal.com/api/v3/ip_addresses/$ipaddr" || echo "{}")
      echo "$RES_IP" | jq -e . >/dev/null 2>&1 || RES_IP="{}"
      [ "$IP_FIRST" -eq 0 ] && echo "," >> "$RUN_DIR/enriched/vt_ip_checks.json"
      IP_FIRST=0
      echo "$RES_IP" | jq --arg ip "$ipaddr" '{ip: $ip, stats: (.data.attributes.last_analysis_stats // {}), as_owner: (.data.attributes.as_owner // "")}' >> "$RUN_DIR/enriched/vt_ip_checks.json"
      sleep 16
    done
    echo "]" >> "$RUN_DIR/enriched/vt_ip_checks.json"
  fi

  # Tổng hợp kết quả phân loại chi tiết (TP_LIVE / TP_DEAD / FP_MARKMONITOR / DEAD_NO_WEB / LIVE_REVIEW)
  python3 - "$RUN_DIR" << 'PYEOF'
import json, os, sys
run_dir = sys.argv[1]
load = lambda p: json.load(open(os.path.join(run_dir, p), encoding="utf-8")) if os.path.exists(os.path.join(run_dir, p)) else []
scored = {x["domain"]: x for x in load("alerts/candidates_scored.json")}
vt = {x["domain"]: x for x in load("enriched/vt_checks.json")}
us = {x["domain"]: x for x in load("enriched/urlscan_12_checks.json")}
infra_raw = load("enriched/infra_report.json")
infra = {x["domain"]: x for x in (infra_raw.get("domains", []) if isinstance(infra_raw, dict) else [])}

items = []
counts = {"TP": 0, "FP": 0, "Needs_Review": 0}
detail_counts = {}
for dom in [l.strip() for l in open(os.path.join(run_dir, "alerts/sample_12_domains.txt"), encoding="utf-8") if l.strip()]:
    v_row = vt.get(dom, {})
    v_mal = int((v_row.get("stats") or {}).get("malicious") or 0)
    u_row = us.get(dom, {})
    u_mal = u_row.get("verdict_malicious")
    u_brands = [str(b).lower() for b in (u_row.get("verdict_brands") or [])]
    inf = infra.get(dom, {})
    dns = inf.get("dns") or {}
    reg = inf.get("registration") or {}
    registrar = str(reg.get("registrar") or v_row.get("registrar") or "")
    ipv4 = str(dns.get("ipv4") or u_row.get("ip") or "")
    http_st = dns.get("http_status") or u_row.get("status")
    is_live = bool(ipv4) or (http_st not in (None, "UNREACHABLE", "DEAD_NXDOMAIN"))
    is_pp_ns = bool(dns.get("is_paypal_ns", False))

    if "markmonitor" in registrar.lower() or is_pp_ns:
        verdict = "FP"
        detail = "FP_MARKMONITOR"
    elif v_mal >= 3 or u_mal is True or any("paypal" in b for b in u_brands):
        verdict = "TP"
        detail = "TP_LIVE" if is_live else "TP_DEAD"
    elif v_mal == 0 and u_mal is False:
        verdict = "FP"
        detail = "FP_CLEAN"
    else:
        verdict = "Needs_Review"
        detail = "LIVE_REVIEW" if is_live else "DEAD_NO_WEB"

    counts[verdict] += 1
    detail_counts[detail] = detail_counts.get(detail, 0) + 1
    items.append({
        "domain": dom,
        "risk_score": scored.get(dom, {}).get("risk_score", 0),
        "severity": scored.get(dom, {}).get("severity", "LOW"),
        "vt_malicious": v_mal,
        "ipv4": ipv4,
        "http_status": http_st if http_st is not None else "DEAD_NXDOMAIN",
        "registrar": registrar,
        "urlscan_uuid": u_row.get("uuid", ""),
        "urlscan_web": f"https://urlscan.io/result/{u_row['uuid']}/" if u_row.get("uuid") else "",
        "verdict": verdict,
        "detail_label": detail,
    })

denom = counts["TP"] + counts["FP"]
summary = {
    "total_evaluated": len(items),
    "counts": counts,
    "detail_counts": detail_counts,
    "precision_pct": round((counts["TP"] / denom) * 100.0, 2) if denom > 0 else None,
    "fpr_pct": round((counts["FP"] / denom) * 100.0, 2) if denom > 0 else None,
    "items": items,
}
with open(os.path.join(run_dir, "enriched/evaluation_summary.json"), "w", encoding="utf-8") as f:
    json.dump(summary, f, indent=2, ensure_ascii=False)
print(f"--- Auto Evaluation Summary: TP={counts['TP']}, FP={counts['FP']}, Needs_Review={counts['Needs_Review']}, Details={detail_counts}, Precision={summary['precision_pct']}% ---")
PYEOF

  echo "[$(date -u +"%Y-%m-%dT%H:%M:%SZ")] Verification completed. Elapsed: ${SECONDS}s"
}

run_verification 2>&1 | tee "$RUN_DIR/logs/verify.log"

echo ""
echo "--- Packaging Evidence & SHA-256 Chain ---"
find raw/ alerts/ enriched/ screenshots/ logs/ -type f | sort | xargs -r sha256sum > "$RUN_DIR/manifest.sha256"

ARCHIVE_NAME="case-03-${RUN_ID}-evidence.tar.gz"
(
  cd "$BASE_DIR"
  TAR_ITEMS="runs/$RUN_ID scripts"
  [ -f "state/seen_alerts.json" ] && TAR_ITEMS="$TAR_ITEMS state/seen_alerts.json"
  tar -czf "$ARCHIVE_NAME" $TAR_ITEMS
  sha256sum "$ARCHIVE_NAME" > "${ARCHIVE_NAME}.sha256"
  cat "${ARCHIVE_NAME}.sha256" >> "$STATE_DIR/master_manifest.sha256"
  ln -sfn "$ARCHIVE_NAME" "case-03-evidence.tar.gz"
  ln -sfn "${ARCHIVE_NAME}.sha256" "case-03-evidence.tar.gz.sha256"
)

echo "[OK] Run manifest: $RUN_DIR/manifest.sha256 ($(wc -l < "$RUN_DIR/manifest.sha256") files)"
echo "[OK] Evidence archive: $BASE_DIR/$ARCHIVE_NAME (Elapsed=${SECONDS}s)"
cat "$BASE_DIR/${ARCHIVE_NAME}.sha256"

if [ -f "$SCRIPT_DIR/cs3_summary_tables.py" ]; then
  echo ""
  python3 "$SCRIPT_DIR/cs3_summary_tables.py" --mode infra --base-dir "$BASE_DIR"
fi
