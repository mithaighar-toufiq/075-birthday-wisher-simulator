# #075 — Birthday Wisher Simulator (Intermediate)

Track birthdays and rehearse wishes — a simulator that never sends anything.

## Simulation notice
“Simulate send” only writes an entry to the on-page log. **No real SMS, email or WhatsApp message is sent, ever.** Copy the preview text and send it yourself in your own app.

## Features
- **Contacts CRUD**: name, date of birth, relation; add, edit, delete; persisted in `localStorage`.
- **Upcoming list** sorted by days until the next birthday, with TODAY / this-week badges and the age they will turn.
- Correct date maths, including Feb 29 birthdays (celebrated Feb 28 in non-leap years).
- **Message templates** (warm, playful, formal, or write your own) with `{name}` and `{age}` placeholders and a live preview per contact.
- **Simulated send log**: simulate a wish for one contact or all of today's birthdays; every entry is stamped SIMULATED with a timestamp.
- Sample contacts (one birthday today, one in 3 days) so you can see it work immediately; validation and empty states throughout.

## How to run
Open `index.html` in any modern browser (`file://` works). No server, build step or internet needed.

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript. No CDN, external assets or APIs. Contacts and log stay in your browser's `localStorage`.

## Honest limits
- No real sending, scheduling or notifications — it cannot remind you when the page is closed.
- Ages/dates use your device's local timezone and clock.
- One template applies to everyone at a time; per-contact templates are not stored.

Built by MITHAIGHAR TOUFIQ
