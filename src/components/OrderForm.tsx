import React, { useEffect, useState } from 'react';
import { Check, PackageCheck, PlusCircle, Save, X } from 'lucide-react';
import { Order, OrderInput } from '../types/order';
import {
  formatTaka,
  normalizePhone,
  parseAmountInput,
  toBengaliDigits,
} from '../utils/bengali';

interface OrderFormProps {
  initialOrder?: Order | null;
  onSubmit: (data: OrderInput) => void;
  onCancel?: () => void;
  nameInputRef?: React.RefObject<HTMLInputElement | null>;
  isModal?: boolean;
}

export function OrderForm({
  initialOrder,
  onSubmit,
  onCancel,
  nameInputRef,
  isModal = false,
}: OrderFormProps) {
  const [customerName, setCustomerName] = useState(initialOrder?.customerName ?? '');
  const [phone, setPhone] = useState(
    initialOrder ? toBengaliDigits(initialOrder.phone) : ''
  );
  const [product, setProduct] = useState(initialOrder?.product ?? '');
  const [amountRaw, setAmountRaw] = useState(
    initialOrder ? toBengaliDigits(initialOrder.amount) : ''
  );
  const [note, setNote] = useState(initialOrder?.note ?? '');
  const [isPaid, setIsPaid] = useState(initialOrder?.isPaid ?? false);
  const [isDelivered, setIsDelivered] = useState(initialOrder?.isDelivered ?? false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialOrder) {
      setCustomerName(initialOrder.customerName);
      setPhone(toBengaliDigits(initialOrder.phone));
      setProduct(initialOrder.product);
      setAmountRaw(toBengaliDigits(initialOrder.amount));
      setNote(initialOrder.note ?? '');
      setIsPaid(initialOrder.isPaid);
      setIsDelivered(initialOrder.isDelivered);
      setError(null);
    }
  }, [initialOrder]);

  const parsedAmount = parseAmountInput(amountRaw);
  const isEditing = Boolean(initialOrder);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customerName.trim();
    const cleanedPhone = normalizePhone(phone);
    const trimmedProduct = product.trim();
    const amountVal = parseAmountInput(amountRaw);

    if (!trimmedName) {
      setError('অনুগ্রহ করে ক্রেতার নাম লিখুন।');
      return;
    }
    if (!cleanedPhone || cleanedPhone.length < 6) {
      setError('অনুগ্রহ করে সঠিক ফোন নম্বর লিখুন।');
      return;
    }
    if (!trimmedProduct) {
      setError('অনুগ্রহ করে পণ্যের বিবরণ লিখুন।');
      return;
    }
    if (!Number.isFinite(amountVal) || amountVal <= 0) {
      setError('অনুগ্রহ করে সঠিক টাকার পরিমাণ লিখুন।');
      return;
    }

    setError(null);
    onSubmit({
      customerName: trimmedName,
      phone: cleanedPhone,
      product: trimmedProduct,
      amount: Math.round(amountVal),
      isPaid,
      isDelivered,
      note: note.trim() || undefined,
    });

    if (!isEditing) {
      setCustomerName('');
      setPhone('');
      setProduct('');
      setAmountRaw('');
      setNote('');
      setIsPaid(false);
      setIsDelivered(false);
      nameInputRef?.current?.focus();
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && (
        <div
          role="alert"
          className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium"
        >
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor={isModal ? 'modal-customer-name' : 'customer-name'}
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          ক্রেতার নাম <span className="text-rose-600">*</span>
        </label>
        <input
          ref={nameInputRef}
          id={isModal ? 'modal-customer-name' : 'customer-name'}
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="যেমন: মোঃ রহিম উদ্দিন"
          autoComplete="name"
          className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={isModal ? 'modal-customer-phone' : 'customer-phone'}
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            ফোন নম্বর <span className="text-rose-600">*</span>
          </label>
          <input
            id={isModal ? 'modal-customer-phone' : 'customer-phone'}
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="০১৭১২-৩৪৫৬৭৮"
            autoComplete="tel"
            className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm tabular-nums focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor={isModal ? 'modal-order-amount' : 'order-amount'}
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            টাকা (৳) <span className="text-rose-600">*</span>
          </label>
          <div className="relative">
            <span
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-semibold text-sm"
              aria-hidden="true"
            >
              ৳
            </span>
            <input
              id={isModal ? 'modal-order-amount' : 'order-amount'}
              type="text"
              inputMode="numeric"
              value={amountRaw}
              onChange={(e) => setAmountRaw(e.target.value)}
              placeholder="১,২৫০"
              className="w-full h-11 pl-8 pr-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm font-semibold tabular-nums focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 transition-colors"
            />
          </div>
          {Number.isFinite(parsedAmount) && parsedAmount > 0 && (
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              মোট: {formatTaka(parsedAmount)}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor={isModal ? 'modal-order-product' : 'order-product'}
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          পণ্য ও পরিমাণ <span className="text-rose-600">*</span>
        </label>
        <textarea
          id={isModal ? 'modal-order-product' : 'order-product'}
          rows={2}
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          placeholder="যেমন: মিনিকেট চাল ১০ কেজি, সয়াবিন তেল ২ লিটার"
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm resize-none focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 transition-colors"
        />
      </div>

      <div>
        <label
          htmlFor={isModal ? 'modal-order-note' : 'order-note'}
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          মন্তব্য <span className="text-slate-400 font-normal">(ঐচ্ছিক)</span>
        </label>
        <input
          id={isModal ? 'modal-order-note' : 'order-note'}
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="যেমন: বিকালে বাসায় পৌঁছে দিতে হবে / বিকাশে দেবে"
          className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 transition-colors"
        />
      </div>

      <div className="pt-1 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          role="switch"
          aria-checked={isPaid}
          onClick={() => setIsPaid((v) => !v)}
          className={`flex items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
            isPaid
              ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
              : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Check
            className={`w-4 h-4 shrink-0 ${isPaid ? 'text-emerald-700' : 'text-slate-400'}`}
            aria-hidden="true"
          />
          <span>পরিশোধিত</span>
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={isDelivered}
          onClick={() => setIsDelivered((v) => !v)}
          className={`flex items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
            isDelivered
              ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
              : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <PackageCheck
            className={`w-4 h-4 shrink-0 ${
              isDelivered ? 'text-emerald-700' : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
          <span>ডেলিভারি হয়েছে</span>
        </button>
      </div>

      <div className="pt-2 flex items-center gap-2.5">
        <button
          type="submit"
          className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          {isEditing ? (
            <>
              <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>পরিবর্তন সংরক্ষণ করুন</span>
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>খাতায় যোগ করুন</span>
            </>
          )}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
          >
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>বাতিল</span>
          </button>
        )}
      </div>
    </form>
  );
}
