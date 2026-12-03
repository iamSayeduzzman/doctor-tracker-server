# Doctor Tracker API (Backend)

RESTful API built with Node.js, Express, and MongoDB Atlas for the **CareGuideBD Doctor Tracker** application.

## Live Deployment
- **API Base URL:** [https://doctor-tracker-server-1vvv.onrender.com/api](https://doctor-tracker-server-1vvv.onrender.com/api)
- **Frontend App:** [https://doctor-tracker-client-inky.vercel.app](https://doctor-tracker-client-inky.vercel.app)

## Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ODM:** MongoDB Atlas, Mongoose
- **Authentication & Validation:** JWT (JSON Web Tokens), bcryptjs, Zod
- **Security & Utilities:** CORS, Morgan, dotenv

## Key API Endpoints
- `POST /api/auth/login` — Authenticate admin user and issue JWT
- `GET /api/dashboard/stats` — Aggregated KPI metrics, patients per doctor, date-wise visits, and condition distribution
- `GET / POST /api/doctors` — List doctors with search, specialization filter, and pagination; create new doctor
- `GET / DELETE /api/doctors/:id` — Fetch doctor profile with assigned patients; cascade delete doctor and associated patients
- `GET / POST /api/patients` — List patients with search, doctor, and date filters; create patient record
- `PUT / DELETE /api/patients/:id` — Update or remove patient records

## Demo Admin Credentials
- **Email:** `admin@careguidebd.com`
- **Password:** `password123`

## Local Setup
1. Run `npm install`
2. Create `.env` with `PORT`, `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`
3. Run `npm run dev`