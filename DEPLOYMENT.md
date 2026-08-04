# 🌐 دليل نشر موقع سبرت على الإنترنت

هذا الدليل يشرح لك خطوة بخطوة كيف تنشر موقعك على الإنترنت ليصبح متاحاً للجميع.

---

## 📋 الطرق المتاحة

| الطريقة | الصعوبة | التكلفة | المدة |
|--------|---------|---------|-------|
| **Vercel** (موصى بها) | سهلة جداً | مجاني | 5 دقائق |
| **Netlify** | سهلة | مجاني | 10 دقائق |
| **استضافة عادية** | متوسطة | مدفوع | 30 دقيقة |

ننصح بـ **Vercel** لأنها:
- مجانية 100%
- سريعة جداً
- تدعم Next.js بشكل كامل
- سهلة الاستخدام
- تعطيك رابط مجاني مثل: `spert.vercel.app`

---

## 🚀 الطريقة 1: النشر على Vercel (الأسهل والأفضل)

### الخطوة 1: إنشاء حساب GitHub
1. اذهب إلى: https://github.com/signup
2. اكتب بريدك الإلكتروني
3. اختر اسم مستخدم وكلمة مرور
4. اضغط **Create account**
5. تحقق من بريدك الإلكتروني

### الخطوة 2: رفع المشروع إلى GitHub

#### الطريقة أ: استخدام برنامج GitHub Desktop (الأسهل)
1. حمّل GitHub Desktop من: https://desktop.github.com/
2. ثبّته وافتحه
3. سجّل دخول بحساب GitHub الذي أنشأته
4. اضغط **File** ← **New Repository**
5. اكتب اسم المشروع: `spert-website`
6. اختر مسار مجلد المشروع على جهازك
7. اضغط **Create Repository**
8. اكتب وصفاً في خانة Summary مثل: "Initial commit"
9. اضغط **Commit to main**
10. اضغط **Push origin** (في الأعلى)

#### الطريقة ب: استخدام VS Code Terminal
افتح Terminal في VS Code واكتب الأوامر التالية بالترتيب:

```bash
# تهيئة المشروع كـ Git repository
git init

# إضافة جميع الملفات
git add .

# أول حفظ (commit)
git commit -m "Initial commit - Spert website"

# تأكد من اسم الفرع الرئيسي
git branch -M main

# اربط المشروع بحسابك في GitHub (بدّل USERNAME باسم مستخدمك)
git remote add origin https://github.com/USERNAME/spert-website.git

# ارفع المشروع
git push -u origin main
```

> **ملاحظة**: إذا طلب منك username و password، استخدم Personal Access Token من GitHub Settings ← Developer settings ← Personal access tokens ← Tokens (classic) ← Generate new token

### الخطوة 3: إنشاء حساب Vercel
1. اذهب إلى: https://vercel.com/signup
2. اضغط **Continue with GitHub** (استخدم حساب GitHub الذي أنشأته)
3. وافق على الصلاحيات

### الخطوة 4: ربط قاعدة البيانات (مهم جداً!)

Vercel لا يدعم SQLite (لأنه يعتمد على ملف محلي). لذلك سنستخدم قاعدة بيانات سحابية مجانية.

#### الخيار الموصى به: استخدم Vercel Postgres (مجاني)

1. سجّل في: https://vercel.com/dashboard/stores
2. اضغط **Create Database**
3. اختر **Postgres**
4. اكتب الاسم: `spert-db`
5. اضغط **Create**

أو استخدم **Neon** (بديل مجاني):
1. اذهب إلى: https://neon.tech/
2. سجّل بحساب GitHub
3. اضغط **New Project**
4. اكتب الاسم: `spert-db`
5. اختر المنطقة الأقرب (Frankfurt أو Bahrain)
6. اضغط **Create**
7. انسخ **Connection String** (يبدأ بـ `postgresql://...`)

### الخطوة 5: تعديل ملف `prisma/schema.prisma`

افتح الملف في VS Code وغيّر السطر:
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```
إلى:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

ثم في Terminal:
```bash
# إعادة توليد Prisma
npm run db:generate

# إنشاء الجداول في قاعدة البيانات الجديدة
npm run db:push

# تحميل البيانات الأولية
npx bun scripts/seed.ts
```

### الخطوة 6: النشر على Vercel

1. اذهب إلى: https://vercel.com/new
2. ستظهر لك قائمة بمشاريعك في GitHub
3. ابحث عن `spert-website` واضغط **Import**
4. في صفحة الإعدادات:
   - **Framework Preset**: Next.js (سيُكشف تلقائياً)
   - **Root Directory**: `./` (اتركه كما هو)
5. في قسم **Environment Variables**، أضف:
   - **Key**: `DATABASE_URL`
   - **Value**: الصق رابط قاعدة البيانات من Neon أو Vercel Postgres
6. اضغط **Deploy**

### الخطوة 7: انتظر النشر ⏳

- سيستغرق 2-5 دقائق
- ستظهر شاشة بهلال قمر (Vercel)
- عند الانتهاء، ستحصل على رابط مثل:
  ```
  https://spert-website-xxxxx.vercel.app
  ```

### الخطوة 8: اختبر الموقع! 🎉

- اضغط على الرابط
- تأكد أن الموقع يعمل
- جرّب لوحة التحكم (3 ضغطات على الزر المخفي)
- جرّب المساعد الذكي
- جرّب نموذج التواصل

---

## 🌍 إضافة نطاق مخصص (Domain)

### نطاق مجاني من Freenom
1. اذهب إلى: http://www.freenom.com/
2. ابحث عن نطاق متاح (مثل: `spert.tk`)
3. سجّله مجاناً

### نطاق مدفوع (موصى به)
اشترِ نطاقاً مثل `spert.sa` أو `spert.com` من:
- **Namecheap**: https://namecheap.com
- **GoDaddy**: https://godaddy.com
- **نطاقات السعودية**: https://nic.sa

### ربط النطاق بـ Vercel
1. في Vercel Dashboard، ادخل لمشروعك
2. اضغط **Settings** ← **Domains**
3. اكتب نطاقك (مثل `spert.com`)
4. اضغط **Add**
5. سيظهر لك سجلات DNS (مثل CNAME أو A record)
6. اذهب إلى لوحة تحكم النطاق الذي اشتريته
7. أضف سجلات DNS كما أخبرك Vercel
8. انتظر 24-48 ساعة ليتم التفعيل

---

## 📧 إضافة بريد إلكتروني احترافي

بعد شراء النطاق، يمكنك إنشاء بريد مثل `info@spert.com`:

### استخدام Zoho Mail (مجاني)
1. اذهب إلى: https://www.zoho.com/mail/
2. سجّل بحساب نطاقك
3. أضف سجلات MX في إعدادات DNS
4. ستحصل على بريد مجاني `info@spert.com`

### استخدام Google Workspace (مدفوع)
- 6 دولارات شهرياً
- يعطيك Gmail بنطاقك الخاص
- اذهب إلى: https://workspace.google.com/

---

## 🔄 تحديث الموقع بعد النشر

عندما تعدّل شيئاً في المشروع:

### الطريقة 1: GitHub Desktop
1. افتح GitHub Desktop
2. اكتب وصف التعديلات في Summary
3. اضغط **Commit to main**
4. اضغط **Push origin**
5. Vercel سيحدّث الموقع تلقائياً خلال دقيقة!

### الطريقة 2: VS Code Terminal
```bash
# أضف التعديلات
git add .

# احفظها
git commit -m "وصف التعديلات"

# ارفعها
git push
```

سيتم تحديث الموقع تلقائياً ✨

---

## 📊 مراقبة الموقع

### في Vercel Dashboard
- **Analytics**: زوار الموقع
- **Logs**: سجلات الأخطاء
- **Speed Insights**: سرعة الموقع

### Google Analytics (مجاني)
1. اذهب إلى: https://analytics.google.com/
2. سجّل بحساب Google
3. أضف موقعك
4. احصل على Tracking ID
5. أضفه في كود الموقع

### Google Search Console
1. اذهب إلى: https://search.google.com/search-console
2. أضف موقعك
3. تحقق من الملكية (أضف ملف HTML في مجلد public)
4. سيظهر موقعك في جوجل خلال أيام!

---

## 🔒 تأمين الموقع (HTTPS)

Vercel يوفر **HTTPS مجاني تلقائياً** ✅
- لا تحتاج لفعل أي شيء
- سيظهر قفل أخضر 🔒 بجانب الرابط في المتصفح

---

## ⚠️ ملاحظات مهمة جداً

### 1. متغيرات البيئة
في ملف `.env` لديك:
```
DATABASE_URL=file:/home/z/my-project/db/custom.db
```

عند النشر، يجب أن تستخدم رابط قاعدة البيانات السحابية:
```
DATABASE_URL=postgresql://user:password@host:port/database
```

### 2. ملف `.gitignore`
تأكد أن ملف `.gitignore` يحتوي على:
```
node_modules/
.env
db/*.db
.next/
```

### 3. قاعدة البيانات على Vercel
- **SQLite لا يعمل على Vercel** (لأنه يعتمد على ملف محلي)
- **يجب استخدام PostgreSQL أو MySQL**
- Vercel Postgres مجاني وسهل

### 4. الصور المرفوعة
عند النشر، الصور المرفوعة تُحفظ في `public/uploads/`. لكن على Vercel:
- كل عملية نشر جديدة تمسح الملفات!
- **الحل**: استخدم خدمة تخزين سحابية مثل:
  - **Cloudinary** (مجاني): https://cloudinary.com/
  - **AWS S3**: https://aws.amazon.com/s3/
  - **Vercel Blob** (جديد): https://vercel.com/storage

---

## 🆘 حل المشاكل الشائعة

### المشكلة: "Build failed" على Vercel
**الحل**:
1. تأكد أن `npm run build` يعمل محلياً
2. راجع Logs على Vercel
3. تأكد أن جميع المتغيرات البيئية مضافة

### المشكلة: قاعدة البيانات لا تتصل
**الحل**:
1. تأكد أن `DATABASE_URL` صحيح
2. تأكد أن `prisma/schema.prisma` يستخدم `postgresql`
3. شغّل `npm run db:push` محلياً

### المشكلة: الصور لا تظهر
**الحل**:
- تأكد أن مجلد `public/uploads` موجود
- استخدم خدمة تخزين سحابية للإنتاج

### المشكلة: لوحة التحكم لا تفتح
**الحل**:
- تأكد أنك تضغط 3 مرات بسرعة على النقطة في الفوتر
- أو جرّب `Ctrl + Shift + A`

---

## 📞 الدعم

- **Vercel Docs**: https://vercel.com/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **Next.js Docs**: https://nextjs.org/docs

---

## ✅ Checklist قبل النشر

- [ ] ثبّت Node.js على جهازك
- [ ] شغّل `npm install`
- [ ] شغّل `npm run db:push`
- [ ] شغّل `npx bun scripts/seed.ts`
- [ ] شغّل `npm run dev` واختبر الموقع محلياً
- [ ] أنشئ حساب GitHub
- [ ] ارفع المشروع إلى GitHub
- [ ] بدّل قاعدة البيانات من SQLite إلى PostgreSQL
- [ ] أنشئ قاعدة بيانات على Neon أو Vercel Postgres
- [ ] أنشئ حساب Vercel
- [ ] اربط Vercel بمشروع GitHub
- [ ] أضف `DATABASE_URL` في Environment Variables
- [ ] اضغط Deploy
- [ ] اختبر الموقع المنشور
- [ ] (اختياري) أضف نطاق مخصص
- [ ] (اختياري) أضف Google Analytics

---

## 🎯 الخلاصة

1. **Vercel** = الأسهل والأفضل ✅
2. **GitHub** = ضروري لرفع الكود
3. **PostgreSQL** = ضروري بدل SQLite
4. **النطاق** = اختياري (لديك رابط مجاني من Vercel)

بعد إكمال الخطوات، سيكون موقعك متاحاً على الإنترنت للجميع! 🌍

---

صُنع بحب في المملكة العربية السعودية 🇸🇦
