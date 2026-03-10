# 🚀 دليل تشغيل Tarteel Studio

## الخطوة 1: تثبيت Node.js

اذهب إلى: https://nodejs.org
حمّل النسخة LTS وثبّتها عادي.

---

## الخطوة 2: افتح المجلد في VS Code

1. افتح VS Code
2. File → Open Folder
3. اختار مجلد `tarteel-studio`

---

## الخطوة 3: افتح Terminal

في VS Code: View → Terminal (أو Ctrl + `)

---

## الخطوة 4: ثبّت المكتبات

اكتب الأمر ده وضغط Enter:

```
npm install
```

انتظر يخلص (دقيقتين تقريباً)

---

## الخطوة 5: شغّل المشروع

```
npm run dev
```

---

## الخطوة 6: افتح المتصفح

افتح: http://localhost:3000

---

## ✅ هتشوف:
- الصفحة الرئيسية (Landing Page)
- زر "ابدأ التصميم" بيودي للـ Studio
- Canvas بيعرض الآية على الخلفية
- كل الإعدادات شغالة

---

## 🌐 رفع الموقع على الإنترنت (Vercel)

1. اعمل حساب على https://vercel.com
2. اعمل حساب على https://github.com
3. ارفع المشروع على GitHub
4. في Vercel: Import من GitHub
5. Deploy → خلاص! موقعك اتنشر 🎉

---

## 📁 هيكل الملفات

```
tarteel-studio/
├── app/
│   ├── page.tsx          ← الصفحة الرئيسية
│   ├── studio/page.tsx   ← الأداة الكاملة
│   ├── layout.tsx        ← تخطيط الصفحات
│   └── globals.css       ← الستايلات
├── components/
│   └── studio/           ← مكونات الأداة
├── lib/
│   ├── quranApi.ts       ← API القرآن
│   └── canvasRenderer.ts ← رسم الفيديو
├── package.json
└── next.config.js
```

---

## 💡 أسئلة شائعة

**لو ظهر خطأ "command not found":**
تأكد إن Node.js اتثبّت صح

**لو المنفذ 3000 مشغول:**
```
npm run dev -- -p 3001
```
ثم افتح http://localhost:3001

**لو الخطوط ما اتحمّلتش:**
تأكد إن عندك إنترنت أثناء التطوير

---

بالتوفيق! 🤍
