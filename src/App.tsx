import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { Header } from './components/Header';
import { OrderForm } from './components/OrderForm';
import { OrderList } from './components/OrderList';
import { SummaryStrip } from './components/SummaryStrip';
import { NavTab, Order, OrderInput, StatusFilter } from './types/order';
import {
  formatTodayFullBengali,
  getLocalDateKey,
  normalizeSearchText,
} from './utils/bengali';
import {
  getNextSerial,
  loadOrders,
  loadShopName,
  saveOrders,
  saveShopName,
} from './utils/storage';

export default function App() {
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [shopName, setShopName] = useState<string>(() => loadShopName());
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const desktopNameInputRef = useRef<HTMLInputElement | null>(null);
  const modalNameInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveShopName(shopName);
  }, [shopName]);

  useEffect(() => {
    if (isAddModalOpen || editingOrder) {
      const timer = window.setTimeout(() => {
        modalNameInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(timer);
    }
  }, [isAddModalOpen, editingOrder]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAddModalOpen(false);
        setEditingOrder(null);
        setIsBackupModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const todayKey = getLocalDateKey();
  const todayFullLabel = formatTodayFullBengali();

  const scopedOrders = useMemo(() => {
    if (activeTab === 'today') {
      return orders.filter((o) => o.dateKey === todayKey);
    }
    if (activeTab === 'due') {
      return orders.filter((o) => !o.isPaid);
    }
    return orders;
  }, [orders, activeTab, todayKey]);

  const filteredOrders = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery);

    return scopedOrders.filter((order) => {
      if (activeTab !== 'due') {
        if (statusFilter === 'unpaid' && order.isPaid) return false;
        if (statusFilter === 'paid' && !order.isPaid) return false;
        if (statusFilter === 'undelivered' && order.isDelivered) return false;
        if (statusFilter === 'delivered' && !order.isDelivered) return false;
      }

      if (!normalizedQuery) return true;

      const nameMatch = normalizeSearchText(order.customerName).includes(
        normalizedQuery
      );
      const phoneMatch = normalizeSearchText(order.phone).includes(
        normalizedQuery.replace(/[-\s]/g, '')
      );
      const productMatch = normalizeSearchText(order.product).includes(
        normalizedQuery
      );
      const serialMatch = String(order.serial).includes(normalizedQuery);

      return nameMatch || phoneMatch || productMatch || serialMatch;
    });
  }, [scopedOrders, activeTab, statusFilter, searchQuery]);

  const handleAddOrder = (input: OrderInput) => {
    const now = new Date();
    const newOrder: Order = {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      serial: getNextSerial(orders),
      customerName: input.customerName,
      phone: input.phone,
      product: input.product,
      amount: input.amount,
      isPaid: input.isPaid,
      isDelivered: input.isDelivered,
      note: input.note,
      createdAt: now.toISOString(),
      dateKey: getLocalDateKey(now),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setIsAddModalOpen(false);
    showToast(`${input.customerName}-এর অর্ডার খাতায় যোগ হয়েছে।`);
  };

  const handleUpdateOrder = (input: OrderInput) => {
    if (!editingOrder) return;
    setOrders((prev) =>
      prev.map((order) =>
        order.id === editingOrder.id
          ? {
              ...order,
              customerName: input.customerName,
              phone: input.phone,
              product: input.product,
              amount: input.amount,
              isPaid: input.isPaid,
              isDelivered: input.isDelivered,
              note: input.note,
            }
          : order
      )
    );
    setEditingOrder(null);
    showToast('অর্ডারের তথ্য হালনাগাদ করা হয়েছে।');
  };

  const handleTogglePaid = (id: string) => {
    let nextPaidState = false;
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== id) return order;
        nextPaidState = !order.isPaid;
        return { ...order, isPaid: nextPaidState };
      })
    );
    showToast(
      nextPaidState
        ? 'অর্ডারটি পরিশোধিত হিসেবে চিহ্নিত হয়েছে।'
        : 'অর্ডারটি বাকি হিসেবে চিহ্নিত হয়েছে।'
    );
  };

  const handleToggleDelivered = (id: string) => {
    let nextDeliveredState = false;
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== id) return order;
        nextDeliveredState = !order.isDelivered;
        return { ...order, isDelivered: nextDeliveredState };
      })
    );
    showToast(
      nextDeliveredState
        ? 'ডেলিভারি সম্পন্ন হিসেবে চিহ্নিত হয়েছে।'
        : 'ডেলিভারি বাকি হিসেবে চিহ্নিত হয়েছে।'
    );
  };

  const handleDeleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== id));
    showToast('অর্ডারটি খাতা থেকে মুছে ফেলা হয়েছে।');
  };

  const handleNewOrderClick = () => {
    if (window.innerWidth >= 1280 && desktopNameInputRef.current) {
      desktopNameInputRef.current.focus();
      desktopNameInputRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    } else {
      setIsAddModalOpen(true);
    }
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setStatusFilter('all');
  };

  const handleQuickFilterDue = () => {
    setActiveTab('due');
    setStatusFilter('all');
  };

  const handleQuickFilterUndelivered = () => {
    setActiveTab('all');
    setStatusFilter('undelivered');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenBackup={() => setIsBackupModalOpen(true)}
        onNewOrderClick={handleNewOrderClick}
      />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Workspace Context Row + Mobile Tab Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {shopName}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              <span>{todayFullLabel}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>তথ্য এই ব্রাউজারেই নিরাপদে সংরক্ষিত</span>
            </p>
          </div>

          {/* Mobile / Tablet Navigation Tabs */}
          <div className="flex md:hidden items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'today', label: 'আজকের খাতা' },
                { id: 'all', label: 'সব অর্ডার' },
                { id: 'due', label: 'বাকি তালিকা' },
              ] as { id: NavTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`flex-1 px-3 py-2 min-h-[38px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIsBackupModalOpen(true)}
              className="px-3 py-2 min-h-[38px] rounded-md text-xs font-medium text-slate-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              সংরক্ষণ
            </button>
          </div>
        </div>

        {/* Top Summary KPI Strip */}
        <SummaryStrip
          orders={orders}
          onQuickFilterDue={handleQuickFilterDue}
          onQuickFilterUndelivered={handleQuickFilterUndelivered}
        />

        {/* Primary Two-Column Desktop Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Column (Desktop Quick Entry Ledger Form) */}
          <aside
            aria-label="নতুন অর্ডার যোগ করুন"
            className="hidden xl:block xl:col-span-4 sticky top-24 bg-white border border-slate-200 rounded-xl p-6"
          >
            <div className="pb-4 mb-4 border-b border-slate-200">
              <h2 className="font-display text-lg font-bold text-slate-900">
                নতুন অর্ডার লিখুন
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                বাংলা বা ইংরেজি যেকোনো সংখ্যায় ফোন ও টাকা লিখতে পারবেন।
              </p>
            </div>
            <OrderForm
              onSubmit={handleAddOrder}
              nameInputRef={desktopNameInputRef}
            />
          </aside>

          {/* Right Column (Order Ledger Table & Search) */}
          <div className="xl:col-span-8">
            <OrderList
              orders={filteredOrders}
              scopedOrders={scopedOrders}
              activeTab={activeTab}
              statusFilter={statusFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onStatusFilterChange={setStatusFilter}
              onTogglePaid={handleTogglePaid}
              onToggleDelivered={handleToggleDelivered}
              onEditOrder={(order) => setEditingOrder(order)}
              onDeleteOrder={handleDeleteOrder}
              onResetFilters={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              onOpenNewOrder={handleNewOrderClick}
            />
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>{shopName} — সহজ বাংলা অর্ডার খাতা</p>
          <button
            type="button"
            onClick={() => setIsBackupModalOpen(true)}
            className="text-slate-600 hover:text-emerald-800 font-medium transition-colors cursor-pointer"
          >
            দোকানের নাম পরিবর্তন ও ব্যাকআপ ডাউনলোড
          </button>
        </div>
      </footer>

      {/* Mobile Add Order Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-order-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddModalOpen(false);
          }}
        >
          <div className="w-full sm:max-w-lg bg-white border-t sm:border border-slate-200 rounded-t-2xl sm:rounded-xl overflow-hidden shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <h2
                id="add-order-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                নতুন অর্ডার লিখুন
              </h2>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="বন্ধ করুন"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <OrderForm
                isModal
                nameInputRef={modalNameInputRef}
                onSubmit={handleAddOrder}
                onCancel={() => setIsAddModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Edit Order Modal */}
      {editingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-order-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingOrder(null);
          }}
        >
          <div className="w-full sm:max-w-lg bg-white border-t sm:border border-slate-200 rounded-t-2xl sm:rounded-xl overflow-hidden shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <h2
                id="edit-order-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                অর্ডার সম্পাদনা করুন
              </h2>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                aria-label="বন্ধ করুন"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <OrderForm
                isModal
                initialOrder={editingOrder}
                nameInputRef={modalNameInputRef}
                onSubmit={handleUpdateOrder}
                onCancel={() => setEditingOrder(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Backup & Shop Settings Modal */}
      <BackupModal
        isOpen={isBackupModalOpen}
        shopName={shopName}
        orders={orders}
        onClose={() => setIsBackupModalOpen(false)}
        onUpdateShopName={(name) => setShopName(name)}
        onImportOrders={(imported) => {
          setOrders(imported);
          showToast('ব্যাকআপ থেকে অর্ডার পুনরুদ্ধার হয়েছে।');
        }}
        onClearAllOrders={() => {
          setOrders([]);
          showToast('খাতার সব অর্ডার মুছে ফেলা হয়েছে।');
        }}
      />

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-lg bg-slate-900 text-white text-sm font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
