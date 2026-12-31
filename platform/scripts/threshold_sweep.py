"""Kịch bản phân tích ngoại tuyến độ nhạy ngưỡng Risk Score (Threshold Sweep).

Mục đích:
- Đọc chỉ-đọc (read-only) tệp ứng viên và tệp thẩm định thực nghiệm (mặc định từ CS3),
  không sửa đổi dữ liệu gốc nhằm bảo toàn mã băm manifest.sha256.
- Tính mã băm SHA-256 của tệp đầu vào, quét qua nhiều mức ngưỡng điểm rủi ro
  và xuất báo cáo định lượng dạng JSON để làm bằng chứng khoa học cho ngưỡng cảnh báo.
- Thiết kế dạng tham số dòng lệnh (--candidates, --eval, --thresholds, --out)
  để dễ dàng tái sử dụng cho các bộ dữ liệu kiểm chứng khác về sau.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
from typing import Any


DEFAULT_THRESHOLDS = (40, 50, 60, 70, 80)


def sha256_file(path: Path) -> str:
    """Tính mã băm SHA-256 của một tệp để lưu vết bằng chứng đầu vào."""
    digest = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def load_json(path: Path) -> Any:
    """Đọc tệp JSON UTF-8 an toàn."""
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def evaluate_threshold(
    threshold: int,
    candidates: list[dict[str, Any]],
    eval_items: list[dict[str, Any]],
) -> dict[str, Any]:
    """Đánh giá khả năng lọc nhiễu và độ chính xác tại một ngưỡng điểm cụ thể."""
    total_candidates = len(candidates)
    alerts_all = sum(1 for item in candidates if int(item.get("risk_score", 0)) >= threshold)
    filtered_out = total_candidates - alerts_all
    noise_reduction_pct = (
        round(filtered_out / total_candidates * 100.0, 2) if total_candidates else 0.0
    )

    # Tổng số mẫu đã xác định nhãn thật (TP và FP) trong tập thẩm định
    total_known_tp = sum(1 for item in eval_items if item.get("verdict") == "TP")
    total_known_fp = sum(1 for item in eval_items if item.get("verdict") == "FP")

    # Tập mẫu bị kích hoạt cảnh báo ở ngưỡng đang xét
    triggered = [item for item in eval_items if int(item.get("risk_score", 0)) >= threshold]
    tp = sum(1 for item in triggered if item.get("verdict") == "TP")
    fp = sum(1 for item in triggered if item.get("verdict") == "FP")
    needs_review = sum(1 for item in triggered if item.get("verdict") == "Needs_Review")
    fp_markmonitor = sum(
        1 for item in triggered if item.get("detail_label") == "FP_MARKMONITOR"
    )
    fn = total_known_tp - tp

    # Tính Precision, Recall (trên tập nhãn TP đã xác nhận) và F1-Score
    precision = (tp / (tp + fp)) if (tp + fp) > 0 else 0.0
    recall = (tp / total_known_tp) if total_known_tp > 0 else 0.0
    f1_score = (
        (2.0 * precision * recall / (precision + recall))
        if (precision + recall) > 0
        else 0.0
    )

    return {
        "threshold": threshold,
        "candidates_total": total_candidates,
        "candidates_alerts": alerts_all,
        "candidates_filtered_out": filtered_out,
        "noise_reduction_pct": noise_reduction_pct,
        "eval_triggered": len(triggered),
        "tp": tp,
        "fp": fp,
        "fn": fn,
        "needs_review": needs_review,
        "fp_markmonitor": fp_markmonitor,
        "total_known_tp": total_known_tp,
        "total_known_fp": total_known_fp,
        "precision_pct": round(precision * 100.0, 2),
        "recall_pct": round(recall * 100.0, 2),
        "f1_pct": round(f1_score * 100.0, 2),
    }


def parse_args() -> argparse.Namespace:
    """Đọc tham số dòng lệnh với đường dẫn mặc định trỏ về bộ dữ liệu CS3."""
    script_dir = Path(__file__).resolve().parent
    repo_root = script_dir.parent.parent  # Thư mục osint/

    parser = argparse.ArgumentParser(
        description="Kiểm chứng ngoại tuyến các mức ngưỡng Risk Score trên dữ liệu thực nghiệm."
    )
    parser.add_argument(
        "--candidates",
        type=Path,
        default=repo_root / "data" / "cs3" / "alerts" / "candidates_scored.json",
        help="Đường dẫn tới tệp danh sách ứng viên đã chấm điểm (chỉ đọc).",
    )
    parser.add_argument(
        "--eval",
        type=Path,
        default=repo_root / "data" / "cs3" / "enriched" / "evaluation_summary.json",
        help="Đường dẫn tới tệp mẫu đã thẩm định nhãn TP/FP/Needs_Review (chỉ đọc).",
    )
    parser.add_argument(
        "--thresholds",
        type=str,
        default=",".join(str(t) for t in DEFAULT_THRESHOLDS),
        help="Danh sách ngưỡng cần quét, cách nhau bằng dấu phẩy (ví dụ: 40,50,60,70,80).",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=script_dir / "results" / "cs3_threshold_sweep.json",
        help="Đường dẫn tệp JSON lưu kết quả kiểm chứng.",
    )
    return parser.parse_args()


def main() -> None:
    """Chạy quét ngưỡng, in bảng tóm tắt và lưu tệp JSON bằng chứng."""
    args = parse_args()
    thresholds = [int(x.strip()) for x in args.thresholds.split(",") if x.strip()]

    candidates_raw = load_json(args.candidates)
    candidates = candidates_raw if isinstance(candidates_raw, list) else candidates_raw.get("items", [])

    eval_raw = load_json(args.eval)
    eval_items = eval_raw.get("items", []) if isinstance(eval_raw, dict) else eval_raw

    rows = [evaluate_threshold(th, candidates, eval_items) for th in thresholds]

    report = {
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "inputs": {
            "candidates_file": str(args.candidates.name),
            "candidates_sha256": sha256_file(args.candidates),
            "candidates_count": len(candidates),
            "eval_file": str(args.eval.name),
            "eval_sha256": sha256_file(args.eval),
            "eval_count": len(eval_items),
        },
        "thresholds_evaluated": thresholds,
        "results": rows,
    }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    with args.out.open("w", encoding="utf-8") as fh:
        json.dump(report, fh, ensure_ascii=False, indent=2)

    print(f"Da xuat bang chung kiem chung nguong: {args.out}")
    print(f"{'Nguong':>6} | {'Canh bao/3008':>13} | {'Loc nhieu':>9} | {'TP':>3} | {'FP':>3} | {'FN':>3} | {'Prec%':>6} | {'Rec%':>6} | {'F1%':>6} | {'FP_MM':>5}")
    print("-" * 86)
    for r in rows:
        print(
            f"{r['threshold']:>6} | {r['candidates_alerts']:>13} | {r['noise_reduction_pct']:>8.2f}% | "
            f"{r['tp']:>3} | {r['fp']:>3} | {r['fn']:>3} | {r['precision_pct']:>6.2f} | "
            f"{r['recall_pct']:>6.2f} | {r['f1_pct']:>6.2f} | {r['fp_markmonitor']:>5}"
        )


if __name__ == "__main__":
    main()
