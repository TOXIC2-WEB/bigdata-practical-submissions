# الصور

المطلوب 6 صور للمشروع شغال.

| # | الصورة | الملف |
| --- | --- | --- |
| 1 | الصفحة وفيها البيانات | `1-page-with-data.png` |
| 2 | بعد إضافة عنصر | `2-after-adding.png` |
| 3 | بعد تعديل عنصر | `3-after-editing.png` |
| 4 | بعد حذف عنصر | `4-after-deleting.png` |
| 5 | البيانات جوه الداتابيز | `5-mongodb-data.png` |
| 6 | التيرمنال بعد `docker compose up --build` | `6-docker-compose-up.png` |

وصورتين زيادة:

* `extra-validation-error.png` رسالة الخطأ 400 جوه الصفحة لما حقل يبقى فاضي.
* `extra-mobile-view.png` الصفحة على شاشة موبايل.

## ملاحظة عن صورة 5

صورة 5 (`5-mongodb-data.png`) مش من MongoDB Compass.
برنامج Compass برنامج ويندوز/ماك، والصور 5 و 6 متصورة من داخل Codespace على GitHub
(لأن Docker مش موجود على الجهاز)، و Compass مش بيشتغل هناك.
عشان كده صورة 5 بتوضح نفس البيانات (داتابيز `pitch_booking` وكولكشن `pitches`)
باستخدام `mongosh` من جوه الكونتينر:

```bash
docker compose exec mongo mongosh pitch_booking
```

ونفس الكولكشن نقدر نفتحه على الجهاز ببرنامج Compass بالاتصال بـ `mongodb://localhost:27017`.

## صورة 6

صورة 6 فيها مخرجات `docker compose up --build` وبعدها `docker compose ps`
والمطلوب فيها إن الكونتينرز شغالة: `pitch-booking-web` و `pitch-booking-mongo`.
