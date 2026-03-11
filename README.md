# Simple Barbershop Booking App

This is a very simple beginner-friendly web app.

You can:
1. Add services (name + duration)
2. Add barbers (staff members)
3. Book appointments by choosing service, barber, date, and available time slot

## Project file structure

- `index.html` → The page structure (forms, sections, inputs, lists).
- `styles.css` → Basic styling so the app is clean and easy to read.
- `script.js` → App logic (save data, show lists, calculate available time slots, book appointments).
- `package.json` → Project config and npm script for running a local development server.

## How to run the app (step by step)

### Option A (recommended for beginners): use npm
1. Install Node.js (LTS version) from: https://nodejs.org/
2. Open a terminal in this project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000` in your browser.

### Option B (without npm): open directly
1. Go to the project folder.
2. Double-click `index.html`.
3. The app opens in your browser.

## Notes for beginners

- Data is saved in your browser using **localStorage**.
- If you refresh, your data stays.
- If you clear browser storage, the data is removed.
- Working hours are fixed from **09:00 to 17:00**.
- Available slots are shown every **30 minutes**.
- The app prevents overlapping appointments for the same barber.
- The app also blocks duplicate service names and duplicate barber names.
