import React, { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Trash2, Upload, X } from 'lucide-react';
import { Order } from '../types/order';
import { getLocalDateKey, toBengaliDigits } from '../utils/bengali';
import { exportOrdersToCsv } from '../utils/storage';

interface BackupModalProps {
  isOpen: boolean;
  shopName: string;
  orders: Order[];
  onClose: () => void;
  onUpdateShopName: (name: string) => void;
  onImportOrders: (orders: Order[]) => void;
  onClearAllOrders: () => void;
}

export function BackupModal({
  isOpen,
  shopName,
  orders,
  onClose,
  onUpdateShopName,
  onImportOrders,
  onClearAllOrders,
}: BackupModalProps) {
  const [nameDraft, setNameDraft] = useState(shopName);
  const [confirmClear, setConfirmClear] = useState(false);
  const [importMessage, setImportMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleSaveShopName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateShopName(nameDraft.trim() || 'আমার দোকানের খাতা');
    setImportMessage({ type: 'success', text: 'দোকানের নাম সংরক্ষণ করা হয়েছে।' });
  };

  const handleExportJson = () => {
    const payload = {
      shopName,
      exportedAt: new Date().toISOString(),
      orders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `order-khata-backup-${getLocalDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const importedList: unknown = Array.isArray(parsed)
          ? parsed
          : parsed?.orders;

        if (!Array.isArray(importedList)) {
          setImportMessage({
            type: 'error',
            text: 'সঠিক ব্যাকআপ ফাইল নির্বাচন করুন।',
          });
          return;
        }

        const validOrders = importedList.filter(
          (item): item is Order =>
            Boolean(
              item &&
                typeof item === 'object' &&
                typeof (item as Order).id === 'string' &&
                typeof (item as Order).customerName === 'string' &&
                typeof (item as Order).amount === 'number'
            )
        );

        onImportOrders(validOrders);
        if (parsed?.shopName && typeof parsed.shopName === 'string') {
          setNameDraft(parsed.shopName);
          onUpdateShopName(parsed.shopName);
        }
        setImportMessage({
          type: 'success',
          text: `${toBengaliDigits(validOrders.length)}টি অর্ডার সফলভাবে পুনরুদ্ধার হয়েছে।`,
        });
      } catch {
        setImportMessage({
          type: 'error',
          text: 'ফাইলটি পড়া যায়নি। অনুগ্রহ করে সঠিক JSON ব্যাকআপ দিন।',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2
            id="backup-modal-title"
            className="font-display text-lg font-bold text-slate-900"
          >
            খাতা সংরক্ষণ ও দোকানের তথ্য
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {importMessage && (
            <div
              role="status"
              className={`px-3.5 py-2.5 rounded-lg text-sm font-medium border ${
                importMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {importMessage.text}
            </div>
          )}

          {/* Shop Name Setting */}
          <form onSubmit={handleSaveShopName} className="space-y-2">
            <label
              htmlFor="shop-name-input"
              className="block text-sm font-medium text-slate-700"
            >
              দোকানের নাম
            </label>
            <div className="flex items-center gap-2">
              <input
                id="shop-name-input"
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="যেমন: মায়ের দোয়া স্টোর"
                className="flex-1 h-10 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
              />
              <button
                type="submit"
                className="px-4 h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                সংরক্ষণ
              </button>
            </div>
          </form>

          {/* Export / Import Section */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                ডেটা ডাউনলোড ও ব্যাকআপ
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                সব তথ্য আপনার ব্রাউজারে সংরক্ষিত থাকে। নিরাপত্তার জন্য মাঝে মাঝে
                ফাইল ডাউনলোড করে রাখুন।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={orders.length === 0}
                onClick={() => exportOrdersToCsv(orders, shopName)}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>এক্সেল (CSV) ডাউনলোড</span>
              </button>

              <button
                type="button"
                disabled={orders.length === 0}
                onClick={handleExportJson}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                <span>ব্যাকআপ সেভ (JSON)</span>
              </button>
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 py-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                <span>আগের ব্যাকআপ ফাইল থেকে পুনরুদ্ধার করুন</span>
              </button>
            </div>
          </div>

          {/* Clear Ledger */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">খাতা পরিষ্কার করুন</p>
              <p className="text-xs text-slate-500">
                মোট {toBengaliDigits(orders.length)}টি অর্ডার স্থায়ীভাবে মুছে যাবে।
              </p>
            </div>

            {confirmClear ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllOrders();
                    setConfirmClear(false);
                    setImportMessage({
                      type: 'success',
                      text: 'খাতার সব অর্ডার মুছে ফেলা হয়েছে।',
                    });
                  }}
                  className="px-3 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  নিশ্চিত মুছুন
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  বাতিল
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={orders.length === 0}
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 disabled:opacity-40 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>সব মুছুন</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
