const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const BN_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

export function toBengaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export function toEnglishDigits(value: string): string {
  return value.replace(/[০-৯]/g, (ch) => {
    const idx = BN_DIGITS.indexOf(ch);
    return idx >= 0 ? String(idx) : ch;
  });
}

export function formatIndianComma(num: number): string {
  const rounded = Math.round(num);
  const isNegative = rounded < 0;
  const digits = String(Math.abs(rounded));
  if (digits.length <= 3) {
    return (isNegative ? '-' : '') + digits;
  }
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${isNegative ? '-' : ''}${groupedRest},${lastThree}`;
}

export function formatTaka(amount: number): string {
  if (!Number.isFinite(amount)) return '৳ ০';
  const formatted = formatIndianComma(amount);
  return `৳ ${toBengaliDigits(formatted)}`;
}

export function normalizePhone(raw: string): string {
  const ascii = toEnglishDigits(raw);
  return ascii.replace(/[^\d+]/g, '');
}

export function formatPhoneBn(rawPhone: string): string {
  const digits = normalizePhone(rawPhone);
  if (digits.length === 11 && digits.startsWith('01')) {
    return toBengaliDigits(`${digits.slice(0, 5)}-${digits.slice(5)}`);
  }
  if (digits.length === 13 && digits.startsWith('8801')) {
    const local = digits.slice(2);
    return toBengaliDigits(`${local.slice(0, 5)}-${local.slice(5)}`);
  }
  if (digits.length === 14 && digits.startsWith('+8801')) {
    const local = digits.slice(3);
    return toBengaliDigits(`${local.slice(0, 5)}-${local.slice(5)}`);
  }
  return toBengaliDigits(rawPhone.trim());
}

export function parseAmountInput(raw: string): number {
  const cleaned = toEnglishDigits(raw).replace(/[৳,\s]/g, '');
  if (!cleaned) return NaN;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : NaN;
}

export function normalizeSearchText(text: string): string {
  return toEnglishDigits(text).toLowerCase().trim();
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateKey(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getLocalDateKey(d);
}

export function formatBengaliDateLabel(dateKey: string): string {
  const todayKey = getLocalDateKey();
  if (dateKey === todayKey) return 'আজ';
  const yesterdayKey = getOffsetDateKey(-1);
  if (dateKey === yesterdayKey) return 'গতকাল';

  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return toBengaliDigits(dateKey);
  }
  const [year, month, day] = parts;
  const monthName = BN_MONTHS[month - 1] ?? '';
  return `${toBengaliDigits(day)} ${monthName} ${toBengaliDigits(year)}`;
}

export function formatBengaliTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');

  let period = 'রাত';
  if (hours >= 5 && hours < 12) period = 'সকাল';
  else if (hours >= 12 && hours < 16) period = 'দুপুর';
  else if (hours >= 16 && hours < 19) period = 'বিকাল';
  else if (hours >= 19 && hours < 21) period = 'সন্ধ্যা';

  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${period} ${toBengaliDigits(displayHour)}:${toBengaliDigits(minutes)}`;
}

export function formatTodayFullBengali(): string {
  const now = new Date();
  const weekday = BN_WEEKDAYS[now.getDay()];
  const day = toBengaliDigits(now.getDate());
  const month = BN_MONTHS[now.getMonth()];
  const year = toBengaliDigits(now.getFullYear());
  return `${weekday}, ${day} ${month} ${year}`;
}
