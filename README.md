# MongoDB CRUD Studio

A clean, production-structured **MongoDB + Mongoose + Express** CRUD REST API paired with an interactive Atlas-inspired **CRUD Studio** dashboard.

## Live Demo

- **Interactive Studio (Browser Sandbox):** https://rht-kr.github.io/MongoDB-CRUD-Application/
- **Portfolio:** https://professional-portfolio-one-mauve.vercel.app

When run locally with MongoDB (`npm start`), the dashboard automatically switches to **Live MongoDB API** mode (`GET/POST /api/users`, `PUT/DELETE /api/users/:id`). On GitHub Pages it runs in **Browser Sandbox** mode using `localStorage` so every CRUD operation and Mongoose query preview works instantly.

## Features

- **Full REST CRUD API:** `GET`, `POST`, `PUT`, `DELETE` endpoints with Mongoose schema validation & duplicate email handling
- **Search, Filters & Sorting:** Filter by role/status, search name/email/city, sort by newest, name, or age
- **Live Mongoose Query Preview:** Shows the exact `User.find(...)`, `User.create(...)`, `findByIdAndUpdate(...)`, and `findByIdAndDelete(...)` call for every action
- **Table & Raw JSON Views:** Toggle between structured table and raw JSON document inspection
- **Export & Seed Scripts:** Export collection to JSON or run `npm run seed` to populate sample users

## Local Setup

```bash
npm install
cp .env.example .env
npm run seed
npm start
```

Open `http://localhost:3000`.
