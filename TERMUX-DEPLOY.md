# 🚀 دليل النشر من Termux إلى Vercel

> هذا الدليل مخصص للنشر من هاتف أندرويد باستخدام Termux

---

## 📋 المتطلبات

1. **تطبيق Termux** مثبت على الهاتف
2. **حساب GitHub** 
3. **حساب Vercel** (مجاني)
4. **حساب Neon** لقاعدة البيانات (مجاني)

---

## الخطوة 1: تثبيت الحزم في Termux

```bash
pkg update && pkg upgrade
pkg install nodejs git
npm install -g npm@latest
```

## الخطوة 2: استنساخ المشروع

```bash
git clone https://github.com/USERNAME/spert-website.git
cd spert-website
npm install
```

## الخطوة 3: إنشاء قاعدة بيانات Neon

1. اذهب إلى: https://neon.tech
2. سجّل بحساب GitHub
3. أنشئ مشروع جديد: `spert-db`
4. انسخ `Connection String` (يبدأ بـ `postgresql://...`)

## الخطوة 4: رفع المشروع إلى GitHub

```bash
git add .
git commit -m "تحديث: دعم Vercel + PostgreSQL"
git push
```

> إذا طلب كلمة مرور، استخدم Personal Access Token (يبدأ بـ `ghp_`)

## الخطوة 5: النشر على Vercel

1. اذهب إلى: https://vercel.com
2. سجّل بحساب GitHub
3. اضغط **New Project**
4. اختر مستودع `spert-website`
5. في **Environment Variables**، أضف:
   - **Key**: `DATABASE_URL`
   - **Value**: الصق رابط Neon
6. اضغط **Deploy**

## الخطوة 6: إنشاء الجداول في قاعدة البيانات

بعد نجاح النشر، شغّل في Termux:

```bash
# استبدل DATABASE_URL برابط Neon الحقيقي
DATABASE_URL="postgresql://..." npx prisma db push

# تحميل البيانات الأولية
DATABASE_URL="postgresql://..." npx bun scripts/seed.ts
DATABASE_URL="postgresql://..." npx bun scripts/seed-v3.ts
DATABASE_URL="postgresql://..." npx bun scripts/seed-v4.ts
DATABASE_URL="postgresql://..." npx bun scripts/seed-v5.ts
```

## الخطوة 7: اختبار الموقع

- اضغط على رابط Vercel
- جرّب الدخول للوحة التحكم (3 ضغطات + `MUHAMMED781`)
- جرّب رفع صورة
- جرّب إرسال تعليق

---

## ⚠️ ملاحظات مهمة

1. **لا تستخدم SQLite على Vercel** — استخدم PostgreSQL من Neon
2. **الجلسات مخزنة في قاعدة البيانات** — تعمل على Vercel Serverless
3. **الصور تُحفظ في `/tmp`** على Vercel (مؤقتة) — للإنتاج الدائم استخدم Cloudinary
4. **Prisma Client يُولّد تلقائياً** عبر `postinstall`

---

صُنع بإتقان في اليمن 🇾🇪
