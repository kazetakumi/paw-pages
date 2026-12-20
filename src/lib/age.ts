/** Age from a calendar date ('YYYY-MM-DD') as of `today`, e.g. "7 yr 1 mo", "8 mo", "about 1 yr 4 mo". */
export function age(dob: string, approx: boolean, today: string): string {
  const [y, m, d] = dob.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  const months = Math.max(0, (ty - y) * 12 + (tm - m) - (td < d ? 1 : 0));
  const yr = Math.floor(months / 12);
  const mo = months % 12;
  if (months === 0) return approx ? 'about 1 mo' : 'under 1 mo';
  const text = yr === 0 ? `${mo} mo` : mo === 0 ? `${yr} yr` : `${yr} yr ${mo} mo`;
  return approx ? `about ${text}` : text;
}
