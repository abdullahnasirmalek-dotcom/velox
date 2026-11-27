# Velox

Velox is a full-stack speed-reading app. It lets you build a personal reading
library and read with a Rapid Serial Visual Presentation (RSVP) reader, which
shows text one word at a time.

## Features

- Register and sign in to a personal account.
- Add text by pasting it or uploading a `.txt`, `.md`, `.pdf`, or `.epub` file.
- Search and manage saved reading material.
- Adjust reading speed in words per minute, control playback, and skip through
  text.
- Save reading progress and personalize reader preferences.
- View reading activity and account statistics.

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Database:** MongoDB with Mongoose

## Requirements

- Node.js and npm
- A MongoDB instance, local or hosted

## Setup

Install dependencies from the project root:

```bash
npm install
npm install --prefix Backend
npm install --prefix Frontend
```

Create `Backend/.env` with the following settings:

```dotenv
PORT=5500
MONGO_URI=mongodb://127.0.0.1:27017/velox
JWT_SECRET_KEY=replace-with-a-long-random-secret
FRONTEND_ORIGIN=http://localhost:5173
```

Update `MONGO_URI` if you use a hosted MongoDB database. `FRONTEND_ORIGIN` must
match the origin serving the frontend. Vite uses `http://localhost:5173` by
default; if you use another port, update this setting. The frontend currently
connects to the API at `http://localhost:5500`.

Keep secrets in `Backend/.env`, not in frontend files. In particular,
`JWT_SECRET_KEY` must remain private and must never be exposed to the browser.

## Run locally

Start the backend and frontend together from the project root:

```bash
npm run dev
```

By default, the frontend is available at `http://localhost:5173` and the API at
`http://localhost:5500`.

## Available scripts

Run these commands from the project root:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the frontend and backend in development mode |
| `npm run type-check` | Type-check the frontend and backend |
| `npm run build --prefix Frontend` | Build the frontend for production |
| `npm run lint --prefix Frontend` | Lint the frontend |
| `npm run build --prefix Backend` | Compile the backend TypeScript |

## API overview

The backend exposes these route groups:

- `/api/auth` — registration, login, token verification, and logout
- `/api/text` — create, list, retrieve, update, and delete reading material
- `/api/progress` — retrieve and update reading progress
- `/api/dashboard` — account overview, statistics, and reader preferences

Reading-library, progress, and dashboard endpoints require authentication.
