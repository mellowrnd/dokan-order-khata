import { Order } from '../types/order';
import {
  formatBengaliDateLabel,
  formatPhoneBn,
  getLocalDateKey,
  getOffsetDateKey,
  toBengaliDigits,
} from './bengali';

const ORDERS_STORAGE_KEY = 'bd_order_khata_orders_v1';
const INITIALIZED_KEY = 'bd_order_khata_initialized_v1';
const SHOP_NAME_KEY = 'bd_order_khata_shop_name_v1';

function makeTimestampForDate(dateOffsetDays: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dateOffsetDays);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function createInitialSampleOrders(): Order[] {
  const today = getLocalDateKey();
  const yesterday = getOffsetDateKey(-1);

  return [
    {
      id: 'sample-106',
      serial: 106,
      customerName: 'মোঃ কামরুল ইসলাম',
      phone: '01715884210',
      product: 'মিনিকেট চাল ২৫ কেজি, সয়াবিন তেল ৫ লিটার',
      amount: 2850,
      isPaid: false,
      isDelivered: false,
      createdAt: makeTimestampForDate(0, 14, 20),
      dateKey: today,
      note: 'বিকালে বাসায় পৌঁছে দিতে হবে',
    },
    {
      id: 'sample-105',
      serial: 105,
      customerName: 'নুসরাত জাহান মিম',
      phone: '01819452301',
      product: 'দেশি মসুর ডাল ২ কেজি, পেঁয়াজ ৩ কেজি, চিনি ২ কেজি',
      amount: 980,
      isPaid: true,
      isDelivered: true,
      createdAt: makeTimestampForDate(0, 12, 45),
      dateKey: today,
    },
    {
      id: 'sample-104',
      serial: 104,
      customerName: 'আব্দুল হাকিম মিয়া',
      phone: '01912330945',
      product: 'আটা ৫ কেজি, গুঁড়া দুধ ৫০০ গ্রাম, চা পাতা ৪০০ গ্রাম',
      amount: 1340,
      isPaid: true,
      isDelivered: false,
      createdAt: makeTimestampForDate(0, 11, 10),
      dateKey: today,
      note: 'দোকান থেকে নিজে এসে নেবেন',
    },
    {
      id: 'sample-103',
      serial: 103,
      customerName: 'তানভীর আহমেদ',
      phone: '01674219834',
      product: 'সরিষার তেল ২ লিটার, কালিজিরা চাল ৩ কেজি',
      amount: 1150,
      isPaid: false,
      isDelivered: true,
      createdAt: makeTimestampForDate(0, 9, 30),
      dateKey: today,
      note: 'বিকাশে টাকা পাঠাবে',
    },
    {
      id: 'sample-102',
      serial: 102,
      customerName: 'ফারজানা আক্তার',
      phone: '01756903122',
      product: 'পোলাও চাল ৫ কেজি, ঘি ৫০০ গ্রাম, কিশমিশ ২৫০ গ্রাম',
      amount: 1920,
      isPaid: true,
      isDelivered: true,
      createdAt: makeTimestampForDate(-1, 18, 15),
      dateKey: yesterday,
    },
    {
      id: 'sample-101',
      serial: 101,
      customerName: 'রফিকুল আলম',
      phone: '01711654098',
      product: 'নাজিরশাইল চাল ১০ কেজি, লবণ ২ প্যাকেট, সাবান ৪টি',
      amount: 1260,
      isPaid: false,
      isDelivered: true,
      createdAt: makeTimestampForDate(-1, 16, 5),
      dateKey: yesterday,
    },
  ];
}

export function loadOrders(): Order[] {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);

    if (!initialized && !raw) {
      const seeded = createInitialSampleOrders();
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(seeded));
      localStorage.setItem(INITIALIZED_KEY, '1');
      return seeded;
    }

    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Order[];
  } catch {
    return [];
  }
}

export function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    localStorage.setItem(INITIALIZED_KEY, '1');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

const DEFAULT_SHOP_NAME = 'রহিম স্টোর';
const LEGACY_DEFAULT_SHOP_NAME = 'আমার দোকানের খাতা';

export function loadShopName(): string {
  try {
    const saved = localStorage.getItem(SHOP_NAME_KEY);
    if (!saved || saved === LEGACY_DEFAULT_SHOP_NAME) {
      return DEFAULT_SHOP_NAME;
    }
    return saved;
  } catch {
    return DEFAULT_SHOP_NAME;
  }
}

export function saveShopName(name: string): void {
  try {
    localStorage.setItem(SHOP_NAME_KEY, name.trim() || DEFAULT_SHOP_NAME);
  } catch {
    // Ignore storage errors
  }
}

export function getNextSerial(orders: Order[]): number {
  if (orders.length === 0) return 101;
  const maxSerial = orders.reduce((max, o) => (o.serial > max ? o.serial : max), 100);
  return maxSerial + 1;
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportOrdersToCsv(orders: Order[], shopName: string): void {
  const headers = [
    'অর্ডার নং',
    'তারিখ',
    'ক্রেতার নাম',
    'ফোন নম্বর',
    'পণ্য',
    'টাকা',
    'পরিশোধের অবস্থা',
    'ডেলিভারি অবস্থা',
    'মন্তব্য',
  ];

  const rows = orders.map((order) => [
    `#${toBengaliDigits(order.serial)}`,
    formatBengaliDateLabel(order.dateKey),
    order.customerName,
    formatPhoneBn(order.phone),
    order.product,
    String(order.amount),
    order.isPaid ? 'পরিশোধিত' : 'বাকি',
    order.isDelivered ? 'ডেলিভারি হয়েছে' : 'ডেলিভারি বাকি',
    order.note ?? '',
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const todayKey = getLocalDateKey();
  link.href = url;
  link.download = `${shopName.replace(/\s+/g, '-')}-অর্ডার-খাতা-${todayKey}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
