# 🚀 سكريبت النشر الشامل لمشروع سبرت
# يشغل: git add + commit + push خطوة واحدة

echo "🚀 بدء النشر..."

# التحقق من Git
if [ ! -d .git ]; then
  echo "❌ Git غير مهيأ. شغّل: git init"
  exit 1
fi

# إضافة كل الملفات
echo "📦 إضافة الملفات..."
git add .

# حفظ التعديلات
echo "💾 حفظ التعديلات..."
git commit -m "تحديث: تبديل لـ PostgreSQL + جلسات قاعدة البيانات + إصلاحات شاملة"

# رفع لـ GitHub
echo "☁️ رفع لـ GitHub..."
git push

echo ""
echo "✅ تم النشر بنجاح!"
echo "🌐 Vercel سيحدّث الموقع تلقائياً خلال دقيقة"
echo ""
echo "📋 تذكر:"
echo "1. أضف DATABASE_URL في Vercel Environment Variables"
echo "2. شغّل npx prisma db push بعد إضافة قاعدة البيانات"
echo "3. شغّل npx bun scripts/seed.ts لتحميل البيانات الأولية"
