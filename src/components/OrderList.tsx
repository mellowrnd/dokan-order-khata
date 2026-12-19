import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  PackageCheck,
  Pencil,
  Phone,
  Search,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { NavTab, Order, StatusFilter } from '../types/order';
import {
  formatBengaliDateLabel,
  formatBengaliTime,
  formatPhoneBn,
  formatTaka,
  toBengaliDigits,
} from '../utils/bengali';

interface OrderListProps {
  orders: Order[];
  scopedOrders: Order[];
  activeTab: NavTab;
  statusFilter: StatusFilter;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onStatusFilterChange: (filter: StatusFilter) => void;
  onTogglePaid: (id: string) => void;
  onToggleDelivered: (id: string) => void;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (id: string) => void;
  onResetFilters: () => void;
  onOpenNewOrder: () => void;
}

export function OrderList({
  orders,
  scopedOrders,
  activeTab,
  statusFilter,
  searchQuery,
  onSearchChange,
  onStatusFilterChange,
  onTogglePaid,
  onToggleDelivered,
  onEditOrder,
  onDeleteOrder,
  onResetFilters,
  onOpenNewOrder,
}: OrderListProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const unpaidCount = scopedOrders.filter((o) => !o.isPaid).length;
  const paidCount = scopedOrders.filter((o) => o.isPaid).length;
  const undeliveredCount = scopedOrders.filter((o) => !o.isDelivered).length;
  const deliveredCount = scopedOrders.filter((o) => o.isDelivered).length;

  const filterButtons: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'সব', count: scopedOrders.length },
    { id: 'unpaid', label: 'বাকি', count: unpaidCount },
    { id: 'paid', label: 'পরিশোধিত', count: paidCount },
    { id: 'undelivered', label: 'ডেলিভারি বাকি', count: undeliveredCount },
    { id: 'delivered', label: 'ডেলিভারি হয়েছে', count: deliveredCount },
  ];

  const visibleTotal = orders.reduce((sum, o) => sum + o.amount, 0);
  const visibleDue = orders
    .filter((o) => !o.isPaid)
    .reduce((sum, o) => sum + o.amount, 0);

  const sectionHeading =
    activeTab === 'today'
      ? 'আজকের অর্ডার তালিকা'
      : activeTab === 'due'
        ? 'বাকি টাকার তালিকা'
        : 'সকল অর্ডারের খাতা';

  const hasActiveFilter = Boolean(searchQuery.trim()) || statusFilter !== 'all';

  return (
    <section
      aria-label={sectionHeading}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Search & Filter Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {sectionHeading}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              <span>মোট {toBengaliDigits(orders.length)}টি অর্ডার</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>তালিকার মোট {formatTaka(visibleTotal)}</span>
              {visibleDue > 0 && (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="text-rose-700 font-medium">
                    বাকি {formatTaka(visibleDue)}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ক্রেতার নাম বা ফোন নম্বর দিয়ে খুঁজুন (বাংলা বা ইংরেজি সংখ্যায়)..."
            aria-label="ক্রেতার নাম বা ফোন নম্বর দিয়ে খুঁজুন"
            className="w-full h-11 pl-10 pr-10 rounded-lg border border-slate-300 bg-slate-50/60 focus:bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="অনুসন্ধান মুছুন"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Segmented Filter Controls (Hidden in 'due' tab except delivery filters) */}
        {activeTab !== 'due' && (
          <div
            role="group"
            aria-label="অবস্থা অনুযায়ী ফিল্টার"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
          >
            {filterButtons.map((btn) => {
              const isSelected = statusFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => onStatusFilterChange(btn.id)}
                  aria-pressed={isSelected}
                  className={`px-3 py-1.5 min-h-[36px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {btn.label} ({toBengaliDigits(btn.count)})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Rows or Empty State */}
      {orders.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            {hasActiveFilter
              ? 'এই খোঁজে কোনো অর্ডার পাওয়া যায়নি'
              : activeTab === 'due'
                ? 'কোনো বাকি টাকা নেই'
                : activeTab === 'today'
                  ? 'আজ এখনো কোনো অর্ডার লেখা হয়নি'
                  : 'আপনার অর্ডার খাতা এখনো খালি'}
          </p>
          <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
            {hasActiveFilter
              ? 'অন্য নাম বা ফোন নম্বর দিয়ে চেষ্টা করুন অথবা ফিল্টার পরিষ্কার করুন।'
              : activeTab === 'due'
                ? 'সব অর্ডারের টাকা পরিশোধ হয়ে গেছে।'
                : 'ক্রেতার নাম, ফোন নম্বর, পণ্য আর টাকার পরিমাণ লিখে নতুন অর্ডার যোগ করুন।'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                ফিল্টার মুছুন
              </button>
            ) : (
              activeTab !== 'due' && (
                <button
                  type="button"
                  onClick={onOpenNewOrder}
                  className="px-4 py-2 min-h-[40px] rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  প্রথম অর্ডার যোগ করুন
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200">
          {orders.map((order) => {
            const isDeleting = confirmDeleteId === order.id;

            return (
              <li
                key={order.id}
                className="p-4 sm:px-5 sm:py-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex flex-col gap-3">
                  {/* Top row: Customer info + Amount */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <h3 className="text-base font-semibold text-slate-900 truncate">
                          {order.customerName}
                        </h3>
                        <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          #{toBengaliDigits(order.serial)}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          {formatBengaliDateLabel(order.dateKey)},{' '}
                          {formatBengaliTime(order.createdAt)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <a
                          href={`tel:${order.phone}`}
                          className="inline-flex items-center gap-1.5 text-slate-600 hover:text-emerald-800 transition-colors tabular-nums"
                        >
                          <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          <span>{formatPhoneBn(order.phone)}</span>
                        </a>
                      </div>

                      <p className="mt-2 text-sm text-slate-800 leading-relaxed">
                        {order.product}
                      </p>

                      {order.note && (
                        <p className="mt-1 text-xs text-slate-500">
                          মন্তব্য: {order.note}
                        </p>
                      )}
                    </div>

                    {/* Right: Amount */}
                    <div className="text-right shrink-0">
                      <p
                        className={`font-display text-lg sm:text-xl font-bold tabular-nums whitespace-nowrap ${
                          order.isPaid ? 'text-emerald-800' : 'text-rose-700'
                        }`}
                      >
                        {formatTaka(order.amount)}
                      </p>
                      <p
                        className={`text-xs font-medium mt-0.5 whitespace-nowrap ${
                          order.isPaid ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {order.isPaid ? 'পরিশোধিত' : 'বাকি আছে'}
                      </p>
                    </div>
                  </div>

                  {/* Bottom row: Actionable Status Toggles + Edit/Delete */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Paid Toggle Button */}
                      <button
                        type="button"
                        aria-pressed={order.isPaid}
                        onClick={() => onTogglePaid(order.id)}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                          order.isPaid
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100/80'
                            : 'bg-white border-rose-200 text-rose-700 hover:bg-rose-50'
                        }`}
                      >
                        {order.isPaid ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
                        ) : (
                          <Clock className="w-4 h-4 shrink-0 text-rose-600" aria-hidden="true" />
                        )}
                        <span>{order.isPaid ? 'পরিশোধিত' : 'পরিশোধ চিহ্নিত করুন'}</span>
                      </button>

                      {/* Delivered Toggle Button */}
                      <button
                        type="button"
                        aria-pressed={order.isDelivered}
                        onClick={() => onToggleDelivered(order.id)}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                          order.isDelivered
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100/80'
                            : 'bg-white border-amber-200 text-amber-800 hover:bg-amber-50'
                        }`}
                      >
                        {order.isDelivered ? (
                          <PackageCheck className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
                        ) : (
                          <Truck className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
                        )}
                        <span>
                          {order.isDelivered ? 'ডেলিভারি হয়েছে' : 'ডেলিভারি চিহ্নিত করুন'}
                        </span>
                      </button>
                    </div>

                    {/* Edit & Inline Confirm Delete */}
                    <div className="flex items-center gap-1">
                      {isDeleting ? (
                        <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1">
                          <span className="text-xs font-medium text-rose-800 whitespace-nowrap">
                            মুছে ফেলবেন?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteOrder(order.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            হ্যাঁ
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
                          >
                            না
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditOrder(order)}
                            aria-label={`${order.customerName}-এর অর্ডার সম্পাদনা করুন`}
                            className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>সম্পাদনা</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(order.id)}
                            aria-label={`${order.customerName}-এর অর্ডার মুছুন`}
                            className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>মুছুন</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
