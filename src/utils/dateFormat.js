/**
 * Default Roamio display format for calendar dates: **dd-mm-yyyy**.
 * Accepts ISO `yyyy-mm-dd`, a `Date`, or strings already in dd-mm-yyyy.
 */
export function formatDateDdMmYyyy(input) {
  if (input == null || input === '') return '';
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return '';
    const d = String(input.getDate()).padStart(2, '0');
    const m = String(input.getMonth() + 1).padStart(2, '0');
    const y = input.getFullYear();
    return `${d}-${m}-${y}`;
  }

  const s = String(input).trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return `${iso[3]}-${iso[2]}-${iso[1]}`;
  }

  const dmy = s.match(/^(\d{2})-(\d{2})-(\d{4})/);
  if (dmy) {
    return `${dmy[1]}-${dmy[2]}-${dmy[3]}`;
  }

  return s;
}