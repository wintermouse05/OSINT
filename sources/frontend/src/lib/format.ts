export function dateTime(value: string | null, short = false): string {
  if (!value) return 'Chưa bắt đầu';
  return new Intl.DateTimeFormat('vi-VN', {timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit',
    ...(short ? {} : {year: 'numeric'}), hour: '2-digit', minute: '2-digit'}).format(new Date(value));
}
export const shortId = (id: string): string => id.slice(0, 8).toUpperCase();
export function duration(ms: number | null): string {return ms === null ? 'Chưa đo' : ms < 1000 ? `${ms.toFixed(0)} ms` : `${(ms / 1000).toFixed(1)} s`;}
export function percent(value: number | null): string {return value === null ? 'N/A' : `${value.toLocaleString('vi-VN', {maximumFractionDigits: 2})}%`;}
export const toolName = (id: string): string => ({'mock-alpha': 'Mock Alpha', 'mock-beta': 'Mock Beta', subfinder: 'Subfinder', crtsh: 'crt.sh'}[id] ?? id);
export async function saveBlob(blob: Blob, name: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
