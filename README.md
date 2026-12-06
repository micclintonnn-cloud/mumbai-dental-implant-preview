# Mumbai Dental Implant Centre — Website + Front-Desk Portal Pitch

An interactive, full-stack concept pitch built for **Mumbai Dental Implant Centre (Chembur East)** featuring three live switchable views in one UI:
1. **Patient Website** — Mobile-first clinic landing page with doctor profiles, cleaned treatment copy, and slot-based appointment booking.
2. **Front-Desk Admin Dashboard** — Working clinic portal where receptionists view incoming requests, filter/search patients, confirm/complete/cancel slots, log walk-ins, and send 1-click WhatsApp confirmations.
3. **Before vs After Pitch** — Visual comparison of their current `grexa.site` page vs. Option 1 (₹35,000) and Option 2 (₹75,000) packages.

## Quick Start (Zero Dependencies Needed)
```bash
node server.js
```
Then open `http://localhost:5000` in your browser.
- Bookings made in **1. Patient Website** persist to `data/appointments.json` and appear immediately inside **2. Front-Desk Dashboard**.

## Deploying a Live Pitch Link for WhatsApp (30 Seconds)
If you want to send a live URL to the doctor without hosting a Node server first:
- Drag and drop the `public/` folder onto **Netlify Drop** (`https://app.netlify.com/drop`) or run `npx vercel --prod public`.
- When hosted statically, the React UI automatically switches to **Static Demo Mode** (persisting test bookings in `localStorage`) so the doctor can still test the booking form and Front-Desk Dashboard live!

## Production Backend Templates (`backends/`)
Once the clinic approves **Option 2**, swap in your preferred production stack:
- `backends/mern-express/server.js` — Express + MongoDB (Mongoose)
- `backends/spring-boot/AppointmentController.java` — Spring Boot 3 JPA REST API
- `backends/php-mysql/appointments.php` + `schema.sql` — PHP 8 PDO + MySQL API
