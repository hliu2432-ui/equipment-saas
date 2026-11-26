// lib/helpers.ts
export function dayDiff(dateStr: string | null): number | null {
  if (!dateStr) return null;
  const m = String(dateStr).match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (!m) return null;
  const target = new Date(parseInt(m[1]), parseInt(m[2]) - 1, parseInt(m[3]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function getStatus(dateStr: string | null) {
  const diff = dayDiff(dateStr);
  if (diff === null) return { key: "invalid", label: "日期异常", diff: null };
  if (Math.abs(diff) > 3650) return { key: "invalid", label: "日期异常", diff: null };
  if (diff < 0) return { key: "expired", label: `已过期 ${-diff} 天`, diff };
  if (diff <= 30) return { key: "soon", label: diff === 0 ? "今天到期" : `剩 ${diff} 天`, diff };
  return { key: "ok", label: `剩 ${diff} 天`, diff };
}

// 这里还可以把原来 HTML 里的 mapDbRow、DB_ALIASES 等复杂映射逻辑搬过来
// 为了今天能跑通，我们先直接在页面里用原始字段名，后续再精细化映射