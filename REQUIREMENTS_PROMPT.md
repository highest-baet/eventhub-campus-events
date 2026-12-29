# EventHub requirements contract

## User-facing prompt

Build EventHub, an English-language campus event and workshop booking application. Students need one place to discover useful and social campus events, understand whether a place is available, and keep track of their bookings. Event organizers need to publish events and manage reservations.

As a visitor or student, I want to browse events, search by title, filter by category or status, and sort by date so that I can find an event that interests me. I want each event page to show its description, date, time, location, category, capacity, and remaining places. I want to create an account or log in, reserve a place on an open event, see my bookings and dashboard, and cancel my own booking. If I am not signed in, the app should take me to sign-in before booking and return me to the event afterward.

As an administrator, I want to create, edit, and manage events and categories, review bookings, confirm pending bookings, and see an overview of event and booking activity. The API must enforce administrator permissions even if a user bypasses the interface.

The app must explain invalid or unsuccessful actions clearly. It must reject invalid email addresses, weak or oversized passwords, invalid dates and times, invalid capacity, duplicate active bookings, attempts to book a full or unavailable event, and unauthorized actions. If two students request the final seat at once, at most one booking may succeed. Cancelling a booking must restore the place to availability. A booking must not be hard-deleted, and an event with bookings must not be deleted.

Use a Vue 3 single-page application with Pinia, an Express REST API, and SQLite persistence. Keep the interface and documentation in English. Save users, event and category details, and booking status in SQLite; never store a plain-text password.

## Observable acceptance criteria

1. The public event list loads from the API and displays event dates, categories, status, location, and available places.
2. Searching by title, selecting a category or status, and changing date sort update the displayed event list.
3. A student can register and log in. Duplicate email registration is rejected, and passwords shorter than eight characters are rejected.
4. A student can book an open event once. A second active booking for the same event is rejected.
5. With one place remaining, simultaneous booking requests result in one success and one capacity conflict. The availability shown by the API reflects the successful booking.
6. A student can cancel their booking; the event's available-place count increases. An administrator can confirm pending bookings.
7. An administrator can create and edit events and categories. Invalid event data receives a clear API error. Event deletion is rejected when bookings exist.
8. Students cannot use administrator-only endpoints. Authentication and role checks are enforced by the API.
9. Data is stored in the configured SQLite file so it remains available after a browser reload or API restart.
10. The app can be installed, seeded, started, and tested using the commands documented in `README.md`.

## Follow-up scope adjustment

After the initial app was running, the project was asked to feel more engaging and realistic. The event catalog was expanded with repeatable sample data, and the discovery, detail, booking, dashboard, and organizer screens were visually upgraded without changing the core API workflow.

## Required stack

- Vue 3 SPA, Vue Router, and Pinia
- Express REST API
- SQLite via `better-sqlite3`
- Axios for client API requests
