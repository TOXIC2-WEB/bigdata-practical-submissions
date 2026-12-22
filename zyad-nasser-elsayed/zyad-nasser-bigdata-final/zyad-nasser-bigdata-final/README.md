# Nova Store — Big Data Practical Exam

A responsive product-management website built with HTML, CSS, JavaScript, Node.js, Express, MongoDB and Docker.

## Features
- Show products stored in MongoDB.
- Add products using a POST request.
- Edit products using a PATCH request.
- Delete products using a DELETE request.
- Server-side validation (400), wrong ID (400), and missing item (404).
- MongoDB persistent Docker volume and automatic starter data.
- Responsive layout for desktop and mobile.

## Run with Docker
Make sure Docker Desktop is running, then open a terminal in this folder and run:

```bash
docker compose up --build
```

Open `http://localhost:3000`.

To stop the containers, press `Ctrl+C`, then run:

```bash
docker compose down
```

Data remains saved in the Docker volume. To remove containers and the saved database volume:

```bash
docker compose down -v
```

## API endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| POST | `/api/products` | Add a product |
| PATCH | `/api/products/:id` | Edit a product |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/health` | Check server/database status |

## Submission screenshots
Save the six required screenshots in the `pictures` folder:
1. Product list page.
2. Page after adding an item.
3. Page after editing an item.
4. Page after deleting an item.
5. MongoDB data in MongoDB Compass.
6. Terminal showing successful `docker compose up --build`.

The `.env` file is intentionally excluded from Git by `.gitignore`, as required.
