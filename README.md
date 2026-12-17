# Milex — نظام المطعم

منيو بالـ QR لكل ترابيزة، وشاشات للمطبخ والكاشير والمدير. الشاشات كلها شغالة لحظياً على Supabase.

| الصفحة | لمين | اللينك |
|---|---|---|
| `index.html` | الزبون (بيفتح من QR الترابيزة) | `.../Menu/?table=5` |
| `kitchen.html` | المطبخ | `.../Menu/kitchen.html` |
| `cashier.html` | الكاشير | `.../Menu/cashier.html` |
| `manager.html` | المدير | `.../Menu/manager.html` |
| `qr/` | كروت QR للطباعة (30 ترابيزة) | `.../Menu/qr/` |

## الرفع على GitHub Pages
1. ارفع محتوى الفولدر ده كله على الريبو (الصفحة الرئيسية لازم تبقى `index.html` في أول الريبو).
2. على GitHub افتح **Settings ← Pages** واختار الفرع `main` والفولدر `/ (root)`.
3. الموقع هيبقى على `https://abdo-8-mamoon.github.io/Menu/`.

> لو اسم الريبو أو الحساب اتغيّر، غيّر `SITE_URL` في `assets/js/config.js` وفي `supabase/functions/paymob-response/index.ts`، وبعدها لازم تتعمل كروت الـ QR من جديد.

## أول مرة
1. **قاعدة البيانات:** شغّل `supabase/schema.sql` في Supabase ← SQL Editor. السكريبت آمن: بيكمّل الناقص ومش بيمسح أي طلبات.
2. **حساب المدير:** افتح `manager.html`. هيظهرلك "إعداد أول حساب مدير". الحساب اللي هتعمله هنا بيبقى المدير.
3. **الموظفين:** من لوحة المدير ← الموظفين ← "موظف جديد". اختار الدور (كاشير / مطبخ / مدير)، وادّي الموظف الإيميل وكلمة المرور.
4. **الأمان:** بعد ما تعمل حساب المدير، اقفل التسجيل العام من Supabase ← Authentication ← Sign In / Providers ← اقفل **Allow new users to sign up**. حسابات الموظفين بتتعمل من لوحة المدير بس.

## الدفع
- **كاش:** الزبون يدفع عند الكاشير، وبعدين يمسح الكود اللي على شاشة الكاشير. الكود بيتغيّر كل ساعة. والكاشير يقدر كمان يسجّل الدفع بنفسه.
- **كارت / محفظة:** بيتعملوا عن طريق Paymob من خلال Edge Functions. بيانات Paymob السرية متخزنة في Supabase ← Edge Functions ← Secrets، ومش موجودة في الموقع.
  - رابط الـ Webhook في Paymob: `https://rovuwlpkmscspjdtjipl.supabase.co/functions/v1/paymob-webhook`
  - رابط الرجوع (Response): `https://rovuwlpkmscspjdtjipl.supabase.co/functions/v1/paymob-response`

## تعديل المنيو
من لوحة المدير ← المنيو: تقدر تضيف أو تعدّل أي صنف، وترفع صورته، وتخفيه، وتعلّمه "مميز"، وتعدّل الأقسام. التعديلات بتظهر للزباين على طول.

## الإعدادات
كل الإعدادات في ملف واحد: `assets/js/config.js` (الاسم، Supabase، عدد الترابيزات، العملة، دقائق التأخير في المطبخ).
المفتاح اللي في الملف ده هو المفتاح العام (publishable)، وطبيعي إنه يكون ظاهر. **أوعى تحط مفتاح `service_role` أو أي مفتاح سري في الموقع.**

## الملفات
```
index.html  kitchen.html  cashier.html  manager.html
assets/css/milex.css        ← الألوان والتصميم
assets/js/config.js         ← الإعدادات
assets/js/core.js           ← الدوال المشتركة (تسجيل الدخول، الترجمة، الأيقونات)
assets/img/                 ← اللوجو والأيقونات
qr/                         ← كروت QR الـ 30 + صفحة الطباعة
supabase/schema.sql         ← قاعدة البيانات والصلاحيات
supabase/functions/         ← كود الدفع وإدارة الموظفين
```
