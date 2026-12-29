# EventHub

EventHub helps a campus community discover events, save a spot, and keep track of plans. Organizers can publish and manage events, review bookings, and see a simple activity dashboard.

## Features

- Search and browse events by category, status, and date
- Event detail pages with availability and booking
- Student accounts, booking history, and a personal dashboard
- Admin event and category management, booking review, and dashboard
- Seeded sample events across Technology, Career, Culture, Design, Business, and Wellness

## Project preview

![EventHub event discovery page](./eventhub-preview.png)

## Requirements prompt

The user-perspective requirements contract and observable acceptance criteria are recorded in [REQUIREMENTS_PROMPT.md](./REQUIREMENTS_PROMPT.md).

## Run locally

Needs Node.js 20.6 or newer.

```sh
npm install
cp .env.example .env
# Set a private JWT_SECRET and an ADMIN_PASSWORD in .env.
npm run seed
npm start
```

The API runs at `http://localhost:3000`. To start the web app in another terminal:

```sh
cd client
npm install
npm run dev
```

Open `http://localhost:5173`, create a student account, or log in with the admin email and password configured in `.env`. Running the seed command again adds any missing sample categories and events without duplicating them.

## API and tests

The Express API uses SQLite. Route handlers live in `src/routes`; authentication and admin permissions are enforced by the API. Booking uses an immediate transaction and a partial unique index to prevent overbooking and duplicate active reservations.

```sh
npm test
```
