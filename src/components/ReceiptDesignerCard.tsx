import React, { useMemo, useRef, useState } from 'react';
import { FileText, ImagePlus, Trash2 } from 'lucide-react';
import {
  DEFAULT_RECEIPT_DESIGN,
  type AppSettings,
  type PaperSize,
  type ReceiptDesignSettings,
  type ReceiptFontScale,
  type ReceiptTemplateStyle,
  type SaleRecord,
} from '../types';
import { optimizeReceiptLogo } from '../utils/receiptLogo';
import { ReceiptDocument } from './ReceiptDocument';

interface ReceiptDesignerCardProps {
  settings: AppSettings;
  onSaveSettings: (next: AppSettings) => void;
}

const ACCENT_PRESETS = [
  { hex: '#0F172A', ar: 'أسود كلاسيكي', en: 'Classic Black' },
  { hex: '#0F766E', ar: 'أخضر تيل', en: 'Teal' },
  { hex: '#1D4ED8', ar: 'أزرق', en: 'Blue' },
  { hex: '#B91C1C', ar: 'أحمر', en: 'Crimson' },
  { hex: '#4338CA', ar: 'نيلي', en: 'Indigo' },
];

export const ReceiptDesignerCard: React.FC<ReceiptDesignerCardProps> = ({
  settings,
  onSaveSettings,
}) => {
  const lang = settings.language || 'ar';
  const isAr = lang === 'ar';
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [design, setDesign] = useState<ReceiptDesignSettings>({
    ...DEFAULT_RECEIPT_DESIGN,
    ...(settings.receiptDesign || {}),
  });
  const [paperSize, setPaperSize] = useState<PaperSize>(settings.paperSize);
  const [savedFlag, setSavedFlag] = useState(false);
  const [logoError, setLogoError] = useState('');

  const sampleSale: SaleRecord = useMemo(() => {
    const rate = settings.exchangeRate || 89500;
    const item1Usd = 1.5;
    const item2Usd = 2.0;
    const totalUsd = item1Usd + item2Usd;
    const totalLbp = Math.round(totalUsd * rate);
    return {
      id: 'sample_preview',
      invoiceNumber: 'INV-1042',
      items: [
        {
          productId: 'p1',
          barcode: '5281000000012',
          name: isAr ? 'حليب كامل الدسم' : 'Whole Milk',
          flavor: isAr ? 'طبيعي' : 'Fresh',
          size: isAr ? '1 لتر' : '1L',
          quantity: 1,
          unitPriceUsd: item1Usd,
          unitPriceLbp: Math.round(item1Usd * rate),
          lineTotalUsd: item1Usd,
          lineTotalLbp: Math.round(item1Usd * rate),
          lineProfitUsd: 0.3,
        },
        {
          productId: 'p2',
          barcode: '5281000000029',
          name: isAr ? 'قهوة عربية' : 'Arabic Coffee',
          flavor: isAr ? 'محمّص وسط' : 'Medium Roast',
          size: isAr ? '250غ' : '250g',
          quantity: 1,
          unitPriceUsd: item2Usd,
          unitPriceLbp: Math.round(item2Usd * rate),
          lineTotalUsd: item2Usd,
          lineTotalLbp: Math.round(item2Usd * rate),
          lineProfitUsd: 0.5,
        },
      ],
      itemCount: 2,
      totalUsd,
      totalLbp,
      profitUsd: 0.8,
      exchangeRate: rate,
      paidUsd: 5,
      paidLbp: 0,
      totalPaidUsd: 5,
      changeCurrency: 'LBP',
      changeUsd: 5 - totalUsd,
      changeLbp: Math.round((5 - totalUsd) * rate),
      paymentMethod: 'USD',
      createdAt: Date.now(),
    };
  }, [settings.exchangeRate, isAr]);

  const handleLogoFile = async (file: File) => {
    setLogoError('');
    try {
      const optimized = await optimizeReceiptLogo(file);
      setDesign((prev) => ({ ...prev, logoImage: optimized, showLogo: true }));
    } catch {
      setLogoError(
        isAr
          ? 'تعذّر قراءة صورة الشعار. اختر صورة PNG أو JPG أصغر.'
          : 'Could not load logo image. Please choose a smaller PNG or JPG.'
      );
    }
  };

  const handleSaveDesign = () => {
    onSaveSettings({
      ...settings,
      paperSize,
      receiptDesign: design,
    });
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 2200);
  };

  const templates: Array<{ id: ReceiptTemplateStyle; label: string }> = [
    { id: 'classic', label: isAr ? 'كلاسيكي' : 'Classic' },
    { id: 'modern', label: isAr ? 'عصري' : 'Modern' },
    { id: 'boxed', label: isAr ? 'مؤطّر رسمي' : 'Boxed' },
    { id: 'compact', label: isAr ? 'مختصر (موفّر)' : 'Compact' },
  ];

  const toggles: Array<{ key: keyof ReceiptDesignSettings; label: string }> = [
    { key: 'showAddress', label: isAr ? 'العنوان' : 'Address' },
    { key: 'showPhone', label: isAr ? 'رقم الهاتف' : 'Phone number' },
    { key: 'showExchangeRate', label: isAr ? 'سعر الصرف' : 'Exchange rate' },
    { key: 'showPaymentMethod', label: isAr ? 'طريقة الدفع' : 'Payment method' },
    { key: 'showItemDetails', label: isAr ? 'تفاصيل المادة' : 'Item details' },
    { key: 'showBothCurrencies', label: isAr ? 'المجموع بالليرة والدولار' : 'Dual USD & LBP totals' },
    { key: 'showChange', label: isAr ? 'المدفوع والباقي' : 'Paid & change' },
    { key: 'showFooter', label: isAr ? 'رسالة التذييل' : 'Footer note' },
  ];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121A24] p-5 space-y-5">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-teal-700 dark:text-teal-400" />
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            {isAr ? 'تصميم الفاتورة' : 'Invoice & Receipt Designer'}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {savedFlag && (
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {isAr ? 'تم حفظ التصميم' : 'Design saved'}
            </span>
          )}
          <button
            type="button"
            onClick={handleSaveDesign}
            className="rounded-lg bg-teal-700 hover:bg-teal-800 px-4 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {isAr ? 'حفظ التصميم' : 'Save Design'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-4">
          {/* Template Selector */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isAr ? 'قالب الفاتورة' : 'Template Style'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {templates.map((tpl) => {
                const active = design.template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setDesign((p) => ({ ...p, template: tpl.id }))}
                    className={`h-10 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-teal-600/60'
                    }`}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Paper Size & Font Scale */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'مقاس الورق الافتراضي' : 'Default Paper Size'}
              </label>
              <select
                value={paperSize}
                onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-900 dark:text-slate-100 outline-none focus:border-teal-600"
              >
                <option value="80mm">Thermal 80mm</option>
                <option value="58mm">Thermal 58mm</option>
                <option value="A5">A5</option>
                <option value="A4">A4</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {isAr ? 'حجم الخط' : 'Font Size'}
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                {(
                  [
                    { id: 'small', label: isAr ? 'صغير' : 'Small' },
                    { id: 'normal', label: isAr ? 'متوسط' : 'Normal' },
                    { id: 'large', label: isAr ? 'كبير' : 'Large' },
                  ] as Array<{ id: ReceiptFontScale; label: string }>
                ).map((fs) => (
                  <button
                    key={fs.id}
                    type="button"
                    onClick={() => setDesign((p) => ({ ...p, fontScale: fs.id }))}
                    className={`h-8 rounded-md text-xs font-semibold cursor-pointer ${
                      design.fontScale === fs.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {fs.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Accent Color */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isAr ? 'لون العنوان والتنسيق' : 'Accent Color'}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((c) => {
                const selected = design.accentColor.toLowerCase() === c.hex.toLowerCase();
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setDesign((p) => ({ ...p, accentColor: c.hex }))}
                    className={`h-9 px-2.5 rounded-lg border inline-flex items-center gap-2 text-xs font-medium cursor-pointer ${
                      selected
                        ? 'border-slate-900 dark:border-slate-100 bg-slate-100 dark:bg-slate-800 font-bold'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-sm border border-black/15 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-slate-800 dark:text-slate-200">
                      {isAr ? c.ar : c.en}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Greeting / Header Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {isAr ? 'عبارة أسفل اسم المحل (اختياري)' : 'Subtitle / Greeting (optional)'}
            </label>
            <input
              type="text"
              value={design.headerNote || ''}
              onChange={(e) => setDesign((p) => ({ ...p, headerNote: e.target.value }))}
              placeholder={isAr ? 'مثال: أهلاً وسهلاً بكم — أسعار الجملة والمفرق' : 'e.g. Welcome to our store'}
              maxLength={200}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-teal-600"
            />
          </div>

          {/* Store Logo Upload */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={design.showLogo}
                  onChange={(e) => setDesign((p) => ({ ...p, showLogo: e.target.checked }))}
                  className="h-4 w-4 rounded accent-teal-700"
                />
                <span>{isAr ? 'إظهار شعار المحل أعلى الفاتورة' : 'Show store logo on receipt'}</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{design.logoImage ? (isAr ? 'تغيير الشعار' : 'Change Logo') : (isAr ? 'رفع شعار' : 'Upload Logo')}</span>
                </button>
                {design.logoImage && (
                  <button
                    type="button"
                    onClick={() => setDesign((p) => ({ ...p, logoImage: '', showLogo: false }))}
                    className="h-8 px-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    aria-label={isAr ? 'حذف الشعار' : 'Remove logo'}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleLogoFile(file);
                  e.target.value = '';
                }}
              />
            </div>
            {logoError && (
              <p className="text-xs text-red-600 dark:text-red-400">{logoError}</p>
            )}
          </div>

          {/* Toggleable Sections */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {isAr ? 'العناصر الظاهرة في الفاتورة' : 'Visible Receipt Fields'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {toggles.map((item) => (
                <label
                  key={item.key}
                  className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(design[item.key])}
                    onChange={(e) =>
                      setDesign((p) => ({ ...p, [item.key]: e.target.checked }))
                    }
                    className="h-4 w-4 rounded accent-teal-700 shrink-0"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Live Preview Column */}
        <div className="lg:col-span-5 rounded-xl bg-slate-100 dark:bg-[#0B1117] p-4 flex flex-col items-center justify-center min-h-[360px]">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-3">
            {isAr ? `معاينة مباشرة · ${paperSize}` : `Live preview · ${paperSize}`}
          </div>
          <ReceiptDocument
            sale={sampleSale}
            settings={{ ...settings, paperSize }}
            paper={paperSize}
            designOverride={design}
          />
        </div>
      </div>
    </div>
  );
};
