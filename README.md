# 🎬 CineVerse — Movie Ticket Booking Platform

A full-stack movie ticket booking web application where users can browse now-playing films (powered by TMDB), select seats on an interactive layout, pay securely via Stripe, and receive email confirmations — all wrapped in a sleek, modern UI.

---

## ✨ Features

### 🎥 User-Facing
- **Browse Movies** — Discover currently playing movies fetched from the TMDB API with posters, trailers, ratings, and cast info.
- **Movie Details** — View full movie details including overview, genres, runtime, release date, cast, and embedded YouTube trailers.
- **Interactive Seat Selection** — Pick seats on a visual theater layout with real-time availability.
- **Secure Payments** — Pay via Stripe Checkout with automatic seat release if payment isn't completed within 10 minutes.
- **Booking Confirmation Emails** — Receive an email confirmation (via Nodemailer) after successful payment.
- **My Bookings** — View all past and upcoming bookings.
- **Favorites** — Save movies to a personal favorites list.
- **Authentication** — Sign up / sign in with Clerk (supports OAuth & email).
- **AI Chatbot (CineBot)** — Ask natural language questions about movies, showtimes, and prices — powered by Google Gemini with RAG (Retrieval-Augmented Generation) over live database data.

### 🛠️ Admin Panel
- **Dashboard** — Overview of key stats (total shows, bookings, revenue).
- **Add Shows** — Schedule new shows by searching for TMDB movies, selecting a date/time, and setting a ticket price.
- **List Shows** — View and manage all scheduled shows.
- **List Bookings** — Browse all user bookings with details.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 7, Tailwind CSS 4 |
| **Routing** | React Router DOM 7 |
| **Auth** | Clerk (React + Express SDKs) |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB Atlas (Mongoose 9) |
| **Payments** | Stripe Checkout + Webhooks |
| **Background Jobs** | Inngest (seat-release timer, email sending) |
| **Email** | Nodemailer |
| **Movie Data** | TMDB API |
| **AI Chatbot** | Google Gemini 3.5 Flash (RAG over live DB) |
| **Deployment** | Vercel (both client & server) |

---

## 📁 Project Structure

```
MOVIE_BOOKING/
├── client/                     # React frontend (Vite)
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── assets/             # Images, icons
│   │   ├── components/         # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   ├── FeaturedSection.jsx
│   │   │   ├── TrailerSection.jsx
│   │   │   ├── MovieCard.jsx
│   │   │   ├── DateSelect.jsx
│   │   │   ├── StatsStrip.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── SkeletonCard.jsx
│   │   │   ├── BlurCircle.jsx
│   │   │   └── admin/          # Admin-specific components
│   │   ├── context/            # React Context (AppContext)
│   │   ├── hooks/              # Custom React hooks
│   │   ├── lib/                # Utility functions
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Movies.jsx
│   │   │   ├── MovieDetails.jsx
│   │   │   ├── SeatLayout.jsx
│   │   │   ├── MyBookings.jsx
│   │   │   ├── Favourite.jsx
│   │   │   └── admin/          # Admin pages
│   │   │       ├── Layout.jsx
│   │   │       ├── DashBoard.jsx
│   │   │       ├── AddShows.jsx
│   │   │       ├── ListShows.jsx
│   │   │       └── ListBookings.jsx
│   │   ├── App.jsx             # Root component & routes
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Global styles
│   ├── index.html
│   ├── vite.config.js
│   ├── vercel.json
│   └── package.json
│
├── server/                     # Express backend
│   ├── configs/
│   │   ├── db.js               # MongoDB connection
│   │   └── nodemailer.js       # Email transporter
│   ├── controller/
│   │   ├── showController.js   # Show CRUD & TMDB integration
│   │   ├── bookingController.js# Booking & Stripe session creation
│   │   ├── adminController.js  # Admin-only operations
│   │   ├── userController.js   # User-specific operations
│   │   └── stripeWebhooks.js   # Stripe webhook handler
│   ├── middleware/
│   │   └── auth.js             # Clerk auth middleware
│   ├── models/
│   │   ├── Movie.js            # Movie schema (TMDB data)
│   │   ├── Show.js             # Show schema (schedule + seats)
│   │   ├── User.js             # User schema (synced from Clerk)
│   │   └── booking.js          # Booking schema
│   ├── routes/
│   │   ├── showRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── adminRoutes.js
│   │   └── userRoutes.js
│   ├── inngest/
│   │   └── index.js            # Background functions
│   ├── server.js               # Express app entry point
│   ├── vercel.json
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB Atlas** account (or a local MongoDB instance)
- **Clerk** account — [clerk.com](https://clerk.com)
- **Stripe** account — [stripe.com](https://stripe.com)
- **TMDB** API key — [themoviedb.org](https://www.themoviedb.org/settings/api)
- **Inngest** account (optional for local dev) — [inngest.com](https://www.inngest.com)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/MOVIE_BOOKING.git
cd MOVIE_BOOKING
```

### 2. Set Up the Server

```bash
cd server
npm install
```

Create a `.env` file in `server/`:

```env
MONGODB_URI=your_mongodb_connection_string

CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

INNGEST_EVENT_KEY=your_inngest_event_key
INNGEST_SIGNING_KEY=your_inngest_signing_key

TMDB_API_KEY=your_tmdb_api_bearer_token

STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key
```

Start the development server:

```bash
npm run server
```

The server will run on `http://localhost:3000`.

### 3. Set Up the Client

```bash
cd ../client
npm install
```

Create a `.env` file in `client/`:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_BASE_URL=http://localhost:3000
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/w500
VITE_CURRENCY=₹
```

Start the development server:

```bash
npm run dev
```

The client will run on `http://localhost:5173`.

---

## 🔌 API Routes

### Public Routes

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `GET` | `/api/show/...` | Browse shows & movie data |

### User Routes (Authenticated)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/booking/...` | Create a booking & Stripe session |
| `GET` | `/api/user/...` | User profile & favorites |

### Admin Routes (Authenticated + Admin)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/admin/...` | Admin operations (add shows, etc.) |

### Webhooks

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/stripe` | Stripe payment webhook |
| `POST` | `/api/inngest` | Inngest background function invocations |

---

## ⚙️ Background Jobs (Inngest)

| Function | Trigger | Description |
|---|---|---|
| `sync-user-from-clerk` | `clerk/user.created` | Syncs new Clerk users to MongoDB |
| `delete-user-from-clerk` | `clerk/user.deleted` | Removes deleted users from MongoDB |
| `update-user-from-clerk` | `clerk/user.updated` | Updates user data on profile changes |
| `release-seats-delete-booking` | `app/checkpayment` | Waits 10 min, then releases unpaid seats & deletes the booking |
| `send-booking-confirmation-email` | `app/show.booked` | Sends a confirmation email after successful payment |

---

## 🌐 Deployment

Both the client and server are configured for **Vercel** deployment.

### Server
```bash
cd server
vercel --prod
```

### Client
```bash
cd client
vercel --prod
```

> **Note:** Make sure to configure all environment variables in the Vercel dashboard for both deployments. Also set the `CLIENT_URL` env variable on the server to your deployed client URL for CORS.

---

## 📄 License

This project is licensed under the [ISC License](https://opensource.org/licenses/ISC).
