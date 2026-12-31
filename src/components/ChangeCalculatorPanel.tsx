import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calculator,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import type { Currency, Language } from '../types';
import { formatLbp, formatRate, formatUsd, roundLbp, toLbp, toUsd } from '../utils/currency';

interface ChangeCalculatorPanelProps {
  language: Language;
  exchangeRate: number;
  lbpRounding: number;
  cartTotalUsd: number;
  cartTotalLbp: number;
  hasCartItems: boolean;
  onApplyPaidToInvoice: (paidUsd: number, paidLbp: number) => void;
}

const USD_BILLS = [1, 5, 10, 20, 50, 100];

export const ChangeCalculatorPanel: React.FC<ChangeCalculatorPanelProps> = ({
  language,
  exchangeRate,
  lbpRounding,
  cartTotalUsd,
  cartTotalLbp,
  hasCartItems,
  onApplyPaidToInvoice,
}) => {
  const isAr = language === 'ar';
  const [expanded, setExpanded] = useState(true);
  const [manualBillActive, setManualBillActive] = useState(false);
  const [manualBillStr, setManualBillStr] = useState('');
  const [manualBillCurrency, setManualBillCurrency] = useState<Currency>('USD');
  const [givenUsdStr, setGivenUsdStr] = useState('');
  const [givenLbpStr, setGivenLbpStr] = useState('');

  const useCart = hasCartItems && !manualBillActive;

  const billAmounts = useMemo(() => {
    if (useCart) {
      return {
        usd: cartTotalUsd,
        lbp: cartTotalLbp,
      };
    }
    const raw = Math.max(0, Number(manualBillStr.replace(/,/g, '')) || 0);
    if (manualBillCurrency === 'USD') {
      return {
        usd: raw,
        lbp: roundLbp(toLbp(raw, 'USD', exchangeRate), lbpRounding),
      };
    }
    return {
      usd: toUsd(raw, 'LBP', exchangeRate),
      lbp: raw,
    };
  }, [useCart, cartTotalUsd, cartTotalLbp, manualBillStr, manualBillCurrency, exchangeRate, lbpRounding]);

  const givenUsd = Math.max(0, Number(givenUsdStr.replace(/,/g, '')) || 0);
  const givenLbp = Math.max(0, Number(givenLbpStr.replace(/,/g, '')) || 0);
  const totalGivenUsd = givenUsd + toUsd(givenLbp, 'LBP', exchangeRate);
  const hasGiven = givenUsd > 0 || givenLbp > 0;

  const diffUsd = totalGivenUsd - billAmounts.usd;
  const isExact = hasGiven && billAmounts.usd > 0 && Math.abs(diffUsd) < 0.005;
  const isShort = hasGiven && diffUsd <= -0.005;
  const hasChange = hasGiven && diffUsd >= 0.005;

  const exactChangeLbp = hasChange ? Math.round(toLbp(diffUsd, 'USD', exchangeRate)) : 0;
  const roundedChangeLbp = hasChange
    ? roundLbp(exactChangeLbp, lbpRounding)
    : 0;
  const showExactDiff =
    hasChange && lbpRounding > 1 && Math.abs(roundedChangeLbp - exactChangeLbp) >= 50;

  const wholeUsdBack = hasChange ? Math.floor(diffUsd + 1e-6) : 0;
  const leftoverUsdForLbp = hasChange ? Math.max(0, diffUsd - wholeUsdBack) : 0;
  const leftoverLbp = hasChange
    ? roundLbp(toLbp(leftoverUsdForLbp, 'USD', exchangeRate), lbpRounding)
    : 0;

  const shortfallUsd = isShort ? Math.abs(diffUsd) : 0;
  const shortfallLbp = isShort
    ? roundLbp(toLbp(shortfallUsd, 'USD', exchangeRate), lbpRounding)
    : 0;

  const handleClear = () => {
    setGivenUsdStr('');
    setGivenLbpStr('');
    if (!hasCartItems) {
      setManualBillStr('');
    }
  };

  return (
    <div className="shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121A24]">
      {/* Slim Header / Toggle Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 min-w-0 text-start cursor-pointer"
        >
          <Calculator className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" />
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
            {isAr ? 'حاسبة الباقي (دولار ← ليرة)' : 'Change Calculator (USD → LBP)'}
          </span>
          <span
            className="hidden sm:inline font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap"
            dir="ltr"
          >
            · 1$ = {formatRate(exchangeRate)} LBP
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {!expanded && hasChange && (
            <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
              {isAr ? 'الباقي:' : 'Change:'} {formatLbp(roundedChangeLbp, lbpRounding, language)}
            </span>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            aria-label={expanded ? (isAr ? 'تصغير الحاسبة' : 'Collapse calculator') : (isAr ? 'فتح الحاسبة' : 'Expand calculator')}
          >
            <span>{expanded ? (isAr ? 'إخفاء' : 'Hide') : (isAr ? 'فتح' : 'Show')}</span>
            {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 py-3 bg-slate-50/70 dark:bg-[#0E151D] grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-stretch">
          {/* Inputs Column */}
          <div className="xl:col-span-7 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Bill Due Input (Auto-synced with active cart or manual override) */}
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {isAr ? 'المطلوب' : 'Bill Due'}
                  </label>
                  <div className="flex items-center gap-1.5">
                    {hasCartItems && manualBillActive && (
                      <button
                        type="button"
                        onClick={() => setManualBillActive(false)}
                        className="text-[10px] font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer whitespace-nowrap"
                      >
                        {isAr ? 'من الفاتورة' : 'Use Cart'}
                      </button>
                    )}
                    {!useCart && (
                      <button
                        type="button"
                        onClick={() => {
                          setManualBillCurrency((c) => (c === 'USD' ? 'LBP' : 'USD'));
                          setManualBillStr('');
                        }}
                        className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-700 cursor-pointer"
                        title={isAr ? 'تبديل عملة المبلغ المطلوب' : 'Toggle bill currency'}
                      >
                        <ArrowLeftRight className="h-2.5 w-2.5" />
                        <span>{manualBillCurrency === 'USD' ? '$' : 'LBP'}</span>
                      </button>
                    )}
                  </div>
                </div>
                {useCart ? (
                  <button
                    type="button"
                    onClick={() => {
                      setManualBillActive(true);
                      setManualBillCurrency('USD');
                      setManualBillStr(cartTotalUsd > 0 ? cartTotalUsd.toFixed(2) : '');
                    }}
                    className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 flex items-center justify-between gap-1 hover:border-teal-600/60 transition-colors cursor-pointer"
                    title={isAr ? 'اضغط لإدخال مبلغ آخر يدوياً' : 'Click to enter a custom amount'}
                  >
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums" dir="ltr">
                      {formatUsd(billAmounts.usd)}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {isAr ? 'الفاتورة' : 'Cart'}
                    </span>
                  </button>
                ) : (
                  <input
                    type="number"
                    min="0"
                    step={manualBillCurrency === 'USD' ? '0.25' : '1000'}
                    value={manualBillStr}
                    onChange={(e) => setManualBillStr(e.target.value)}
                    placeholder={manualBillCurrency === 'USD' ? '0.00 $' : '0 LBP'}
                    className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 font-mono text-sm font-bold text-slate-900 dark:text-slate-100 outline-none focus:border-teal-600 dark:focus:border-teal-400 tabular-nums"
                    dir="ltr"
                  />
                )}
              </div>

              {/* Received USD Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-teal-800 dark:text-teal-300 whitespace-nowrap">
                    {isAr ? 'أعطاني بالدولار ($)' : 'Given (USD)'}
                  </label>
                  {billAmounts.usd > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setGivenUsdStr(billAmounts.usd.toFixed(2));
                        setGivenLbpStr('');
                      }}
                      className="text-[10px] font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {isAr ? 'المضبوط' : 'Exact'}
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={givenUsdStr}
                  onChange={(e) => setGivenUsdStr(e.target.value)}
                  placeholder="0 $"
                  className="w-full h-10 rounded-lg border border-teal-600/50 dark:border-teal-500/50 bg-white dark:bg-slate-900 px-3 font-mono text-sm font-extrabold text-slate-900 dark:text-slate-100 outline-none focus:border-teal-700 dark:focus:border-teal-400 tabular-nums"
                  dir="ltr"
                />
              </div>

              {/* Optional Extra LBP Received */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {isAr ? '+ ليرة إضافية (اختياري)' : '+ Extra LBP (opt.)'}
                  </label>
                </div>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={givenLbpStr}
                  onChange={(e) => setGivenLbpStr(e.target.value)}
                  placeholder="0"
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 outline-none focus:border-teal-600 dark:focus:border-teal-400 tabular-nums"
                  dir="ltr"
                />
              </div>
            </div>

            {/* Quick USD Banknote Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {USD_BILLS.map((bill) => {
                const isSelected = Number(givenUsdStr) === bill && !givenLbpStr;
                return (
                  <button
                    key={bill}
                    type="button"
                    onClick={() => {
                      setGivenUsdStr(String(bill));
                    }}
                    className={`h-9 px-3 rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      isSelected
                        ? 'bg-teal-700 text-white dark:bg-teal-600'
                        : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-teal-600 hover:text-teal-700 dark:hover:text-teal-300'
                    }`}
                    dir="ltr"
                  >
                    ${bill}
                  </button>
                );
              })}

              {(hasGiven || (!useCart && manualBillStr)) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-800 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer whitespace-nowrap ms-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isAr ? 'مسح' : 'Clear'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Live LBP Change Readout Column */}
          <div className="xl:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#121A24] px-4 py-3 min-h-[96px]">
            {hasChange ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      {isAr ? 'الباقي الذي يجب إرجاعه بالليرة' : 'Change to return in LBP'}
                    </div>
                    <div className="mt-0.5 font-mono text-2xl sm:text-[26px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums leading-tight">
                      {formatLbp(roundedChangeLbp, lbpRounding, language)}
                    </div>
                    {showExactDiff && (
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {isAr ? 'بدقة:' : 'Exact:'} {formatLbp(exactChangeLbp, 1, language)}
                      </div>
                    )}
                  </div>

                  <div className="text-end shrink-0">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {isAr ? 'يعادل بالدولار' : 'In USD'}
                    </div>
                    <div
                      className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums"
                      dir="ltr"
                    >
                      {formatUsd(diffUsd)}
                    </div>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                  {wholeUsdBack >= 1 ? (
                    <span className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                      {isAr ? 'أو أعطه:' : 'Or return:'}{' '}
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100" dir="ltr">
                        ${wholeUsdBack}
                      </span>
                      {leftoverLbp > 0
                        ? ` + ${formatLbp(leftoverLbp, lbpRounding, language)}`
                        : ''}
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isAr ? 'أقل من دولار واحد' : 'Under $1'}
                    </span>
                  )}

                  {useCart && (
                    <button
                      type="button"
                      onClick={() => onApplyPaidToInvoice(givenUsd, givenLbp)}
                      className="text-[11px] font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {isAr ? 'نسخ إلى الفاتورة' : 'Apply to Invoice'}
                    </button>
                  )}
                </div>
              </>
            ) : isExact ? (
              <div className="my-auto space-y-1">
                <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {isAr ? 'المبلغ مضبوط تماماً — لا يوجد باقي' : 'Exact amount — no change due'}
                </div>
                {useCart && (
                  <button
                    type="button"
                    onClick={() => onApplyPaidToInvoice(givenUsd, givenLbp)}
                    className="text-[11px] font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                  >
                    {isAr ? 'نسخ إلى الفاتورة' : 'Apply to Invoice'}
                  </button>
                )}
              </div>
            ) : isShort ? (
              <div className="my-auto">
                <div className="text-[11px] font-bold text-red-600 dark:text-red-400">
                  {isAr ? 'المبلغ غير كافٍ — المتبقي على الزبون' : 'Short payment — remaining due'}
                </div>
                <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                  <span className="font-mono text-xl font-extrabold text-red-600 dark:text-red-400 tabular-nums" dir="ltr">
                    {formatUsd(shortfallUsd)}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">·</span>
                  <span className="font-mono text-sm font-bold text-red-600 dark:text-red-400 tabular-nums">
                    {formatLbp(shortfallLbp, lbpRounding, language)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="my-auto space-y-1">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isAr
                    ? 'اختر أو اكتب مبلغ الدولار لمعرفة الباقي بالليرة فوراً'
                    : 'Enter or tap a USD bill to see LBP change instantly'}
                </div>
                {billAmounts.usd > 0 && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {isAr ? 'المطلوب حالياً:' : 'Current bill:'}{' '}
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200" dir="ltr">
                      {formatUsd(billAmounts.usd)}
                    </span>
                    <span className="mx-1" aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {formatLbp(billAmounts.lbp, lbpRounding, language)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
