# Student Registration (SSE3308 Week 11)

React + Cloudflare Workers + D1 + Drizzle ORM

Live site: https://student-api.teyrayaoyao.workers.dev

## Run locally

Requires Node.js LTS. Run all commands from the `my-web-app` folder.

### 1. Install and build the frontend

```
cd frontend
npm install
npm run build
```

### 2. Set up and start the backend

```
cd ../backend
npm install
npx wrangler d1 execute student-db --local --command "CREATE TABLE students (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, course TEXT NOT NULL DEFAULT '');"
npx wrangler dev
```

### 3. Start the frontend in a second terminal

```
cd frontend
npm run dev
```

Open http://localhost:5173
