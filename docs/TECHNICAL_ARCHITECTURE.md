# المعمارية التقنية — Technical Architecture

## المبدأ الأساسي: ZERO COST FIRST
- **الإطار:** React 18 + TypeScript + Vite 6
- **التصميم:** Tailwind CSS v4 (يدعم RTL والوضع الداكن)
- **التخزين المحلي:** IndexedDB عبر `Dexie.js` + `dexie-react-hooks` (Reactive Live Queries)
- **الرسوم البيانية:** `Recharts` (AreaChart + PieChart Donut)
- **الأيقونات:** `Lucide React`
- **الخصوصية:** 100% على جهاز المستخدم، لا يوجد Backend ولا API keys.
- **PWA:** ملف `manifest.json` + أيقونة SVG جاهزة للتثبيت على الهاتف والحاسوب.
- **التكلفة الإجمالية:** \$0 شهرياً.
