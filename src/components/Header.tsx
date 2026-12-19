import { Plus } from 'lucide-react';
import { NavTab } from '../types/order';

interface HeaderProps {
  shopName: string;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenBackup: () => void;
  onNewOrderClick: () => void;
}

export function Header({
  shopName,
  activeTab,
  onSelectTab,
  onOpenBackup,
  onNewOrderClick,
}: HeaderProps) {
  const navItems: { id: NavTab; label: string }[] = [
    { id: 'today', label: 'আজকের খাতা' },
    { id: 'all', label: 'সব অর্ডার' },
    { id: 'due', label: 'বাকি তালিকা' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-6 sm:gap-8">
        <div className="shrink-0">
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight leading-tight text-slate-900 whitespace-nowrap">
            <button
              type="button"
              onClick={() => onSelectTab('today')}
              className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 rounded-sm cursor-pointer"
            >
              {shopName}
            </button>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5 whitespace-nowrap">
            আজকের হিসাব এক নজরে
          </p>
        </div>

        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 ${
                  isActive
                    ? 'border-emerald-700 text-slate-900 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenBackup}
            className="py-1.5 border-b-2 border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
          >
            খাতা সংরক্ষণ
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onNewOrderClick}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>নতুন অর্ডার</span>
          </button>
        </div>
      </div>
    </header>
  );
}
