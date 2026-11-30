# Mini Trips

Build a mobile-first web app called 'Mini Trips' with React, TypeScript and Tailwind.

Backend: use my already-connected Supabase project and its EXISTING tables. Do NOT create or alter any tables, and do NOT enable Lovable Cloud.

Existing schema:

- profiles(id uuid = auth user id, full_name text, role 'passenger'|'driver', created_at)

- trips(id, driver_id -> profiles.id, from_city, to_city, depart_at timestamptz, seats_total int, price numeric, notes, status 'open'|'cancelled'|'done', created_at)

- bookings(id, trip_id -> trips.id, passenger_id -> profiles.id, seats int, created_at)

Row Level Security is already enabled with policies, so use the logged-in user's session and the anon key only.

Build now:

1. Email + password sign up (with full name) and login, logout.

2. Protected routes: redirect to login if signed out.

3. A bottom tab bar: Trips, Publish, My bookings, Profile (pages can be placeholders except Trips).

4. Trips page: list upcoming trips from the trips table ordered by depart_at (from, to, date/time, price, seats).

Keep the UI simple with large touch targets and safe-area padding for phones. No extra features.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8acfc6f1-27ce-435c-8a6a-dacf634b9b72).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
