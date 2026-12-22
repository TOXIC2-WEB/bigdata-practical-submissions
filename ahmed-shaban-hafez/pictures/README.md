# Pictures

The assignment asks for 6 pictures of the project running.

| # | What it shows | File | Status |
| --- | --- | --- | --- |
| 1 | the page with the data | `1-page-with-data.png` | done |
| 2 | after adding an item | `2-after-adding.png` | done |
| 3 | after editing an item | `3-after-editing.png` | done |
| 4 | after deleting an item | `4-after-deleting.png` | done |
| 5 | the data in MongoDB Compass | `5-mongodb-compass.png` | **to take** |
| 6 | the terminal after `docker compose up --build` | `6-docker-compose-up.png` | **to take** |

Two extra pictures:

* `extra-validation-error.png` — the 400 error message shown inside the page when a field is empty.
* `extra-mobile-view.png` — the page on a phone screen (390 px wide).

## How to take picture 5 (Compass)

1. Run the project with Docker (`docker compose up --build`) or locally (`npm start`).
2. Open MongoDB Compass and connect to `mongodb://localhost:27017`.
3. Open the database `pitch_booking` and the collection `pitches`.
4. Take the screenshot.

## How to take picture 6 (Docker terminal)

1. Open a terminal in this project folder.
2. Run `docker compose up --build` and wait until you see `Server running on http://localhost:3000`.
3. Take the screenshot of the terminal.
