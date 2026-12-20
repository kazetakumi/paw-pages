const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 'YYYY-MM-DD' to "14 Jan 2027". String work only, so no time zone can shift it. */
export const showDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
};

/** Length in code points, as the database counts characters. */
export const len = (s: string) => [...s].length;

/** True for a real calendar date written 'YYYY-MM-DD'. */
export const realDate = (d: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < '0001-01-01') return false;
  const t = new Date(d + 'T00:00:00Z');
  return !Number.isNaN(t.getTime()) && t.toISOString().startsWith(d);
};

/** Relative text for a due item, in days, from the view's days_until. */
export const relative = (days: number) =>
  days < 0 ? `${-days} ${days === -1 ? 'day' : 'days'} overdue` : days === 0 ? 'due today' : days === 1 ? 'tomorrow' : `in ${days} days`;
