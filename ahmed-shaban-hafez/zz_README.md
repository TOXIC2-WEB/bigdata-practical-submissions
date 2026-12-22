# ملاعب كرة القدم

مشروع مادة Big Data العملي. صفحة وسيرفر وداتابيز، بنعرض فيها ملاعب كرة القدم ونضيف ونعدل ونحذف.
البيانات كلها في MongoDB، والصفحة مفيهاش أي بيانات ثابتة.

الحقول: name و area و pricePerHour و phone.

## الملفات

```
server.js               السيرفر والموديل والـ routes والاتصال بالداتابيز
public/index.html       الصفحة
public/css/style.css    الستايل
public/js/app.js        كود الصفحة
Dockerfile
docker-compose.yml
.env                    بيانات الاتصال
pictures/               صور المشروع
```

## التشغيل

```bash
docker compose up --build
```

بعدها نفتح http://localhost:3000

لو الداتابيز فاضية السيرفر بيحط فيها 4 ملاعب أول ما يشتغل.

من غير Docker:

```bash
npm install
cp .env.example .env
npm start
```

## الـ API

```
GET    /api/pitches        كل الملاعب
POST   /api/pitches        إضافة ملعب
PATCH  /api/pitches/:id    تعديل ملعب
DELETE /api/pitches/:id    حذف ملعب
```

لو حقل ناقص في POST السيرفر بيرجع 400.
ولو الـ id مش صح بيرجع 400، ولو الـ id صح بس الملعب مش موجود بيرجع 404.

## الصور

الصور في فولدر pictures.
