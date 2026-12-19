import { Order } from '../types/order';
import { formatTaka, getLocalDateKey, toBengaliDigits } from '../utils/bengali';

interface SummaryStripProps {
  orders: Order[];
  onQuickFilterDue: () => void;
  onQuickFilterUndelivered: () => void;
}

export function SummaryStrip({
  orders,
  onQuickFilterDue,
  onQuickFilterUndelivered,
}: SummaryStripProps) {
  const todayKey = getLocalDateKey();
  const todayOrders = orders.filter((o) => o.dateKey === todayKey);

  const todayTotalSales = todayOrders.reduce((sum, o) => sum + o.amount, 0);
  const todayPaidAmount = todayOrders
    .filter((o) => o.isPaid)
    .reduce((sum, o) => sum + o.amount, 0);
  const todayDueAmount = todayOrders
    .filter((o) => !o.isPaid)
    .reduce((sum, o) => sum + o.amount, 0);

  const totalDueOrders = orders.filter((o) => !o.isPaid);
  const totalDueAmount = totalDueOrders.reduce((sum, o) => sum + o.amount, 0);

  const pendingDeliveryOrders = orders.filter((o) => !o.isDelivered);
  const todayDeliveredCount = todayOrders.filter((o) => o.isDelivered).length;
  const todayPaidCount = todayOrders.filter((o) => o.isPaid).length;

  return (
    <section
      aria-label="আজকের হিসাবের সারাংশ"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        {/* 1. Today's Total Sales */}
        <div className="p-5 sm:p-6">
          <p className="text-sm font-medium text-slate-600">আজকের মোট বিক্রি</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatTaka(todayTotalSales)}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            <span>{toBengaliDigits(todayOrders.length)}টি অর্ডার</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>আজকের বাকি {formatTaka(todayDueAmount)}</span>
          </p>
        </div>

        {/* 2. Total Due Amount */}
        <button
          type="button"
          onClick={onQuickFilterDue}
          className="p-5 sm:p-6 text-left hover:bg-slate-50/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700"
        >
          <p className="text-sm font-medium text-slate-600">মোট বাকি টাকা</p>
          <p
            className={`mt-2 font-display text-3xl font-bold tracking-tight tabular-nums ${
              totalDueAmount > 0 ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            {formatTaka(totalDueAmount)}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {totalDueOrders.length > 0 ? (
              <>
                <span>{toBengaliDigits(totalDueOrders.length)}টি অর্ডারে বাকি</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="text-rose-700 font-medium">তালিকা দেখুন</span>
              </>
            ) : (
              <span>কোনো বাকি নেই</span>
            )}
          </p>
        </button>

        {/* 3. Today's Cash Collected */}
        <div className="p-5 sm:p-6 sm:border-t lg:border-t-0 border-slate-200">
          <p className="text-sm font-medium text-slate-600">আজকের আদায়</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {formatTaka(todayPaidAmount)}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            <span>{toBengaliDigits(todayPaidCount)}টি অর্ডার পরিশোধিত</span>
          </p>
        </div>

        {/* 4. Pending Delivery */}
        <button
          type="button"
          onClick={onQuickFilterUndelivered}
          className="p-5 sm:p-6 text-left sm:border-t lg:border-t-0 border-slate-200 hover:bg-slate-50/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700"
        >
          <p className="text-sm font-medium text-slate-600">ডেলিভারি বাকি</p>
          <p
            className={`mt-2 font-display text-3xl font-bold tracking-tight tabular-nums ${
              pendingDeliveryOrders.length > 0 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {toBengaliDigits(pendingDeliveryOrders.length)}টি
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            <span>আজ ডেলিভারি {toBengaliDigits(todayDeliveredCount)}টি</span>
            {pendingDeliveryOrders.length > 0 && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="text-amber-700 font-medium">বাকিগুলো দেখুন</span>
              </>
            )}
          </p>
        </button>
      </div>
    </section>
  );
}
