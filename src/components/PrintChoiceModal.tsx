import React, { useEffect } from 'react';
import { CheckCircle2, Eye, Printer, X } from 'lucide-react';
import type { AppSettings, SaleRecord } from '../types';
import { formatLbp, formatUsd } from '../utils/currency';

interface PrintChoiceModalProps {
  sale: SaleRecord | null;
  settings: AppSettings;
  onPrint: (sale: SaleRecord) => void;
  onPreview: (sale: SaleRecord) => void;
  onSkip: () => void;
}

export const PrintChoiceModal: React.FC<PrintChoiceModalProps> = ({
  sale,
  settings,
  onPrint,
  onPreview,
  onSkip,
}) => {
  const lang = settings.language || 'ar';
  const isAr = lang === 'ar';

  useEffect(() => {
    if (!sale) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onSkip();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onPrint(sale);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sale, onPrint, onSkip]);

  if (!sale) return null;

  const hasChange =
    sale.paymentMethod !== 'DEBT' &&
    sale.paymentMethod !== 'WHISH' &&
    (sale.changeLbp > 0 || sale.changeUsd > 0.005);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121A24] shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {isAr ? 'هل تريد طباعة الفاتورة؟' : 'Print Receipt?'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {isAr ? 'تم تسجيل الدفع' : 'Payment recorded'} · {sale.invoiceNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSkip}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            aria-label={isAr ? 'إغلاق بدون طباعة' : 'Close without printing'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 pb-4 space-y-3">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3 tabular-nums">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isAr ? 'الإجمالي' : 'Total'}
              </div>
              <div
                className="font-mono text-lg font-extrabold text-slate-900 dark:text-slate-100"
                dir="ltr"
              >
                {formatUsd(sale.totalUsd)}
              </div>
            </div>
            <div className="text-end">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isAr ? 'بالليرة اللبنانية' : 'In LBP'}
              </div>
              <div className="font-mono text-base font-bold text-teal-800 dark:text-teal-400">
                {formatLbp(sale.totalLbp, settings.lbpRounding, lang)}
              </div>
            </div>
          </div>

          {hasChange && (
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 px-4 py-2.5 flex items-center justify-between gap-2 tabular-nums">
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                {isAr ? 'الباقي بالليرة' : 'Change (LBP)'}
              </span>
              <span className="font-mono text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                {formatLbp(sale.changeLbp, settings.lbpRounding, lang)}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onPrint(sale)}
              className="h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-sm font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="h-4 w-4 shrink-0" />
              <span>{isAr ? 'طباعة الفاتورة' : 'Print Receipt'}</span>
            </button>

            <button
              type="button"
              onClick={onSkip}
              className="h-12 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-bold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{isAr ? 'بدون طباعة' : 'No Print'}</span>
            </button>
          </div>

          <div className="text-center pt-0.5">
            <button
              type="button"
              onClick={() => onPreview(sale)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{isAr ? 'معاينة الفاتورة وتغيير مقاس الورق' : 'Preview & change paper size'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
