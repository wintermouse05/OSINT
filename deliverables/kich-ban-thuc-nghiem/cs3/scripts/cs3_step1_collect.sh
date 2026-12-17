#!/usr/bin/env bash
set -e

SECONDS=0
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BASE_DIR="$HOME/osint-cases/case-03"
STATE_DIR="$BASE_DIR/state"
DNSTWIST_CACHE_TTL_MIN="${DNSTWIST_CACHE_TTL_MIN:-1440}"
CRTSH_TOP_N="${CRTSH_TOP_N:-10}"
SAMPLE_LIMIT="${SAMPLE_LIMIT:-30}"

mkdir -p "$STATE_DIR" "$BASE_DIR/scripts" "$BASE_DIR/runs"

# Nap khoa API uu tien tu thu muc dung chung data/api_keys.env, du phong thu muc lab hoac chia se VM
for env_cand in "$SCRIPT_DIR/../../../../data/api_keys.env" "$BASE_DIR/.env" "/media/sf_osint_scripts/.env" "$SCRIPT_DIR/.env"; do
  if [ -f "$env_cand" ]; then
    set -a
    . "$env_cand"
    set +a
    break
  fi
done

MISSING_PKGS=""
command -v jq >/dev/null 2>&1 || MISSING_PKGS="$MISSING_PKGS jq"
python3 -c "import requests" >/dev/null 2>&1 || MISSING_PKGS="$MISSING_PKGS python3-requests"
command -v dnstwist >/dev/null 2>&1 || MISSING_PKGS="$MISSING_PKGS dnstwist"
command -v dig >/dev/null 2>&1 || MISSING_PKGS="$MISSING_PKGS bind9-dnsutils"
command -v whois >/dev/null 2>&1 || MISSING_PKGS="$MISSING_PKGS whois"
if [ -n "$MISSING_PKGS" ]; then
  sudo apt update -qq && sudo apt install -y $MISSING_PKGS
fi

cp "$SCRIPT_DIR/phishing_monitor.py" "$BASE_DIR/scripts/phishing_monitor.py"
cp "$SCRIPT_DIR/infra_analyzer.py" "$BASE_DIR/scripts/infra_analyzer.py"
cp "$SCRIPT_DIR/official_paypal_domains.txt" "$BASE_DIR/scripts/official_paypal_domains.txt"
cp "$SCRIPT_DIR/paypal_lure_dictionary.txt" "$BASE_DIR/scripts/paypal_lure_dictionary.txt"
python3 -m py_compile "$BASE_DIR/scripts/phishing_monitor.py" "$BASE_DIR/scripts/infra_analyzer.py"

# Pre-flight OPSEC: thử tối đa 3 lần qua Tor để tránh ngắt oan khi mạch Tor vừa đổi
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

RUN_ID=$(date -u +"%Y-%m-%dT%H-%M-%SZ")
RUN_DIR="$BASE_DIR/runs/$RUN_ID"
mkdir -p "$RUN_DIR"/{raw,alerts,enriched,screenshots,logs}
ln -sfn "$RUN_DIR" "$BASE_DIR/latest"
cd "$RUN_DIR"

grep -vE '^\s*(#|$)' "$BASE_DIR/scripts/paypal_lure_dictionary.txt" > "$RUN_DIR/logs/lure_dict_clean.txt"

UTC_START=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
echo "[$UTC_START] Case Study 3 - Passive Collection (Run $RUN_ID, TorExit=$TOR_IP)" | tee "$RUN_DIR/logs/collection.log"

# 1a. dnstwist fuzzing (TTL 24 giờ, timeout 900s)
CACHE_FUZZ="$STATE_DIR/dnstwist_fuzz_cache.json"
LEGACY_FUZZ="$BASE_DIR/raw/dnstwist_paypal.json"
if [ "${REFRESH_DNSTWIST:-0}" != "1" ] && [ ! -s "$CACHE_FUZZ" ] && [ -s "$LEGACY_FUZZ" ]; then
  if [ "$(jq 'length' "$LEGACY_FUZZ" 2>/dev/null || echo 0)" -gt 10 ]; then
    cp "$LEGACY_FUZZ" "$CACHE_FUZZ"
  fi
fi

USE_FUZZ_CACHE=0
if [ "${REFRESH_DNSTWIST:-0}" != "1" ] && [ -s "$CACHE_FUZZ" ] && [ "$(jq 'length' "$CACHE_FUZZ" 2>/dev/null || echo 0)" -gt 10 ]; then
  if find "$CACHE_FUZZ" -mmin "-$DNSTWIST_CACHE_TTL_MIN" | grep -q .; then
    USE_FUZZ_CACHE=1
  fi
fi

if [ "$USE_FUZZ_CACHE" -eq 1 ]; then
  CACHE_AGE_MIN=$(( ( $(date +%s) - $(stat -c %Y "$CACHE_FUZZ") ) / 60 ))
  echo "[CACHE HIT] dnstwist_fuzz_cache.json (age=${CACHE_AGE_MIN}m < ttl=${DNSTWIST_CACHE_TTL_MIN}m)" >> "$RUN_DIR/logs/collection.log"
  cp "$CACHE_FUZZ" "$RUN_DIR/raw/dnstwist_paypal.json"
else
  echo "[CACHE MISS] Running fresh dnstwist fuzzing (timeout=900s)..." >> "$RUN_DIR/logs/collection.log"
  timeout 900 dnstwist --registered --format json paypal.com > "$RUN_DIR/raw/dnstwist_paypal.json" 2>> "$RUN_DIR/logs/collection.log" || echo "[]" > "$RUN_DIR/raw/dnstwist_paypal.json"
  if [ "$(jq 'length' "$RUN_DIR/raw/dnstwist_paypal.json" 2>/dev/null || echo 0)" -gt 10 ]; then
    cp "$RUN_DIR/raw/dnstwist_paypal.json" "$CACHE_FUZZ"
  fi
fi

# 1b. dnstwist dictionary (chỉ chạy fuzzer dictionary trên toàn bộ 60 từ, timeout 300s)
CACHE_DICT="$STATE_DIR/dnstwist_dict_cache.json"
USE_DICT_CACHE=0
if [ "${REFRESH_DNSTWIST:-0}" != "1" ] && [ -s "$CACHE_DICT" ] && [ "$(jq 'length' "$CACHE_DICT" 2>/dev/null || echo 0)" -gt 2 ]; then
  if find "$CACHE_DICT" -mmin "-$DNSTWIST_CACHE_TTL_MIN" | grep -q .; then
    USE_DICT_CACHE=1
  fi
fi

if [ "$USE_DICT_CACHE" -eq 1 ]; then
  echo "[CACHE HIT] dnstwist_dict_cache.json" >> "$RUN_DIR/logs/collection.log"
  cp "$CACHE_DICT" "$RUN_DIR/raw/dnstwist_dict.json"
else
  echo "[CACHE MISS] Running dnstwist --fuzzers dictionary (60 words, timeout=300s)..." >> "$RUN_DIR/logs/collection.log"
  timeout 300 dnstwist --registered --fuzzers dictionary --dictionary "$RUN_DIR/logs/lure_dict_clean.txt" --format json paypal.com > "$RUN_DIR/raw/dnstwist_dict.json" 2>> "$RUN_DIR/logs/collection.log" || echo "[]" > "$RUN_DIR/raw/dnstwist_dict.json"
  if [ "$(jq 'length' "$RUN_DIR/raw/dnstwist_dict.json" 2>/dev/null || echo 0)" -gt 2 ]; then
    cp "$RUN_DIR/raw/dnstwist_dict.json" "$CACHE_DICT"
  fi
fi

# 2. crt.sh (timeout 150s, retry 3 lần; đọc động top CRTSH_TOP_N=10 từ từ điển)
CACHE_CRT="$STATE_DIR/crtsh_general_cache.json"
LEGACY_CRT="$BASE_DIR/raw/crtsh_paypal.json"
if [ ! -s "$CACHE_CRT" ] && [ -s "$LEGACY_CRT" ] && [ "$(jq 'length' "$LEGACY_CRT" 2>/dev/null || echo 0)" -gt 10 ]; then
  cp "$LEGACY_CRT" "$CACHE_CRT"
fi

echo "[]" > "$RUN_DIR/raw/crtsh_paypal.json"
HTTP_CRT="000"
CRT_LIVE_OK=0
for attempt in 1 2 3; do
  HTTP_CRT=$(curl -sL -A "Mozilla/5.0" --max-time 150 -w "%{http_code}" -o "$RUN_DIR/raw/crtsh_tmp.json" "https://crt.sh/?q=%25paypal%25&exclude=expired&output=json" || echo "000")
  if [ "$HTTP_CRT" = "200" ] && jq -e 'type == "array" and length > 0' "$RUN_DIR/raw/crtsh_tmp.json" >/dev/null 2>&1; then
    mv "$RUN_DIR/raw/crtsh_tmp.json" "$RUN_DIR/raw/crtsh_paypal.json"
    cp "$RUN_DIR/raw/crtsh_paypal.json" "$CACHE_CRT"
    CRT_LIVE_OK=1
    break
  fi
  rm -f "$RUN_DIR/raw/crtsh_tmp.json"
  sleep 6
done

if [ "$CRT_LIVE_OK" -eq 0 ] && [ -s "$CACHE_CRT" ] && find "$CACHE_CRT" -mmin "-$DNSTWIST_CACHE_TTL_MIN" | grep -q .; then
  echo "[CACHE FALLBACK] crt.sh live failed (HTTP=$HTTP_CRT); using crtsh_general_cache.json (<24h)" >> "$RUN_DIR/logs/collection.log"
  cp "$CACHE_CRT" "$RUN_DIR/raw/crtsh_paypal.json"
fi

echo "[]" > "$RUN_DIR/raw/crtsh_targeted.json"
CONSEC_429=0
TARGET_LURES=$(head -n "$CRTSH_TOP_N" "$RUN_DIR/logs/lure_dict_clean.txt" || true)
for pat in $(printf "%s\n" "$TARGET_LURES" | awk 'NF {print "paypal-" $0}') "paypa1"; do
  HTTP_T=$(curl -sL -A "Mozilla/5.0" --max-time 90 -w "%{http_code}" -o "$RUN_DIR/raw/crtsh_t.json" "https://crt.sh/?q=%25${pat}%25&exclude=expired&output=json" || echo "000")
  if [ "$HTTP_T" = "429" ]; then
    CONSEC_429=$((CONSEC_429 + 1))
    rm -f "$RUN_DIR/raw/crtsh_t.json"
    if [ "$CONSEC_429" -ge 2 ]; then
      echo "[WARN] crt.sh tra HTTP 429 lien tiep 2 lan; dung som vong lap muc tieu." >> "$RUN_DIR/logs/collection.log"
      break
    fi
    sleep 6
    continue
  fi
  CONSEC_429=0
  if [ "$HTTP_T" = "200" ] && jq -e 'type == "array"' "$RUN_DIR/raw/crtsh_t.json" >/dev/null 2>&1; then
    jq -s '.[0] + .[1]' "$RUN_DIR/raw/crtsh_targeted.json" "$RUN_DIR/raw/crtsh_t.json" > "$RUN_DIR/raw/crtsh_m.json" && mv "$RUN_DIR/raw/crtsh_m.json" "$RUN_DIR/raw/crtsh_targeted.json"
  fi
  rm -f "$RUN_DIR/raw/crtsh_t.json"
  sleep 4
done
jq 'unique_by(.id)' "$RUN_DIR/raw/crtsh_targeted.json" > "$RUN_DIR/raw/crtsh_u.json" && mv "$RUN_DIR/raw/crtsh_u.json" "$RUN_DIR/raw/crtsh_targeted.json"

# 3. urlscan.io (chỉ tìm kiếm tổng quát ở Bước 1 khi có URLSCAN_API_KEY)
if [ -n "${URLSCAN_API_KEY:-}" ]; then
  HTTP_US=$(curl -sL -A "Mozilla/5.0" -H "Accept: application/json" -H "API-Key: $URLSCAN_API_KEY" --max-time 60 -w "%{http_code}" -o "$RUN_DIR/raw/urlscan_tmp.json" "https://urlscan.io/api/v1/search/?q=domain:*paypal*+AND+NOT+domain:paypal.com&size=50" || echo "000")
  if [ "$HTTP_US" = "200" ] && jq -e '.results' "$RUN_DIR/raw/urlscan_tmp.json" >/dev/null 2>&1; then
    mv "$RUN_DIR/raw/urlscan_tmp.json" "$RUN_DIR/raw/urlscan_results.json"
  else
    rm -f "$RUN_DIR/raw/urlscan_tmp.json"
    echo '{"results":[]}' > "$RUN_DIR/raw/urlscan_results.json"
  fi
else
  HTTP_US="SKIP"
  echo '{"results":[]}' > "$RUN_DIR/raw/urlscan_results.json"
fi

# 4. Tải nguyên vẹn feed cộng đồng (OpenPhish, Phishing.Database timeout 150s + retry 2 lần) + PhishTank probe
HTTP_OP="000"
for attempt in 1 2; do
  HTTP_OP=$(curl -sL -A "Mozilla/5.0" --max-time 60 -w "%{http_code}" -o "$RUN_DIR/raw/openphish_all.txt" "https://openphish.com/feed.txt" || echo "000")
  [ "$HTTP_OP" = "200" ] && [ -s "$RUN_DIR/raw/openphish_all.txt" ] && break
  sleep 4
done
[ "$HTTP_OP" = "200" ] || : > "$RUN_DIR/raw/openphish_all.txt"

HTTP_PDB="000"
for attempt in 1 2; do
  HTTP_PDB=$(curl --compressed -sL -A "Mozilla/5.0" --max-time 150 -w "%{http_code}" -o "$RUN_DIR/raw/phishing_db_tmp.txt" "https://raw.githubusercontent.com/mitchellkrogza/Phishing.Database/master/phishing-domains-ACTIVE.txt" || echo "000")
  if [ "$HTTP_PDB" = "200" ] && [ -s "$RUN_DIR/raw/phishing_db_tmp.txt" ]; then
    mv "$RUN_DIR/raw/phishing_db_tmp.txt" "$RUN_DIR/raw/phishing_db_active.txt"
    break
  fi
  rm -f "$RUN_DIR/raw/phishing_db_tmp.txt"
  sleep 5
done
[ -s "$RUN_DIR/raw/phishing_db_active.txt" ] || : > "$RUN_DIR/raw/phishing_db_active.txt"

HTTP_PT=$(curl -sI -L -A "Mozilla/5.0" --max-time 30 -w "%{http_code}" -o /dev/null "https://data.phishtank.com/data/online-valid.json" || echo "000")
printf "checked_at_utc=%s\nphishtank_http=%s\n" "$(date -u +"%Y-%m-%dT%H:%M:%SZ")" "$HTTP_PT" > "$RUN_DIR/raw/phishtank_status.txt"

echo "HTTP_STATUS: crtsh=$HTTP_CRT urlscan=$HTTP_US openphish=$HTTP_OP phishing_db=$HTTP_PDB phishtank=$HTTP_PT" >> "$RUN_DIR/logs/collection.log"

# 5. Chạy bộ chấm điểm 2 lớp và chọn 30 mẫu đối chứng đa dạng theo tên miền gốc
MON_ARGS=(--run-dir "$RUN_DIR" --state-dir "$STATE_DIR")
if [ "${RESET_STATE:-0}" = "1" ]; then
  MON_ARGS+=(--reset-state)
fi
python3 "$BASE_DIR/scripts/phishing_monitor.py" "${MON_ARGS[@]}" 2>&1 | tee "$RUN_DIR/logs/monitor.log"

HALF_LIMIT=$(( SAMPLE_LIMIT / 2 ))
{
  jq -r '.[].domain' "$RUN_DIR/alerts/alerts_all.json" 2>/dev/null | awk -F. '{root=$(NF-1)"."$NF; if (!seen_root[root]++) print $0}' | head -n "$HALF_LIMIT"
  jq -r '[.[] | select(.risk_score < 60)] | .[].domain' "$RUN_DIR/alerts/candidates_scored.json" 2>/dev/null | awk -F. '{root=$(NF-1)"."$NF; if (!seen_low[root]++) print $0}' | head -n "$SAMPLE_LIMIT"
  jq -r '.[].domain' "$RUN_DIR/alerts/candidates_scored.json" 2>/dev/null
} | awk 'NF && !seen[$0]++' | head -n "$SAMPLE_LIMIT" > "$RUN_DIR/alerts/sample_12_domains.txt"

echo "Elapsed: ${SECONDS}s" >> "$RUN_DIR/logs/collection.log"

(cd "$RUN_DIR" && find raw/ alerts/ logs/ -type f | sort | xargs -r sha256sum > manifest.sha256)

OP_HITS=$(jq '[.[] | select(.sources | index("openphish"))] | length' "$RUN_DIR/alerts/candidates_scored.json" 2>/dev/null || echo 0)
PDB_HITS=$(jq '[.[] | select(.sources | index("phishing_db"))] | length' "$RUN_DIR/alerts/candidates_scored.json" 2>/dev/null || echo 0)

echo ""
echo "--- Collection Summary ($RUN_ID | Tor=$TOR_IP | Elapsed=${SECONDS}s) ---"
echo "dnstwist (fuzz): $(jq 'length' "$RUN_DIR/raw/dnstwist_paypal.json" 2>/dev/null || echo 0) domains (cache=$USE_FUZZ_CACHE)"
echo "dnstwist (dict): $(jq 'length' "$RUN_DIR/raw/dnstwist_dict.json" 2>/dev/null || echo 0) domains (60 words, cache=$USE_DICT_CACHE)"
echo "crt.sh (certs):  $(jq 'length' "$RUN_DIR/raw/crtsh_paypal.json" 2>/dev/null || echo 0) general + $(jq 'length' "$RUN_DIR/raw/crtsh_targeted.json" 2>/dev/null || echo 0) unique targeted (HTTP $HTTP_CRT)"
echo "urlscan.io:      $(if [ "$HTTP_US" = "SKIP" ]; then echo "deferred to Step 2 (no API key)"; else echo "$(jq '.results | length' "$RUN_DIR/raw/urlscan_results.json" 2>/dev/null || echo 0) results (HTTP $HTTP_US)"; fi)"
echo "openphish:       $(wc -l < "$RUN_DIR/raw/openphish_all.txt" 2>/dev/null || echo 0) URLs ($OP_HITS matched domains)"
echo "phishing_db:     $(wc -l < "$RUN_DIR/raw/phishing_db_active.txt" 2>/dev/null || echo 0) active domains ($PDB_HITS matched, HTTP $HTTP_PDB)"
echo "phishtank probe: HTTP $HTTP_PT"
echo "candidates:      $(jq 'length' "$RUN_DIR/alerts/candidates_scored.json" 2>/dev/null || echo 0) unique domains ($(jq 'length' "$RUN_DIR/alerts/ip_alerts.json" 2>/dev/null || echo 0) IP alerts)"
echo "alerts (>=60):   $(jq 'length' "$RUN_DIR/alerts/alerts_all.json" 2>/dev/null || echo 0) total ($(jq 'length' "$RUN_DIR/alerts/alerts_new.json" 2>/dev/null || echo 0) new)"
echo "--- Sample Domains ($SAMPLE_LIMIT targets -> alerts/sample_12_domains.txt) ---"
cat "$RUN_DIR/alerts/sample_12_domains.txt"

if [ -f "$SCRIPT_DIR/cs3_summary_tables.py" ]; then
  echo ""
  python3 "$SCRIPT_DIR/cs3_summary_tables.py" --mode collection --base-dir "$BASE_DIR"
  echo ""
  python3 "$SCRIPT_DIR/cs3_summary_tables.py" --mode alerts --base-dir "$BASE_DIR"
fi
