# ملاعب كرة القدم — Pitch Booking (Big Data Practical Exam)

مشروع صغير كامل (Front-end + Back-end + Database + Docker) لقائمة ملاعب كرة القدم:
إضافة، عرض، تعديل، وحذف. البيانات كلها محفوظة في MongoDB، والصفحة لا تحتوي على أي بيانات ثابتة.

**الفكرة:** قائمة ملاعب كرة القدم المتاحة للحجز.
**الحقول (4):** `name` (اسم الملعب)، `area` (المنطقة)، `pricePerHour` (سعر الساعة)، `phone` (رقم الهاتف).

---

## Tech stack

| Part | Technology |
| --- | --- |
| Server | Node.js + Express |
| Database | MongoDB + Mongoose |
| Front-end | HTML + CSS + JavaScript (Arabic RTL) |
| Container | Docker + Docker Compose |

---

## Project structure

```
.
├── server.js              # Express server + MongoDB connection
├── seed.js                # inserts starter records
├── models/
│   └── Pitch.js           # Mongoose schema (4 fields)
├── routes/
│   └── pitches.js         # GET / POST / PATCH / DELETE + validation
├── public/
│   ├── index.html         # the page (Arabic, RTL)
│   ├── css/style.css      # styling (responsive, mobile friendly)
│   └── js/app.js          # fetch calls + rendering + error messages
├── pictures/              # screenshots of the running project
├── Dockerfile
├── docker-compose.yml
├── .env                   # local values (ignored by Git)
├── .env.example           # template
├── .dockerignore
├── .gitignore
└── README.md
```

---

## Run with Docker (recommended)

```bash
docker compose up --build
```

Then open: <http://localhost:3000>

* `web` — the Node app (port 3000)
* `mongo` — MongoDB 7 (port 27017, data saved in the named volume `mongo_data`)
* the app waits until MongoDB is healthy before it starts

Add the starter records inside the container (optional):

```bash
docker compose exec web npm run seed
```

Stop everything:

```bash
docker compose down          # keeps the data volume
docker compose down -v       # also deletes the data volume
```

---

## Run locally (without Docker)

1. Make sure Node.js (18+) and MongoDB are installed and `mongod` is running.
2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create your `.env` from the template:

   ```bash
   cp .env.example .env
   ```

   `.env`:

   ```
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/pitch_booking
   ```

4. Add the starter records (only if the collection is empty):

   ```bash
   npm run seed
   ```

5. Start the server:

   ```bash
   npm start        # or: npm run dev  (auto restart on change)
   ```

6. Open <http://localhost:3000>

---

## API

Base URL: `/api/pitches`

| Method | Path | What it does | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/pitches` | all pitches (newest first) | `200` + array | `500` |
| POST | `/api/pitches` | create a pitch | `201` + created record | `400` missing/empty field or bad price |
| PATCH | `/api/pitches/:id` | update the fields you send | `200` + updated record | `400` wrong id / empty field, `404` id not found |
| DELETE | `/api/pitches/:id` | delete a pitch | `200` + `{ message, deleted }` | `400` wrong id, `404` id not found |

### Validation rules

* **POST** — `name`, `area`, `pricePerHour`, `phone` are all required. A missing or empty field returns
  `400` with an Arabic message listing what is missing.
* **PATCH** — only the fields you send are checked; sending a field with an empty value returns `400`.
* **Malformed id** — an id that is not 24 hex characters (for example `/api/pitches/123`) returns `400`.
* **Unknown id** — a well-formed id that does not exist returns `404`.

### Example requests

```bash
# list
curl http://localhost:3000/api/pitches

# create
curl -X POST http://localhost:3000/api/pitches \
  -H "Content-Type: application/json" \
  -d '{"name":"ملعب النجوم","area":"المنصورة - المشاية","pricePerHour":250,"phone":"01012345678"}'

# missing field -> 400
curl -i -X POST http://localhost:3000/api/pitches \
  -H "Content-Type: application/json" \
  -d '{"name":"ملعب بدون سعر","area":"طلخا"}'

# update
curl -X PATCH http://localhost:3000/api/pitches/<id> \
  -H "Content-Type: application/json" \
  -d '{"pricePerHour":300}'

# delete
curl -X DELETE http://localhost:3000/api/pitches/<id>

# unknown id -> 404
curl -i -X DELETE http://localhost:3000/api/pitches/64b7f0c2a1b2c3d4e5f60718

# wrong id -> 400
curl -i -X DELETE http://localhost:3000/api/pitches/123
```

---

## The page

* Arabic, RTL, works on a phone (responsive grid, one card per row on small screens).
* Shows every pitch as a card: name, area, price per hour, phone (clickable).
* The form at the top adds a new pitch (POST) — when you click **تعديل** on a card the same form
  switches to edit mode and saves with PATCH, and **إلغاء التعديل** cancels it.
* **حذف** asks for confirmation, then sends DELETE.
* Server errors (400 / 404 / network) appear in a red banner above the list, not only in the console.

---

## Screenshots

The `pictures/` folder contains the screenshots of the project running
(page with data, after adding, after editing, after deleting, plus a mobile view
and the in-page validation error). See `pictures/README.md`.
Pictures 5 and 6 of the assignment (MongoDB Compass and the Docker terminal) are
taken on the machine that runs Compass and Docker.
