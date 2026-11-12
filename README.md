# capcinku

Minimal fullstack setup with:
- **Frontend:** React + Vite + Tailwind CSS (`/client`)
- **Backend:** Express + Joi (`/server`)

## Run locally

### 1) Start backend

```bash
cd /home/runner/work/capcinku/capcinku/server
npm install
npm run dev
```

Backend runs on `http://localhost:3000`.

### 2) Start frontend

```bash
cd /home/runner/work/capcinku/capcinku/client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api/*` calls to the backend.

## API endpoints

- `GET /api/health`
- `POST /api/contact`
  - Validates `name`, `email`, and `message` with Joi.
