import React from 'react';
import {
  DEFAULT_RECEIPT_DESIGN,
  type AppSettings,
  type PaperSize,
  type ReceiptDesignSettings,
  type SaleRecord,
} from '../types';
import { STRINGS } from '../i18n/translations';
import { formatDateTime, formatLbp, formatRate, formatUsd } from '../utils/currency';
import { formatWeight } from '../utils/barcode';

interface ReceiptDocumentProps {
  sale: SaleRecord;
  settings: AppSettings;
  paper: PaperSize;
  designOverride?: ReceiptDesignSettings;
  id?: string;
}

const PAPER_WIDTH_CLASS: Record<PaperSize, string> = {
  '58mm': 'paper-58 max-w-[235px]',
  '80mm': 'paper-80 max-w-[320px]',
  A5: 'paper-a5 max-w-[520px]',
  A4: 'paper-a4 max-w-[680px]',
};

const FONT_SCALE_CLASS = {
  small: 'text-[10px]',
  normal: 'text-xs',
  large: 'text-[13px]',
} as const;

export const ReceiptDocument: React.FC<ReceiptDocumentProps> = ({
  sale,
  settings,
  paper,
  designOverride,
  id,
}) => {
  const lang = settings.language || 'ar';
  const t = STRINGS[lang];
  const isRtl = lang === 'ar';
  const design: ReceiptDesignSettings = {
    ...DEFAULT_RECEIPT_DESIGN,
    ...(settings.receiptDesign || {}),
    ...(designOverride || {}),
  };

  const accent = design.accentColor || '#0F172A';
  const isModern = design.template === 'modern';
  const isBoxed = design.template === 'boxed';
  const isCompact = design.template === 'compact';

  const padClass = isCompact ? 'p-3' : paper === 'A4' ? 'p-7' : 'p-5';
  const sectionGap = isCompact ? 'pb-1.5 mb-1.5' : 'pb-2.5 mb-2.5';
  const rowPad = isCompact ? 'py-1' : 'py-1.5';
  const dividerClass = isBoxed
    ? 'border-b border-slate-800'
    : isModern
    ? 'border-b border-slate-200'
    : 'border-b border-dashed border-slate-400';

  return (
    <div
      id={id}
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`w-full rounded-md bg-white text-black shadow-sm overflow-hidden ${
        isBoxed ? 'border-2 border-slate-900' : 'border border-slate-200'
      } ${PAPER_WIDTH_CLASS[paper]} ${FONT_SCALE_CLASS[design.fontScale]}`}
    >
      {isModern && (
        <div
          className="h-2 w-full"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />
      )}

      <div className={padClass}>
        {/* Store Header */}
        <div className={`text-center ${dividerClass} ${sectionGap}`}>
          {design.showLogo && design.logoImage && (
            <img
              src={design.logoImage}
              alt={settings.storeName || t.brand}
              className="mx-auto mb-2 max-h-14 w-auto object-contain"
            />
          )}
          <h3
            className={`font-display font-extrabold leading-tight ${
              isCompact ? 'text-sm' : 'text-base'
            }`}
            style={{ color: isModern || isBoxed ? accent : '#000000' }}
          >
            {settings.storeName || t.brand}
          </h3>
          {design.headerNote && (
            <p className="text-[10px] font-medium text-slate-600 mt-0.5">
              {design.headerNote}
            </p>
          )}
          {design.showAddress && settings.storeAddress && (
            <p className="text-[10px] text-slate-700 mt-0.5">{settings.storeAddress}</p>
          )}
          {design.showPhone && settings.storePhone && (
            <p className="text-[10px] text-slate-700 font-mono tabular-nums mt-0.5" dir="ltr">
              {settings.storePhone}
            </p>
          )}
        </div>

        {/* Invoice Meta */}
        <div className={`flex flex-wrap justify-between gap-1 text-[10px] ${dividerClass} ${sectionGap}`}>
          <span>
            {t.invoiceNo}{' '}
            <strong className="font-mono tabular-nums">{sale.invoiceNumber}</strong>
          </span>
          <span className="tabular-nums">{formatDateTime(sale.createdAt, lang)}</span>
          {design.showExchangeRate && (
            <span className="w-full text-slate-700 tabular-nums" dir="ltr">
              {t.exchangeRateLabel}: 1$ = {formatRate(sale.exchangeRate)} LBP
            </span>
          )}
          {design.showPaymentMethod && sale.paymentMethod && (
            <span className="w-full font-semibold text-black">
              {t.paymentMethodReceipt}:{' '}
              {sale.paymentMethod === 'WHISH'
                ? 'Whish'
                : sale.paymentMethod === 'DEBT'
                ? t.debtRecordedLabel
                : sale.paymentMethod === 'USD'
                ? t.payUsd
                : t.payLbp}
              {sale.customerName ? ` — ${sale.customerName}` : ''}
            </span>
          )}
        </div>

        {/* Items Table */}
        <table
          className={`w-full border-collapse text-start ${isCompact ? 'mb-2' : 'mb-3'} ${
            isBoxed ? 'border border-slate-800' : ''
          }`}
        >
          <thead>
            <tr
              className={`text-[10px] ${
                isBoxed
                  ? 'border-b border-slate-800 text-white'
                  : isModern
                  ? 'border-b-2 text-slate-900'
                  : 'border-b border-black'
              }`}
              style={
                isBoxed
                  ? { backgroundColor: accent }
                  : isModern
                  ? { borderColor: accent }
                  : undefined
              }
            >
              <th className={`py-1 font-semibold text-start ${isBoxed ? 'px-1.5' : ''}`}>
                {t.itemCol}
              </th>
              <th className={`py-1 font-semibold text-center ${isBoxed ? 'px-1 border-x border-white/30' : ''}`}>
                {t.qtyCol}
              </th>
              <th className={`py-1 font-semibold text-end ${isBoxed ? 'px-1.5' : ''}`}>
                {t.totalColUsd}
              </th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((item, idx) => {
              const isWeight = item.isWeightItem || item.unitType === 'weight';
              return (
                <tr
                  key={`${item.productId}_${idx}`}
                  className={`align-top ${
                    isBoxed
                      ? 'border-b border-slate-300'
                      : isModern
                      ? 'border-b border-slate-100'
                      : 'border-b border-dotted border-slate-300'
                  }`}
                >
                  <td className={`${rowPad} ${isBoxed ? 'px-1.5' : 'pe-1'}`}>
                    <div className="font-semibold leading-snug">{item.name}</div>
                    {design.showItemDetails && (item.flavor || item.size) && (
                      <div className="text-[10px] text-slate-600">
                        {[item.flavor, item.size].filter(Boolean).join(' · ')}
                      </div>
                    )}
                    {design.showItemDetails && (
                      <div className="text-[10px] text-slate-600 font-mono tabular-nums">
                        {isWeight
                          ? `${formatLbp(item.unitPriceLbp, 1, lang)}${t.perKgShort} × ${formatWeight(item.quantity, lang)} = ${formatLbp(item.lineTotalLbp, 1, lang)}`
                          : formatLbp(item.lineTotalLbp, 1, lang)}
                      </div>
                    )}
                  </td>
                  <td
                    className={`${rowPad} text-center font-mono tabular-nums whitespace-nowrap ${
                      isBoxed ? 'px-1 border-x border-slate-200' : ''
                    }`}
                  >
                    {isWeight ? formatWeight(item.quantity, lang) : item.quantity}
                  </td>
                  <td
                    className={`${rowPad} text-end font-mono font-semibold tabular-nums ${
                      isBoxed ? 'px-1.5' : ''
                    }`}
                    dir="ltr"
                  >
                    {formatUsd(item.lineTotalUsd)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Totals Breakdown */}
        <div
          className={`${isCompact ? 'pt-1.5 space-y-1' : 'pt-2.5 space-y-1.5'} ${
            isModern ? 'border-t-2' : 'border-t border-black'
          }`}
          style={isModern ? { borderColor: accent } : undefined}
        >
          <div
            className="flex justify-between items-baseline font-extrabold"
            style={{ color: isModern || isBoxed ? accent : '#000000' }}
          >
            <span>{t.totalUsdLabel}</span>
            <span className="font-mono text-sm tabular-nums" dir="ltr">
              {formatUsd(sale.totalUsd)}
            </span>
          </div>

          {design.showBothCurrencies && (
            <div className="flex justify-between items-baseline font-bold">
              <span>{t.totalLbpLabel}</span>
              <span className="font-mono tabular-nums">
                {formatLbp(sale.totalLbp, settings.lbpRounding, lang)}
              </span>
            </div>
          )}

          {design.showChange && (
            <div className={`border-t border-dashed border-slate-300 ${isCompact ? 'pt-1.5 mt-1.5' : 'pt-2 mt-2'} space-y-1 text-[10px]`}>
              <div className="flex justify-between">
                <span>{t.itemsCountLabel}</span>
                <span className="font-mono tabular-nums">{sale.itemCount}</span>
              </div>
              {sale.paidUsd > 0 && (
                <div className="flex justify-between">
                  <span>{t.paidUsd}</span>
                  <span className="font-mono tabular-nums" dir="ltr">
                    {formatUsd(sale.paidUsd)}
                  </span>
                </div>
              )}
              {sale.paidLbp > 0 && (
                <div className="flex justify-between">
                  <span>{t.paidLbp}</span>
                  <span className="font-mono tabular-nums">
                    {formatLbp(sale.paidLbp, 1, lang)}
                  </span>
                </div>
              )}
              {sale.paymentMethod === 'DEBT' ? (
                <div className="flex justify-between font-semibold pt-0.5">
                  <span>{t.customerReceipt}</span>
                  <span>{sale.customerName || '—'}</span>
                </div>
              ) : (
                <div className="flex justify-between font-semibold pt-0.5">
                  <span>
                    {t.changeRowLabel} ({sale.changeCurrency === 'USD' ? t.usdWord : t.lbpWord})
                  </span>
                  <span
                    className="font-mono tabular-nums"
                    dir={sale.changeCurrency === 'USD' || !isRtl ? 'ltr' : 'rtl'}
                  >
                    {sale.changeCurrency === 'USD'
                      ? formatUsd(sale.changeUsd)
                      : formatLbp(sale.changeLbp, settings.lbpRounding, lang)}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {design.showFooter && settings.receiptFooter && (
          <p
            className={`text-center text-[10px] text-slate-600 border-t ${
              isBoxed ? 'border-slate-400' : 'border-dashed border-slate-400'
            } ${isCompact ? 'mt-2.5 pt-1.5' : 'mt-4 pt-2.5'} leading-relaxed`}
          >
            {settings.receiptFooter}
          </p>
        )}
      </div>
    </div>
  );
};
