/** Age from a calendar date ('YYYY-MM-DD') as of `today`, e.g. "7 yr 1 mo", "8 mo", "about 1 yr 4 mo". */
export function age(dob: string, approx: boolean, today: string): string {
  const [y, m, d] = dob.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  const months = Math.max(0, (ty - y) * 12 + (tm - m) - (td < d ? 1 : 0));
  const yr = Math.floor(months / 12);
  const mo = months % 12;
  const text = yr === 0 ? (mo === 0 ? 'under 1 mo' : `${mo} mo`) : mo === 0 ? `${yr} yr` : `${yr} yr ${mo} mo`;
  return approx ? `about ${text}` : text;
}

/** Today's calendar date in the server's time zone as 'YYYY-MM-DD'. */
export const todayString = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
};
