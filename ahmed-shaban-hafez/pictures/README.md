# الصور

ست صور للمشروع وهو شغال.

| # | الصورة | الملف |
| --- | --- | --- |
| 1 | الصفحة وفيها البيانات | `1-page-with-data.png` |
| 2 | بعد إضافة ملعب | `2-after-adding.png` |
| 3 | بعد تعديل ملعب | `3-after-editing.png` |
| 4 | بعد حذف ملعب | `4-after-deleting.png` |
| 5 | البيانات جوه الداتابيز | `5-mongodb-data.png` |
| 6 | التيرمنال بعد `docker compose up --build` | `6-docker-compose-up.png` |

## عن صورة 5

صورة 5 مش من برنامج Compass. المشروع شغال بـ Docker جوه Codespace على GitHub، والـ Codespace مفيهوش شاشة، و Compass برنامج محتاج شاشة فمقدرتش أشغله هناك.
عشان كده الصورة بتوضح نفس البيانات (داتابيز `pitch_booking` وكولكشن `pitches`) من جوه كونتينر mongo:

```bash
docker compose exec mongo mongosh pitch_booking
```

ولو الداتابيز على جهاز فيه Compass، بيتصل بـ `mongodb://localhost:27017` ويلاقي نفس الكولكشن.

## عن صورة 6

صورة 6 فيها مخرجات `docker compose up --build` وبعدها `docker compose ps`، وباين إن الكونتينرز شغالة: `pitch-booking-web` و `pitch-booking-mongo`.
