# Task Tracker

A small task website built with HTML, CSS, JavaScript, Node.js, Express and MongoDB. Each task has a title, description, category and status.

## Run with Docker

Install Docker Desktop and start it. From this folder run

```sh
docker compose up --build
```

Open http://localhost:3000. Compose starts the website and MongoDB and stores database files in a named volume. The application creates sample tasks on first startup when the collection is empty.

To stop the services, press Ctrl+C and run `docker compose down`. The named volume remains available for the next startup.

## Environment

The included `.env.example` lists the optional local settings. Copy it to `.env` when running Node.js directly. Docker Compose also reads `.env` when present. The container uses the MongoDB service name for its connection.

## Run without Docker

Start a local MongoDB instance, then run

```sh
npm ci
npm start
```

Open http://localhost:3000. Run `npm run seed` to initialize sample data separately if needed.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/health | Check the database connection |
| GET | /api/items | List tasks |
| POST | /api/items | Add a task |
| PATCH | /api/items/:id | Edit a task |
| DELETE | /api/items/:id | Delete a task |

POST requires nonempty title, description, category and status strings. PATCH accepts one or more of these fields. Invalid IDs and missing required fields return 400. A valid ID with no matching task returns 404.

The project excludes `node_modules` and `.env` from Git. Use `.env.example` as the settings template.