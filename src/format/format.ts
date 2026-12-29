const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const LAKH = 100_000;
const CRORE = 100 * LAKH;

/** 14200000 becomes "₹1.42 crore". */
export function formatCapital(rupees: number): string {
  const show = (amount: number) => amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  if (rupees >= CRORE) return `₹${show(rupees / CRORE)} crore`;
  if (rupees >= LAKH) return `₹${show(rupees / LAKH)} lakh`;
  return `₹${show(rupees)}`;
}

/** "2023-07-22" becomes "22 Jul 2023". */
export function formatDate(date: string): string {
  const [year, month, day] = date.split('-');
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}
