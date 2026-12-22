# ملاعب كرة القدم (مشروع Big Data العملي)

مشروع صغير فيه صفحة + سيرفر + داتابيز: قائمة ملاعب كرة القدم (إضافة، عرض، تعديل، حذف).
كل البيانات محفوظة في MongoDB، والصفحة مفيهاش أي بيانات ثابتة.

الحقول: `name` (اسم الملعب)، `area` (المنطقة)، `pricePerHour` (سعر الساعة)، `phone` (رقم الهاتف).

## الملفات

```
server.js               السيرفر + الاتصال بالداتابيز + الموديل + كل الـ routes
package.json
public/index.html       الصفحة
public/css/style.css    الستايل
public/js/app.js        كود الصفحة (fetch + عرض البيانات)
pictures/               صور المشروع شغال
Dockerfile
docker-compose.yml
.env                    بيانات الاتصال المحلية
.env.example
.dockerignore
.gitignore
README.md
```

## التشغيل بـ Docker

```bash
docker compose up --build
```

بعدها نفتح: <http://localhost:3000>

* `web` السيرفر على بورت 3000
* `mongo` داتابيز MongoDB 7 على بورت 27017 والبيانات بتتخزن في volume اسمه `mongo_data`
* السيرفر بيستنى الداتابيز تكون جاهزة الأول

اول ما السيرفر يشتغل لو الداتابيز فاضية بيحط فيها 4 ملاعب تلقائي.

نوقف كل حاجة:

```bash
docker compose down      # البيانات بتفضل
docker compose down -v   # البيانات بتتمسح كمان
```

## التشغيل من غير Docker

```bash
npm install
cp .env.example .env
npm start
```

وبعدها نفتح <http://localhost:3000>

## الـ API

| Method | Path | الوظيفة | النتيجة |
| --- | --- | --- | --- |
| GET | `/api/pitches` | كل الملاعب | `200` + array |
| POST | `/api/pitches` | إضافة ملعب | `201` + الملعب |
| PATCH | `/api/pitches/:id` | تعديل | `200` + الملعب |
| DELETE | `/api/pitches/:id` | حذف | `200` + message |

* لو حقل ناقص في POST السيرفر بيرجع `400`.
* لو الـ id مش 24 حرف hex بيرجع `400`.
* لو الـ id صح بس الملعب مش موجود بيرجع `404`.

مثال:

```bash
curl -X POST http://localhost:3000/api/pitches \
  -H "Content-Type: application/json" \
  -d '{"name":"ملعب النجوم","area":"المنصورة - المشاية","pricePerHour":250,"phone":"01012345678"}'
```

## الصفحة

* عربي RTL وبتشتغل على الموبايل.
* بتعرض كل ملعب في كارت: الاسم، المنطقة، سعر الساعة، الهاتف.
* الفورم فوق بيضيف ملعب جديد، وزرار تعديل بيفتح نفس الفورم للتعديل، وزرار حذف بيسأل الأول.
* رسائل الخطأ (400 / 404) بتظهر في الصفحة نفسها.

## الصور

الصور في فولدر `pictures/`، التفاصيل في `pictures/README.md`.
