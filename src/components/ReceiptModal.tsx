import React, { useEffect, useState } from 'react';
import { Printer, X } from 'lucide-react';
import type { AppSettings, PaperSize, SaleRecord } from '../types';
import { STRINGS } from '../i18n/translations';
import { ReceiptDocument } from './ReceiptDocument';

interface ReceiptModalProps {
  sale: SaleRecord | null;
  settings: AppSettings;
  onClose: () => void;
  onPaperSizeChange: (size: PaperSize) => void;
  autoPrint?: boolean;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  sale,
  settings,
  onClose,
  onPaperSizeChange,
  autoPrint = false,
}) => {
  const lang = settings.language || 'ar';
  const t = STRINGS[lang];
  const [paper, setPaper] = useState<PaperSize>(settings.paperSize);

  useEffect(() => {
    setPaper(settings.paperSize);
  }, [settings.paperSize]);

  useEffect(() => {
    if (sale) {
      document.getElementById('dynamic-label-page-style')?.remove();
    }
    if (sale && autoPrint) {
      const timer = window.setTimeout(() => {
        window.print();
      }, 280);
      return () => window.clearTimeout(timer);
    }
  }, [sale, autoPrint]);

  useEffect(() => {
    if (!sale) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sale, onClose]);

  if (!sale) return null;

  const handlePaper = (size: PaperSize) => {
    setPaper(size);
    onPaperSizeChange(size);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121A24] shadow-2xl">
        {/* Modal Header (not printed) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {t.receiptTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {sale.invoiceNumber}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
              {(['80mm', '58mm', 'A5', 'A4'] as PaperSize[]).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handlePaper(size)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    paper === size
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                document.getElementById('dynamic-label-page-style')?.remove();
                window.print();
              }}
              className="flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="h-4 w-4" />
              <span>{t.print}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label={t.close}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Preview */}
        <div className="flex-1 overflow-y-auto bg-slate-100 dark:bg-[#0B1117] p-6 flex justify-center">
          <ReceiptDocument
            id="thermal-print-area"
            sale={sale}
            settings={settings}
            paper={paper}
          />
        </div>
      </div>
    </div>
  );
};
