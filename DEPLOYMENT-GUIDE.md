# 🚀 دليل النشر الكامل — مشروع سبرت

> هذا الدليل يشرح **بالتفصيل الممل** كيفية تشغيل ونشر المشروع من البداية للنهاية.

---

## 📋 المتطلبات قبل البدء

### 1. تثبيت Node.js (إجباري)
```
1. اذهب إلى: https://nodejs.org/
2. حمّل إصدار LTS (الأزرق)
3. شغّل الملف → Next → Next → Finish
4. تحقق: افتح CMD واكتب: node --version
   يجب أن يظهر رقم مثل v20.x.x أو أعلى
```

### 2. تثبيت VS Code (إجباري)
```
1. اذهب إلى: https://code.visualstudio.com/
2. حمّل وثبّت
```

### 3. تثبيت Git (إجباري للنشر)
```
1. اذهب إلى: https://git-scm.com/
2. حمّل وثبّت (Next → Next → Finish)
```

---

## 🏃‍♂️ الطريقة 1: تشغيل المشروع محلياً (على جهازك)

### الخطوة 1: فتح المشروع
```
1. افتح VS Code
2. File → Open Folder → اختر مجلد المشروع
3. افتح Terminal: Ctrl + ` (أو Terminal → New Terminal)
```

### الخطوة 2: تثبيت الحزم
```bash
npm install
```
> انتظر 3-5 دقائق حتى يكتمل التثبيت.

### الخطوة 3: إعداد قاعدة البيانات
```bash
npm run db:push
```
> هذا ينشئ جداول قاعدة البيانات.

### الخطوة 4: تحميل البيانات الأولية
```bash
npx bun scripts/seed.ts
npx bun scripts/seed-v3.ts
npx bun scripts/seed-v4.ts
npx bun scripts/seed-v5.ts
```
> هذا يحمّل: الخدمات، الإحصائيات، الشهادات، المقالات، ردود البوت الذكي.

### الخطوة 5: تشغيل الموقع
```bash
npm run dev
```
> افتح المتصفح على: http://localhost:3000

### الخطوة 6: الدخول للوحة التحكم
```
1. انزل لأسفل الصفحة (الفوتر)
2. ابحث عن نقطة صغيرة جداً (·) بين حقوق النشر و"صُنع بإتقان"
3. اضغط عليها 3 مرات بسرعة
4. أدخل الرمز: MUHAMMED781
5. اضغط "دخول"
```

---

## 🌐 الطريقة 2: النشر على Vercel (مجاني — موصى به)

### الخطوة 1: إنشاء حساب GitHub
```
1. اذهب إلى: https://github.com/signup
2. اكتب بريدك + كلمة مرور + اسم مستخدم
3. تحقق من بريدك الإلكتروني
```

### الخطوة 2: إنشاء مستودع جديد على GitHub
```
1. بعد تسجيل الدخول، اضغط زر + في الأعلى
2. اختر New repository
3. اكتب الاسم: spert-website
4. اختر Public
5. اضغط Create repository
```

### الخطوة 3: رفع المشروع من جهازك إلى GitHub
في Terminal داخل VS Code، اكتب الأوامر التالية بالترتيب:

```bash
# تهيئة المشروع
git init

# إضافة كل الملفات
git add .

# أول حفظ
git commit -m "مشروع سبرت كامل"

# تحديد الفرع الرئيسي
git branch -M main

# ربط المشروع بـ GitHub
# بدّل USERNAME باسم مستخدمك في GitHub
git remote add origin https://github.com/USERNAME/spert-website.git

# رفع المشروع
git push -u origin main
```

> ⚠️ إذا طلب اسم مستخدم وكلمة مرور:
> - اسم المستخدم: اسم مستخدم GitHub
> - كلمة المرور: استخدم Personal Access Token (وليس كلمة مرور GitHub)
> - للحصول على Token: GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token → انسخه

### الخطوة 4: إنشاء قاعدة بيانات سحابية مجانية

#### الخيار A: Neon (موصى به — مجاني 500MB)
```
1. اذهب إلى: https://neon.tech/
2. اضغط Sign Up → Continue with GitHub
3. اضغط New Project
4. اكتب الاسم: spert-db
5. اختر المنطقة: Frankfurt (أقرب لليمن)
6. اضغط Create
7. انسخ Connection String (يبدأ بـ postgresql://...)
```

#### الخيار B: Supabase (مجاني 500MB)
```
1. اذهب إلى: https://supabase.com/
2. سجّل بحساب GitHub
3. New Project → اسم: spert-db
4. نسخ Connection String
```

### الخطوة 5: تعديل المشروع للإنتاج

#### 5أ. عدّل ملف `prisma/schema.prisma`
في VS Code، افتح الملف وغيّر السطر:
```prisma
# قبل:
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

# بعد:
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

#### 5ب. حدّث قاعدة البيانات
في Terminal:
```bash
# توليد Prisma Client
npm run db:generate

# إنشاء الجداول في قاعدة البيانات الجديدة
npm run db:push

# تحميل البيانات الأولية
npx bun scripts/seed.ts
npx bun scripts/seed-v3.ts
npx bun scripts/seed-v4.ts
npx bun scripts/seed-v5.ts
```

#### 5ج. احفظ التعديلات وارفعها
```bash
git add .
git commit -m "تبديل لـ PostgreSQL للإنتاج"
git push
```

### الخطوة 6: النشر على Vercel

#### 6أ. سجّل في Vercel
```
1. اذهب إلى: https://vercel.com/signup
2. اضغط Continue with GitHub
```

#### 6ب. أنشئ مشروع جديد
```
1. اضغط Add New → Project
2. ابحث عن spert-website في قائمة مستودعاتك
3. اضغط Import
```

#### 6ج. أضف متغيرات البيئة
في صفحة الإعدادات قبل النشر:
```
1. اضغط Environment Variables
2. أضف متغير جديد:
   - Key: DATABASE_URL
   - Value: الصق رابط قاعدة البيانات من Neon
3. اضغط Add
```

#### 6د. انشر!
```
1. اضغط Deploy
2. انتظر 2-5 دقائق
3. ستحصل على رابط مثل: https://spert-website-xxxxx.vercel.app
```

### الخطوة 7: اختبر الموقع المنشور
```
1. اضغط على الرابط
2. تأكد أن الموقع يعمل
3. جرّب لوحة التحكم (3 ضغطات + MUHAMMED781)
4. جرّب رفع صورة
5. جرّب إرسال تعليق
```

---

## 🌍 الطريقة 3: إضافة نطاق مخصص (اختياري)

### 1. اشترِ نطاق
- من Namecheap: https://namecheap.com
- من GoDaddy: https://godaddy.com
- مثال: spert.com أو spert.ye

### 2. اربط النطاق بـ Vercel
```
1. في Vercel → مشروعك → Settings → Domains
2. اكتب نطاقك → اضغط Add
3. سيظهر سجلات DNS (CNAME أو A record)
4. اذهب للوحة تحكم النطاق الذي اشتريته
5. أضف سجلات DNS كما أخبرك Vercel
6. انتظر 24-48 ساعة
```

---

## 🔄 كيف تحدّث الموقع بعد النشر

كل ما عليك بعد تعديل أي شيء في المشروع:
```bash
git add .
git commit -m "وصف التعديلات"
git push
```
> Vercel سيحدّث الموقع تلقائياً خلال دقيقة!

---

## 🛠️ حل المشاكل الشائعة

### المشكلة: "npm: command not found"
**الحل:** ثبّت Node.js من https://nodejs.org/

### المشكلة: "Error: Cannot find module"
**الحل:** شغّل `npm install` مرة أخرى

### المشكلة: "Port 3000 is already in use"
**الحل:** أغلق البرامج الأخرى، أو:
```bash
npx kill-port 3000
npm run dev
```

### المشكلة: قاعدة البيانات لا تعمل
**الحل:**
```bash
# احذف قاعدة البيانات القديمة
rm db/custom.db
# أعد إنشاؤها
npm run db:push
npx bun scripts/seed.ts
```

### المشكلة: الصور المرفوعة لا تظهر
**الحل:** تأكد من وجود مجلد `public/uploads/images` و `public/uploads/videos`

### المشكلة: "git push" يطلب كلمة مرور
**الحل:** استخدم Personal Access Token بدل كلمة المرور:
```
GitHub → Settings → Developer settings → Personal access tokens → Generate new token
```

---

## 📱 بيانات الدخول

| المستخدم | الرمز | الصلاحية |
|---------|-------|---------|
| محمد | `MUHAMMED781` | 👑 السلطة الأعلى |
| admin | `spert2026` | 👤 مدير عادي |

---

## ✅ قائمة التحقق قبل النشر

- [ ] ثبّت Node.js
- [ ] ثبّت VS Code
- [ ] ثبّت Git
- [ ] شغّل `npm install`
- [ ] شغّل `npm run db:push`
- [ ] شغّل `npx bun scripts/seed.ts`
- [ ] شغّل `npm run dev` واختبر الموقع
- [ ] أنشئ حساب GitHub
- [ ] ارفع المشروع لـ GitHub
- [ ] بدّل قاعدة البيانات من SQLite لـ PostgreSQL
- [ ] أنشئ قاعدة بيانات على Neon
- [ ] أنشئ حساب Vercel
- [ ] اربط Vercel بـ GitHub
- [ ] أضف DATABASE_URL في Environment Variables
- [ ] اضغط Deploy
- [ ] اختبر الموقع المنشور

---

## 🎯 ملخص سريع (للمحترفين)

```bash
# محلياً:
npm install && npm run db:push && npx bun scripts/seed.ts && npm run dev

# للنشر:
git init && git add . && git commit -m "initial" && git branch -M main
git remote add origin https://github.com/USERNAME/spert-website.git
git push -u origin main
# ثم اذهب لـ Vercel.com ← New Project ← Import ← Add DATABASE_URL ← Deploy
```

---

صُنع بإتقان في اليمن 🇾🇪
