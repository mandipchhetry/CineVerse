# CineVerse — Movie Ticket Booking System (Complete Interview Guide)

## 1. Project Overview (Elevator Pitch)

> **CineVerse** is a full-stack movie ticket booking web application. Users can browse currently-showing movies, view movie details & trailers, select seats on an interactive seat map, pay via **Stripe**, and receive a confirmation email. Admins can manage shows and view analytics through a protected admin dashboard.

**Key talking points:**
- MERN-stack variant: **MongoDB + Express.js + React (Vite) + Node.js**
- Authentication via **Clerk** (third-party auth provider)
- Payment via **Stripe Checkout** with webhook-based confirmation
- Background jobs via **Inngest** (user sync, payment timeout, confirmation email)
- AI-powered Movie Assistant (CineBot) via **Google Gemini API** for answering queries
- Movie data from **TMDB API** (The Movie Database)
- Deployed on **Vercel** (both client & server)

---

## 2. Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend - React + Vite"
        A["Browser (React SPA)"]
    end

    subgraph "Backend - Express.js"
        B["Express Server"]
        C["Clerk Middleware"]
        D["Routes & Controllers"]
        E["Inngest Functions"]
    end

    subgraph "External Services"
        F["MongoDB Atlas"]
        G["Clerk Auth"]
        H["Stripe Payments"]
        I["TMDB API"]
        J["Brevo SMTP"]
        K["Gemini API"]
    end

    A -- "API calls with JWT" --> B
    B --> C --> D
    D --> F
    D --> I
    D --> H
    D -- "RAG Queries" --> K
    B --> E
    E --> F
    E --> J
    G -- "Webhooks via Inngest" --> E
    H -- "Webhooks" --> B
```

---

## 3. Tech Stack Deep Dive

| Layer | Technology | Why It's Used |
|-------|-----------|---------------|
| **Frontend** | React 19 + Vite 7 | SPA with fast HMR, modern JSX |
| **Styling** | Tailwind CSS v4 | Utility-first CSS, rapid UI dev |
| **Auth (Client)** | `@clerk/clerk-react` | Pre-built sign-in UI, user management |
| **Auth (Server)** | `@clerk/express` | JWT verification middleware |
| **Backend** | Express 5 (Node.js) | REST API server |
| **Database** | MongoDB via Mongoose 9 | Document-oriented, flexible schema |
| **Payments** | Stripe Checkout + Webhooks | PCI-compliant payment processing |
| **Background Jobs** | Inngest | Event-driven serverless functions |
| **Email** | Nodemailer + Brevo SMTP | Transactional booking confirmation emails |
| **AI Assistant** | Google Gemini API | Chatbot for answering movie and showtime queries (gemini-3.5-flash) |
| **Movie Data** | TMDB API | Real-time "now playing" movie data |
| **Icons** | Lucide React | Lightweight icon library |
| **Video Player** | react-player | YouTube trailer embedding |
| **Notifications** | react-hot-toast | User-facing toast messages |
| **Deployment** | Vercel | Serverless hosting for both client & server |

---

## 4. Folder Structure Explained

### 4.1 Server (`/server`)

```
server/
├── server.js                  ← Entry point: Express app setup
├── .env                       ← Environment variables (secrets)
├── package.json               ← Dependencies & scripts
├── vercel.json                ← Vercel deployment config
├── configs/
│   ├── db.js                  ← MongoDB connection
│   └── nodemailer.js          ← Email transporter setup
├── models/
│   ├── User.js                ← User schema
│   ├── Movie.js               ← Movie schema
│   ├── Show.js                ← Show (screening) schema
│   └── booking.js             ← Booking schema
├── middleware/
│   └── auth.js                ← Admin authorization middleware
├── controller/
│   ├── userController.js      ← User bookings & favorites
│   ├── adminController.js     ← Dashboard, list shows/bookings
│   ├── showController.js      ← TMDB fetch, add/get shows
│   ├── bookingController.js   ← Create booking, seat availability
│   └── stripeWebhooks.js      ← Stripe payment webhook handler
├── routes/
│   ├── userRoutes.js          ← /api/user/*
│   ├── adminRoutes.js         ← /api/admin/*
│   ├── showRoutes.js          ← /api/show/*
│   ├── bookingRoutes.js       ← /api/booking/*
│   └── chatRoutes.js          ← /api/chat/*
├── inngest/
│   └── index.js               ← Background functions (user sync, payment check, email)
└── aiservice/
    ├── chatbot.js             ← AI Chatbot logic using Gemini API
    └── prompt.js              ← System prompt for the CineBot
```

### 4.2 Client (`/client`)

```
client/
├── index.html                 ← HTML entry with SEO meta tags
├── vite.config.js             ← Vite + React + Tailwind plugin
├── .env                       ← Client env vars (VITE_ prefix)
├── package.json               ← Dependencies
├── vercel.json                ← Vercel deployment config
└── src/
    ├── main.jsx               ← React root: ClerkProvider + BrowserRouter + AppProvider
    ├── App.jsx                ← Route definitions
    ├── index.css              ← Global styles (Plus Jakarta Sans font, Tailwind, custom theme, animations)
    ├── context/
    │   └── AppContext.jsx     ← Global state: user, shows, favorites, admin check
    ├── hooks/
    │   └── useScrollReveal.js ← Intersection Observer hook for scroll-triggered animations
    ├── pages/
    │   ├── Home.jsx           ← Landing page (Hero + Stats + Featured + Trailers)
    │   ├── Movies.jsx         ← All movies grid with search bar & genre filters
    │   ├── MovieDetails.jsx   ← Movie info, cast, trailer, date picker, share button
    │   ├── SeatLayout.jsx     ← Seat selection with tiers, curved screen, floating summary
    │   ├── MyBookings.jsx     ← User's booking history
    │   ├── Favourite.jsx      ← User's favorited movies with polished empty state
    │   └── admin/
    │       ├── Layout.jsx     ← Admin shell (sidebar + outlet)
    │       ├── DashBoard.jsx  ← Admin stats (bookings, revenue, users)
    │       ├── AddShows.jsx   ← Pick TMDB movie, set dates/times/price
    │       ├── ListShows.jsx  ← Table of active shows
    │       └── ListBookings.jsx ← Table of all bookings
    ├── components/
    │   ├── Navbar.jsx         ← Scroll-aware navbar with text logo & active link indicators
    │   ├── HeroSection.jsx    ← Dynamic hero with Ken Burns zoom & floating particles
    │   ├── FeaturedSection.jsx← "Now Showing" with genre filter pills & scroll-reveal
    │   ├── TrailerSection.jsx ← Dynamic trailer carousel from show data
    │   ├── StatsStrip.jsx     ← Animated counting stats strip (movies, users, theaters)
    │   ├── MovieCard.jsx      ← Poster-style card with genre badges & hover overlay
    │   ├── SkeletonCard.jsx   ← Shimmer loading placeholder card
    │   ├── DateSelect.jsx     ← Date picker for show selection
    │   ├── Footer.jsx         ← Site footer with social icons & 3-column layout
    │   ├── BlurCircle.jsx     ← Animated decorative floating blurred circle
    │   ├── Loading.jsx        ← Branded loading screen with logo & glow spinner
    │   ├── ChatWidget.jsx     ← Floating AI chatbot widget with animated UI
    │   └── admin/
    │       ├── AdminNavbar.jsx   ← (Empty placeholder)
    │       ├── AdminSideBar.jsx  ← Sidebar navigation
    │       └── Title.jsx         ← Section title component
    └── lib/
        ├── dateFormat.js      ← "Mon, June 25, 10:30 AM" formatter
        ├── isoTimeFormat.js   ← "10:30 AM" from ISO string
        ├── timeformat.js      ← "2h 8m" from minutes
        └── kConverter.js      ← "4.5k" from numbers
```

---

## 5. Complete Code Walkthrough — File by File

---

### 5.1 SERVER ENTRY POINT

#### [server.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/server.js)

```
This is the starting point of the entire backend.
```

**Line-by-line explanation:**

| Lines | What It Does |
|-------|-------------|
| 1-11 | **Imports**: Express, CORS, dotenv (env vars), Clerk middleware, DB connection, Inngest, all routers, Stripe webhook handler |
| 13-14 | Creates Express app and sets port 3000 |
| 24 | **Stripe webhook route** — MUST come before `express.json()` because Stripe needs the **raw body** (not parsed JSON) to verify the webhook signature. This is a critical order dependency. Uses `express.raw({type:'application/json'})` middleware. |
| 26-31 | **CORS setup** — Allows requests from `localhost:5173` (dev) and the deployed client URL. `.filter(Boolean)` removes `undefined` if `CLIENT_URL` env var is not set. |
| 32 | `express.json()` — Parses JSON request bodies for all other routes |
| 33 | `clerkMiddleware()` — Attaches `req.auth()` to every request (extracts JWT from `Authorization` header) |
| 35 | `await connectDB()` — Connects to MongoDB (uses top-level await, enabled by `"type": "module"` in package.json) |
| 39 | Health check route: `GET /` returns "Server is Live!" |
| 40 | **Inngest serve route** — Exposes `/api/inngest` endpoint that Inngest's cloud service calls to execute background functions |
| 41-45 | Mounts all routers at their respective prefixes (including `/api/chat`) |
| 47-50 | Starts listening on port 3000 and exports the Express app for Vercel serverless functions |

> [!IMPORTANT]
> **Interview Q: Why is the Stripe webhook route placed BEFORE `express.json()`?**
> A: Stripe requires the **raw request body** to verify the webhook signature using HMAC. If `express.json()` parses it first, the raw bytes are lost and signature verification fails. That's why we use `express.raw({type:'application/json'})` specifically for the Stripe route.

---

### 5.2 DATABASE & CONFIG

#### [configs/db.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/configs/db.js)

- Uses `mongoose.connect()` with the MongoDB Atlas connection string from `.env`
- Connects to a database called `quickshow`
- If connection fails, logs the error and exits the process with `process.exit(1)` (non-zero = error)

#### [configs/nodemailer.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/configs/nodemailer.js)

- Creates a **Nodemailer transporter** using **Brevo SMTP** (`smtp-relay.brevo.com` on port 587)
- Exports a `sendEmail({ to, subject, body })` function that sends HTML emails
- Used by Inngest to send booking confirmation emails

---

### 5.3 MONGOOSE MODELS (Database Schemas)

#### [models/User.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/models/User.js)

```js
{
    _id: String,       // Clerk user ID (e.g., "user_abc123") — NOT auto-generated!
    name: String,      // "Srijan Swapnil"
    email: String,     // "srijan@example.com"
    image: String,     // Profile picture URL from Clerk
}
```

> **Key point:** `_id` is a **String** (Clerk's user ID), not MongoDB's default ObjectId. This keeps the user record in sync with Clerk.

#### [models/Movie.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/models/Movie.js)

```js
{
    _id: String,             // TMDB movie ID (e.g., "550")
    title: String,           // "Fight Club"
    overview: String,        // Plot summary
    poster_path: String,     // "/path.jpg" (appended to TMDB image base URL)
    backdrop_path: String,   // Background image path
    release_date: String,    // "2024-12-25"
    original_language: String,
    tagline: String,
    genres: Array,           // [{ id: 28, name: "Action" }]
    casts: Array,            // [{ name: "Brad Pitt", profile_path: "/..." }]
    vote_average: Number,    // 8.4
    runtime: Number,         // 139 (minutes)
    trailerKey: String,      // YouTube video key for trailer
    timestamps: true         // Adds createdAt, updatedAt
}
```

> **Key point:** `_id` is the TMDB movie ID (String), so the same movie is never duplicated. Movie data is fetched from TMDB only once and then stored locally.

#### [models/Show.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/models/Show.js)

```js
{
    movie: String (ref: "Movie"),  // References Movie._id
    showDateTime: Date,            // When the show starts
    showPrice: Number,             // Ticket price per seat
    occupiedSeats: Object,         // { "A1": "user_123", "B3": "user_456" }
    timestamps: true
}
```

**Important details:**
- `occupiedSeats` is an **Object** (not an Array). Keys are seat IDs (e.g., "A1"), values are user IDs who booked them
- `{ minimize: false }` — tells Mongoose to store empty objects `{}` instead of removing them
- **Two indexes** are created for performance:
  - `showDateTime: 1` — for filtering future shows
  - `{ movie: 1, showDateTime: 1 }` — compound index for finding shows of a specific movie

> **Interview Q: Why use an Object for occupiedSeats instead of an Array?**
> A: An Object allows O(1) lookup by seat ID. We can quickly check if `occupiedSeats["A3"]` exists, and we can store who booked each seat. With an array, we'd need O(n) search.

#### [models/booking.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/models/booking.js)

```js
{
    user: String (ref: "User"),    // Who booked
    show: String (ref: "Show"),    // Which show
    amount: Number,                // Total price (price × seat count)
    bookedSeats: Array,            // ["A1", "A2", "A3"]
    isPaid: Boolean (default: false), // Payment status
    paymentLink: String,           // Stripe Checkout URL
    timestamps: true
}
```

> **Key point:** `isPaid` defaults to `false`. It's set to `true` only when the Stripe webhook confirms payment success. This is the **source of truth** for payment status.

---

### 5.4 MIDDLEWARE

#### [middleware/auth.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/middleware/auth.js) — `protectAdmin`

**Purpose:** Protects admin-only routes. Only users with `role: "admin"` in Clerk's `privateMetadata` can access them.

**Flow:**
1. Check if `req.auth().userId` exists (user is logged in)
2. Fetch full user from Clerk API using `clerkClient.users.getUser(userId)`
3. Check `user.privateMetadata.role === "admin"`
4. If admin → call `next()` (proceed to controller)
5. If not → return 401/403 error

> **Interview Q: How do you make a user an admin?**
> A: Go to the Clerk Dashboard → Users → select user → set `privateMetadata` to `{ "role": "admin" }`. This is done manually in Clerk's dashboard, not through the app UI. `privateMetadata` is never exposed to the client.

---

### 5.5 CONTROLLERS (Business Logic)

#### [controller/showController.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/controller/showController.js)

**4 functions:**

**1. `getNowPlayingMovies`** — Admin fetches TMDB "now playing" movies
- Has an **in-memory cache** with 30-minute TTL to avoid hitting TMDB rate limits
- Returns cached data if cache is still valid
- Uses `Bearer` token for TMDB API authentication

**2. `addShow`** — Admin creates show screenings
- Receives: `movieId`, `showsInput` (array of {date, time[]}), `showPrice`
- First checks if movie already exists in our DB
- If NOT: calls 3 TMDB APIs **in parallel** using `Promise.all()`:
  - Movie details (`/movie/{id}`)
  - Movie credits (`/movie/{id}/credits`) — for cast
  - Movie videos (`/movie/{id}/videos`) — for trailer
- Saves movie to DB with all details + trailer YouTube key
- Creates show documents using `Show.insertMany()` (bulk insert) — one per date+time combination

> **Interview Q: Why use `Promise.all()` for TMDB API calls?**
> A: The 3 API calls are independent of each other, so running them in parallel saves time. Instead of 3 sequential calls (~900ms), we wait for the slowest one (~300ms).

**3. `getShows`** — Public: returns list of unique movies that have upcoming shows
- Finds all shows with `showDateTime >= now`
- Uses a `Map` to deduplicate movies (multiple shows can reference the same movie)
- Returns unique movie objects

**4. `getShow`** — Public: returns a specific movie + its grouped show times
- Finds all future shows for a given `movieId`
- Groups shows by date into an object: `{ "2026-06-25": [{ time, showId }, ...] }`
- This structure drives the date picker and time selector on the frontend

---

#### [controller/bookingController.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/controller/bookingController.js)

**2 functions:**

**1. `createBooking`** — THE CORE BOOKING FLOW

This is the most complex function. Here's the step-by-step:

```
Step 1: Extract userId from JWT, showId + selectedSeats from request body
Step 2: Check seat availability (call checkSeatsAvailability helper)
Step 3: If any seat is taken → return error
Step 4: Get show data with movie info (for title in Stripe)
Step 5: Create booking in DB (isPaid = false)
Step 6: Mark seats as occupied in the Show document
Step 7: Create Stripe Checkout Session with:
        - Movie title as product name
        - Total amount (price × seats)
        - Success URL → /loading/my-bookings
        - Cancel URL → /my-bookings
        - Booking ID in metadata
        - 30-minute expiry
Step 8: Save Stripe payment link to booking
Step 9: Trigger Inngest "app/checkpayment" event (to auto-release seats after 10 min)
Step 10: Return Stripe Checkout URL to frontend
```

**`checkSeatsAvailability` (helper):**
- Fetches show, checks if ANY selected seat exists in `occupiedSeats`
- Uses `.some()` — returns `false` (unavailable) if even one seat is taken

> [!IMPORTANT]
> **Interview Q: What happens if a user doesn't pay?**
> A: When a booking is created, an Inngest event is fired. After 10 minutes, the `releaseSeatsAndBooking` function checks if `isPaid` is still `false`. If so, it removes the seats from `occupiedSeats` and deletes the booking. This prevents seats from being permanently locked by unpaid bookings.

**2. `getOccupiedSeats`** — Returns list of occupied seat IDs for a given show
- Used by the seat layout to show which seats are already taken

---

#### [controller/stripeWebhooks.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/controller/stripeWebhooks.js)

**Handles Stripe webhook events:**

1. **Verifies signature** using `stripe.webhooks.constructEvent()` — prevents forged webhook calls
2. Listens for `payment_intent.succeeded` event
3. Retrieves the Checkout Session from the payment intent
4. Extracts `bookingId` from session metadata
5. Updates the booking: `isPaid = true`, clears `paymentLink`
6. Fires Inngest event `app/show.booked` to send confirmation email

> **Interview Q: Why use webhooks instead of checking payment status on the success URL?**
> A: The success URL redirect can fail (user closes browser, network issue). Webhooks are server-to-server and guaranteed by Stripe. They are the **reliable** way to confirm payment. The success URL is just for UX.

---

#### [controller/userController.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/controller/userController.js)

**3 functions:**

1. **`getUserBookings`** — Fetches all bookings for the logged-in user
   - Uses `.populate()` to get show details, and nested populate to get movie details
   - Sorted by newest first (`createdAt: -1`)

2. **`updateFavorite`** — Toggles a movie in the user's favorites
   - Favorites stored in **Clerk's `privateMetadata`** (not in MongoDB)
   - If movie is already in favorites → removes it (toggle off)
   - If movie is not in favorites → adds it (toggle on)
   - Uses `clerkClient.users.updateUserMetadata()` to persist

3. **`getFavorites`** — Returns user's favorite movies
   - Reads favorites array from Clerk `privateMetadata`
   - Uses `Movie.find({ _id: { $in: favorites } })` to get full movie documents

> **Interview Q: Why store favorites in Clerk's privateMetadata instead of MongoDB?**
> A: Since user data is already managed by Clerk, storing small metadata there keeps things simple and avoids syncing issues. `privateMetadata` is only accessible server-side, so it's secure.

---

#### [controller/adminController.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/controller/adminController.js)

**4 functions:**

1. **`isAdmin`** — Simple check (if middleware passes, user is admin) → returns `{ success: true, isAdmin: true }`
2. **`getDashboardData`** — Returns total bookings (paid only), total revenue (sum of amounts), active shows (future), total users
3. **`getAllShows`** — Returns all future shows with movie details
4. **`getAllBookings`** — Returns all bookings with user + show + movie details (nested populate)

---

### 5.6 ROUTES

| File | Prefix | Routes |
|------|--------|--------|
| [showRoutes.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/routes/showRoutes.js) | `/api/show` | `GET /now-playing` (admin), `POST /add` (admin), `GET /all` (public), `GET /:movieId` (public) |
| [bookingRoutes.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/routes/bookingRoutes.js) | `/api/booking` | `POST /create`, `GET /seats/:showId` |
| [adminRoutes.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/routes/adminRoutes.js) | `/api/admin` | `GET /is-admin`, `GET /dashboard`, `GET /all-shows`, `GET /all-bookings` (all protected) |
| [userRoutes.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/routes/userRoutes.js) | `/api/user` | `GET /bookings`, `POST /update-favorite`, `GET /favorites` |
| [chatRoutes.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/routes/chatRoutes.js) | `/api/chat` | `POST /` (public, AI chat endpoint) |

---

### 5.7 INNGEST — Background Functions

#### [inngest/index.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/inngest/index.js)

**5 background functions:**

**1. `syncUserCreation`** — Triggered by `clerk/user.created`
- When a user signs up on Clerk, this creates a corresponding document in MongoDB
- Extracts: id, name, email, image from the Clerk webhook event

**2. `syncUserDeletion`** — Triggered by `clerk/user.deleted`
- Deletes the user from MongoDB when deleted from Clerk

**3. `syncUserUpdation`** — Triggered by `clerk/user.updated`
- Updates user data in MongoDB when profile changes in Clerk
- Uses `upsert: true` — creates if not exists

**4. `releaseSeatsAndBooking`** — Triggered by `app/checkpayment`
- **Waits 10 minutes** using `step.sleepUntil()`
- Then checks if booking is still unpaid
- If unpaid: removes seats from show's `occupiedSeats` and **deletes the booking**
- This is the **automatic cleanup mechanism** for abandoned payments

**5. `sendBookingConfirmationEmail`** — Triggered by `app/show.booked`
- Fetches full booking data with show, movie, and user details
- Sends an HTML email with movie title, date, time using the `sendEmail` helper
- Signed as "CineVerse Team"

> [!IMPORTANT]
> **Interview Q: What is Inngest and why use it?**
> A: Inngest is a serverless event-driven workflow engine. Instead of managing cron jobs or message queues ourselves, we fire events and Inngest handles execution, retries, and scheduling. It's perfect for: (1) Syncing Clerk users to our DB, (2) Delayed seat release after 10 min, (3) Sending confirmation emails asynchronously.

---

### 5.8 AI SERVICE (CineBot)

#### [aiservice/chatbot.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/aiservice/chatbot.js)

**Handles the core AI logic using Google Gemini API:**
- Uses the `gemini-3.5-flash` model for fast and concise answers.
- Implements **RAG (Retrieval-Augmented Generation)**:
  - Fetches upcoming shows, movies, prices, and available seats from MongoDB.
  - Maintains a 5-minute in-memory cache (`contextCache`) to avoid querying the DB on every message.
  - Formats this real-time data into a context string.
- Passes the system prompt, movie context, chat history (last 10 messages), and the user's new message to Gemini.
- Returns the generated response back to the client.

#### [aiservice/prompt.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/aiservice/prompt.js)

**The System Instruction for Gemini:**
- Defines the persona ("CineBot", friendly movie assistant).
- Enforces strict rules: only answer based on provided data, do not invent showtimes, keep answers short (2-4 sentences), and politely decline booking requests since it cannot execute them.

---

### 5.9 CLIENT — ENTRY POINT & GLOBAL STATE

#### [main.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/main.jsx)

```
Provider nesting order (outside → inside):
ClerkProvider → BrowserRouter → AppProvider → App
```

- **ClerkProvider** — Wraps the entire app with Clerk auth context. Reads publishable key from env.
- **BrowserRouter** — Enables React Router for client-side routing.
- **AppProvider** — Custom context for global state.

> **Interview Q: Why is ClerkProvider the outermost provider?**
> A: Because AppProvider and other components need access to Clerk's `useAuth()` and `useUser()` hooks. Those hooks only work inside `ClerkProvider`. BrowserRouter is inside Clerk because our AppProvider uses `useNavigate()` which requires Router context.

#### [context/AppContext.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/context/AppContext.jsx)

**Global state managed:**
- `isAdmin` — Whether current user is an admin
- `shows` — All available movies (from `/api/show/all`)
- `favoriteMovies` — User's favorited movies

**Functions exposed:**
- `fetchIsAdmin()` — Calls `/api/admin/is-admin`. If not admin and on `/admin` route → redirects to `/`
- `fetchShows()` — Called once on mount, loads all movies with active shows
- `fetchFavoriteMovies()` — Called when user logs in

**Important:** `axios.defaults.baseURL` is set here to the deployed backend URL. All subsequent axios calls use relative paths.

---

#### [App.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/App.jsx)

**Route structure:**

| Path | Component | Description |
|------|-----------|-------------|
| `/` | `Home` | Landing page |
| `/movies` | `Movies` | All movies grid |
| `/movies/:id` | `MovieDetails` | Movie detail + date picker |
| `/movies/:id/:date` | `SeatLayout` | Seat selection |
| `/my-bookings` | `MyBookings` | User's bookings |
| `/loading/:nextUrl` | `Loading` | Spinner with auto-redirect |
| `/favorite` | `Favourite` | Favorite movies |
| `/admin` | `Layout > DashBoard` | Admin dashboard |
| `/admin/add-shows` | `Layout > AddShows` | Add new shows |
| `/admin/list-shows` | `Layout > ListShows` | View all shows |
| `/admin/list-bookings` | `Layout > ListBookings` | View all bookings |

**Key logic:**
- `Navbar` and `Footer` are hidden on admin routes and the loading route
- Admin routes use a **Layout wrapper** with nested routes (`<Outlet />`)
- If user is not logged in and visits `/admin`, shows Clerk `<SignIn>` component
- **ChatWidget** is rendered globally on all non-admin and non-loading routes

---

### 5.10 CLIENT — PAGES

#### [pages/Home.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/pages/Home.jsx)

Composes 4 sections in order: `HeroSection` → `StatsStrip` (animated counting stats) → `FeaturedSection` → `TrailersSection`

#### [pages/Movies.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/pages/Movies.jsx)

- Gets `shows` from AppContext
- **Search bar** at the top — client-side filtering by movie title with clear button
- **Genre filter pills** — filter by genre (All, Action, Comedy, Horror, etc.)
- **Skeleton loading cards** shown while data loads
- **Empty state** with icon when no results match, with a "Clear filters" action
- Renders a responsive flex-wrap layout of poster-style `MovieCard` components
- Decorative `BlurCircle` elements for visual effect

#### [pages/MovieDetails.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/pages/MovieDetails.jsx)

**The richest user-facing page. Features:**
1. Fetches movie details + show times from `/api/show/:id`
2. Displays poster (with ring/shadow glow), title, **tagline in italics**, rating (yellow star), overview, runtime, genres
3. **Watch Trailer** button (outlined style) — opens a modal with `ReactPlayer` (YouTube embed)
4. **Buy Tickets** button — smooth scrolls to `#dateSelect`
5. **Favorite toggle** — Heart icon, calls `/api/user/update-favorite`
6. **Share button** — Copies the movie page URL to clipboard with toast notification
7. **Cast carousel** — Horizontal scroll of first 12 cast members with hover ring effect
8. **DateSelect** component — Date picker for available show dates
9. **"You May Also Like"** — Shows first 4 movies from global state
10. **Animated entrance** — Content fades in on page load
11. Section headings use accent bar decoration for visual consistency

#### [pages/SeatLayout.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/pages/SeatLayout.jsx)

**The seat booking page. Key mechanics:**

- **Seat grid**: 6 rows (A-F) × 9 seats each = 54 total seats
- **Seat tiers**: Rows labeled as PREMIUM (A-B), STANDARD (C-D), ECONOMY (E-F)
- Row letters shown alongside seats for easy identification
- **Curved screen visual** — CSS-drawn arc with gradient glow (replaces flat SVG)
- **3 seat states**: Available (subtle border), Selected (primary with glow shadow), Occupied (red tint, disabled)
- **Seat legend** below the grid explains the 3 states
- **Max 5 seats** per booking
- Left panel shows available show times with accent bar heading and left-border active indicator
- When user selects a time → fetches occupied seats for that show
- Changing time resets seat selection
- **Floating summary bar** — appears at the bottom when seats are selected, showing selected seat names, ticket count, and "Proceed to Checkout" button
- Checkout calls `bookTickets()` → redirects to Stripe Checkout via `window.location.href`

#### [pages/MyBookings.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/pages/MyBookings.jsx)

- Fetches user's bookings from `/api/user/bookings`
- Each booking card uses `surface-light` background with subtle border hover effect
- Shows: poster, title, runtime, date, price, seat numbers
- If `isPaid` is false → shows a "Pay Now" button linking to Stripe
- Empty state with emoji and "Explore Movies" link

#### [pages/Favourite.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/pages/Favourite.jsx)

- Reads `favoriteMovies` from AppContext
- Displays MovieCard grid with accent heading bar
- Polished empty state with FilmIcon, description text, and "Explore Movies" CTA button

---

### 5.11 CLIENT — COMPONENTS

#### [components/Navbar.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/Navbar.jsx)

- **Fixed** to top with `position: fixed`
- **Scroll-aware background**: transparent at top → solid dark with backdrop blur + bottom shadow when scrolled (uses `useEffect` with scroll listener)
- Text-based logo: `Cine` + `Verse` (primary color) — no external SVG dependency
- **Active link indicator**: small violet dot under the current route
- Links: Home, Movies, Theaters ("Coming Soon" toast), Releases ("Coming Soon" toast), Favorites (only if user has favorites)
- Notification bell icon placeholder
- Mobile hamburger menu with slide-in animation
- Login button → `openSignIn()` from Clerk; if logged in → Clerk `<UserButton>` with custom "My Bookings" action

#### [components/HeroSection.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/HeroSection.jsx)

- Full-screen hero with **dynamic background** — pulls the first movie's `backdrop_path` from shows context (falls back to `backgroundImage.png`)
- **Ken Burns animation** — background image slowly zooms in/out for a cinematic feel
- **Floating particles** — 15 `useMemo`-generated small glowing violet dots that drift upward at random speeds and positions
- **Gradient overlays** — bottom-to-top and left-to-right dark gradients for text readability
- **Staggered fade-in animations** — tagline, title, meta info, overview, and buttons animate in sequentially on mount
- Shows dynamic movie tagline, title, genres, year, runtime from show data
- Two CTA buttons: "Book Tickets" (filled) + "Watch Trailer" (outlined) if trailer exists
- Fallback content ("Discover Your Next Favorite Movie") when shows haven't loaded

#### [components/StatsStrip.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/StatsStrip.jsx)

- Animated counting numbers strip: 500+ Movies, 10K+ Users, 50+ Theaters, 4.8 Avg Rating
- **Count-up animation** — numbers animate from 0 to target when the section scrolls into view (Intersection Observer)
- Lucide icons above each stat (Film, Users, MapPin, Star)
- Gradient fade edges on left/right for visual polish

#### [components/FeaturedSection.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/FeaturedSection.jsx)

- Accent bar decoration on "Now Showing" heading with "View All" link
- **Genre filter pills** — clickable genre buttons (All, Action, Comedy, Horror, etc.) that filter movies client-side
- **Skeleton loading** — shows `SkeletonCard` shimmer placeholders while data loads
- **Scroll-reveal animations** — heading slides in from left, movie cards stagger in one by one (via `useScrollReveal` hook)
- Empty state message when no movies match the selected genre
- Shows up to 8 movies from global state using MovieCard

#### [components/TrailerSection.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/TrailerSection.jsx)

- **Dynamic trailers** — pulls from shows that have `trailerKey`, falls back to `dummyTrailers`
- YouTube trailer player using `<iframe>` with ring border
- **Horizontal scrollable carousel** with chevron navigation buttons (replaces fixed grid)
- Movie title overlay on each thumbnail
- Active trailer has glowing primary-color ring + shadow
- **Scroll-reveal** — heading slides in from left, player scales in on scroll
- Click thumbnail → switches the main player video

#### [components/MovieCard.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/MovieCard.jsx)

- **Poster-style vertical card** using `poster_path` (not landscape backdrop)
- **Genre pill badges** overlaid on top-left of the poster image
- **Star rating badge** on top-right with yellow star icon
- **Hover overlay** — dark gradient appears with a "Book Now" button that slides up
- Image zoom effect on hover (`scale-105`)
- Card lift + primary shadow glow on hover
- Bottom info section: title, year, genres, runtime

#### [components/SkeletonCard.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/SkeletonCard.jsx)

- Shimmer loading placeholder matching the MovieCard poster layout
- Uses CSS `skeleton-shimmer` animation (gradient sweep effect)
- Shown in FeaturedSection and Movies page while data is loading

#### [components/DateSelect.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/DateSelect.jsx)

- Receives `dateTime` object (dates → times mapping) from MovieDetails
- `surface-light` background with subtle borders matching the design system
- Accent bar heading decoration
- Renders date buttons with primary shadow glow when selected
- "Book Now" rounded-full button → navigates to `/movies/:id/:selectedDate` (SeatLayout page)

#### [components/Loading.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/Loading.jsx)

- **Branded loading screen** with CineVerse text logo
- Spinner with glowing pulse effect behind it
- Pulsing "Loading..." text
- **Dual purpose**: If `nextUrl` param exists, redirects after 5 seconds
  - Used after Stripe payment success: `/loading/my-bookings` → waits 5s → navigates to `/my-bookings`
  - The delay gives the webhook time to process the payment

#### [components/BlurCircle.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/BlurCircle.jsx)

- Decorative component: a large blurred violet circle
- Accepts `top`, `left`, `right`, `bottom` props for positioning
- **Floating animation** — slow up/down drift (`floatSlow` keyframe, 6s cycle)
- Creates a subtle ambient glow aesthetic throughout the app

#### [components/ChatWidget.jsx](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/components/ChatWidget.jsx)

- **Floating AI chatbot widget** available on all main client pages
- Persistent chat window state (open/close) using React state
- Real-time auto-scrolling to newest messages using `useRef`
- Displays typing indicator (bouncing dots animation) while waiting for AI
- Suggests predefined questions if the chat is empty
- Parses markdown (bold, italic) in bot responses for readable formatting
- Styled using the app's dark theme with a glassmorphic chat window and custom glowing trigger button

---

### 5.12 UTILITY FUNCTIONS (`/lib`)

| File | Function | Input → Output |
|------|----------|---------------|
| `timeformat.js` | `timeFormat(139)` | `"2h 19m"` |
| `dateFormat.js` | `dateFormat(isoDate)` | `"Wed, June 25, 10:30 AM"` |
| `isoTimeFormat.js` | `isoTimeFormat(isoDate)` | `"10:30 AM"` |
| `kConverter.js` | `kConverter(4500)` | `"4.5k"` |

---

### 5.13 STYLING

#### [index.css](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/index.css)

- Imports **Plus Jakarta Sans** font from Google Fonts (modern geometric sans-serif)
- Imports Tailwind CSS v4
- Defines custom theme colors:
  - `--color-primary: #6C5CE7` (electric violet), `--color-primary-dull: #5A4BD1`
  - `--color-accent: #00D2D3` (teal — used for trailer section headings)
  - `--color-surface: #12121A`, `--color-surface-light: #1A1A2E` (card/panel backgrounds)
- Dark background: `#0B0B14` (blue-tinted dark), white text
- Custom scrollbar styling (thin, dark)
- `.no-scroll` class to hide scrollbar
- Removes number input spinners and inverts date picker icons for dark mode
- **Custom CSS animations:**
  - `fadeInUp` — staggered entrance animations (4 delay variants)
  - `floatSlow` — decorative element floating (BlurCircle)
  - `shimmer` — skeleton loading gradient sweep
  - `kenBurns` — hero background slow zoom
  - `pulseGlow` — loading screen glow
  - `particleFloat` — hero floating particles
  - `marqueeScroll` — stats strip scroll animation
- **Scroll-reveal classes**: `.scroll-reveal`, `.scroll-reveal-left`, `.scroll-reveal-scale`, `.stagger-children` — all triggered by Intersection Observer via `useScrollReveal` hook
- **Noise texture overlay** — subtle SVG noise pattern for footer/sections

### 5.14 CUSTOM HOOKS

#### [hooks/useScrollReveal.js](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/src/hooks/useScrollReveal.js)

- Custom hook using **Intersection Observer API** to trigger scroll-based animations
- Returns a `ref` to attach to a container element
- Observes all children with scroll-reveal CSS classes within the container
- When elements enter the viewport (15% threshold, -50px bottom margin), adds the `revealed` class
- Each element only animates once (observer unobserves after triggering)
- Used in: FeaturedSection (stagger cards), TrailerSection (scale-in player)

---

## 6. Complete User Flows

### 6.1 User Registration & Sync

```mermaid
sequenceDiagram
    participant User
    participant ClerkUI
    participant ClerkServer
    participant Inngest
    participant MongoDB

    User->>ClerkUI: Signs up (email/Google)
    ClerkUI->>ClerkServer: Creates user
    ClerkServer->>Inngest: Webhook event "clerk/user.created"
    Inngest->>MongoDB: User.create({ _id, name, email, image })
```

### 6.2 Complete Booking Flow

```mermaid
sequenceDiagram
    participant User
    participant React
    participant Express
    participant MongoDB
    participant Stripe
    participant Inngest
    participant Email

    User->>React: Browse movies → Pick date → Select seats
    React->>Express: POST /api/booking/create { showId, selectedSeats }
    Express->>MongoDB: Check seat availability
    Express->>MongoDB: Create Booking (isPaid=false)
    Express->>MongoDB: Mark seats as occupied
    Express->>Stripe: Create Checkout Session
    Express->>Inngest: Fire "app/checkpayment" event
    Express->>React: Return Stripe URL
    React->>Stripe: Redirect to Checkout
    User->>Stripe: Enters card details & pays
    Stripe->>Express: Webhook "payment_intent.succeeded"
    Express->>MongoDB: Update booking (isPaid=true)
    Express->>Inngest: Fire "app/show.booked" event
    Inngest->>Email: Send confirmation email
    Stripe->>React: Redirect to /loading/my-bookings
    React->>React: Wait 5 seconds → Navigate to /my-bookings
```

### 6.3 Payment Timeout (Unpaid Booking Cleanup)

```mermaid
sequenceDiagram
    participant Inngest
    participant MongoDB

    Note over Inngest: Event "app/checkpayment" received
    Inngest->>Inngest: Sleep 10 minutes
    Inngest->>MongoDB: Check booking.isPaid
    alt isPaid = false
        Inngest->>MongoDB: Remove seats from Show.occupiedSeats
        Inngest->>MongoDB: Delete the Booking document
    else isPaid = true
        Inngest->>Inngest: Do nothing (booking is confirmed)
    end
```

---

## 7. Deployment

### Server ([vercel.json](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/server/vercel.json))

```json
{
  "version": 2,
  "builds": [{ "src": "server.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "server.js" }]
}
```
- All requests routed to `server.js` which is run as a Vercel serverless function

### Client ([vercel.json](file:///c:/Users/ASUS/Desktop/MOVIE_BOOKING/client/vercel.json))

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```
- SPA fallback: all routes serve `index.html` (React Router handles routing)

---

## 8. Common Interview Questions & Answers

### Architecture & Design

**Q: Why did you choose MERN stack for this project?**
> MongoDB's flexible document schema fits well for movie/show data that varies. Express is lightweight and perfect for REST APIs. React with Vite gives fast development with hot reload. Node.js allows JavaScript on both sides, making it easy to share logic.

**Q: How does authentication work in your app?**
> I use Clerk for authentication. On the frontend, Clerk provides pre-built UI components for sign-in/sign-up. On the backend, Clerk's Express middleware (`clerkMiddleware()`) attaches auth info to every request. I extract the JWT token on the client side using `getToken()` and send it in the `Authorization` header. The server validates it automatically.

**Q: How do you handle admin authorization?**
> Admin role is set in Clerk's `privateMetadata` (which is only accessible server-side, never exposed to client). I have a `protectAdmin` middleware that fetches the full user from Clerk and checks if `role === "admin"`. This middleware is applied to all admin routes.

### Payment & Security

**Q: Walk me through the payment flow.**
> 1) User selects seats → 2) Backend creates a booking with `isPaid: false` and marks seats as occupied → 3) Creates a Stripe Checkout Session → 4) Returns the Stripe URL → 5) User pays on Stripe's hosted page → 6) Stripe sends a webhook to our server → 7) We verify the webhook signature, update `isPaid: true`, and send a confirmation email.

**Q: What if the user doesn't complete payment?**
> When the booking is created, I fire an Inngest event that triggers a delayed function. After 10 minutes, it checks if `isPaid` is still `false`. If so, it releases the occupied seats back and deletes the booking. This prevents seats from being permanently blocked.

**Q: Why do you verify the Stripe webhook signature?**
> To prevent **webhook spoofing**. Anyone could send a POST request to our webhook URL and fake a "payment succeeded" event. The signature verification uses a shared secret (HMAC) to ensure the event actually came from Stripe.

### Database & Performance

**Q: What indexes have you created and why?**
> On the Show model: `showDateTime: 1` for filtering future shows efficiently, and a compound index `{ movie: 1, showDateTime: 1 }` for queries that filter by both movie and time. Without these indexes, every query would do a full collection scan.

**Q: Why is `minimize: false` set on the Show schema?**
> By default, Mongoose removes empty objects when saving to MongoDB. Since `occupiedSeats` starts as `{}` (empty), Mongoose would delete the field entirely. `minimize: false` ensures the empty object is preserved, so we can later add seat bookings to it.

**Q: Why is `markModified("occupiedSeats")` called?**
> Mongoose doesn't automatically detect changes to Mixed/Object type fields. When I modify `show.occupiedSeats["A1"] = userId`, Mongoose doesn't know the field changed. Calling `markModified()` tells Mongoose to include that field in the update operation.

### Frontend

**Q: How does global state management work?**
> I use React's built-in Context API with `useContext` and `useState`. The `AppContext` provides user info, shows list, favorites, admin status, and utility functions (axios, getToken, navigate) to all components. This avoids prop drilling.

**Q: What's the purpose of the Loading component with auto-redirect?**
> After Stripe payment, the user is redirected to `/loading/my-bookings`. The component shows a spinner and waits 5 seconds before redirecting to `/my-bookings`. This delay gives the Stripe webhook time to process and update `isPaid: true` in our database, so when the user lands on My Bookings, the data is up-to-date.

**Q: How does seat selection work?**
> The seat layout renders a 6×9 grid (rows A-F, 9 seats each). When a time slot is selected, I fetch occupied seats from the backend. Each seat button checks: if occupied → disabled (red), if selected → highlighted (primary color), else → available (border only). Maximum 5 seats per booking. State is managed with a simple array.

### Third-Party Integrations

**Q: What is Inngest and why did you choose it over cron jobs?**
> Inngest is an event-driven background job system. Unlike cron jobs, Inngest functions are triggered by events (like "user created" or "booking made"), support delayed execution (`sleepUntil`), have built-in retries, and work seamlessly with serverless deployments like Vercel where you can't run persistent cron processes.

**Q: How are users synced between Clerk and MongoDB?**
> Clerk fires webhook events whenever a user is created, updated, or deleted. These webhooks go through Inngest, which triggers corresponding functions that create, update, or delete User documents in MongoDB. This keeps our database in sync with Clerk without any manual work.

**Q: Where do movie details come from?**
> From the TMDB (The Movie Database) API. When an admin adds a show for a movie that doesn't exist in our DB yet, we fetch movie details, credits (cast), and videos (trailers) from TMDB. We store this data locally so we only fetch from TMDB once per movie. I also cache the "now playing" list in memory for 30 minutes.

### Deployment

**Q: How is the project deployed?**
> Both client and server are deployed on Vercel. The server runs as a serverless function (all requests routed to `server.js`). The client is a static SPA with a rewrite rule that sends all routes to `index.html` for React Router to handle.

---

## 9. Key Design Patterns Used

| Pattern | Where Used | Explanation |
|---------|-----------|-------------|
| **MVC** | Server | Models (Mongoose), Views (React), Controllers (business logic) |
| **Context API** | Client | Global state without prop drilling |
| **Event-Driven** | Inngest | Decoupled background processing |
| **Middleware** | Express | Auth, CORS, JSON parsing as reusable layers |
| **Webhook** | Stripe, Clerk | Server-to-server event notification |
| **In-Memory Cache** | showController | 30-min TTL cache for TMDB API |
| **Optimistic UI** | Seat selection | Seats marked occupied immediately, cleaned up if payment fails |
| **Nested Routes** | Admin Layout | React Router `<Outlet>` pattern |
| **Populate/Join** | Mongoose | Referencing documents across collections |
| **Intersection Observer** | Scroll Reveal | Trigger CSS animations when elements enter viewport |
| **Custom Hooks** | `useScrollReveal` | Reusable scroll-reveal logic via React ref pattern |

---

## 10. Quick Reference: Environment Variables

### Server `.env`
| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `CLERK_PUBLISHABLE_KEY` | Clerk frontend key |
| `CLERK_SECRET_KEY` | Clerk backend key (server-only) |
| `INNGEST_EVENT_KEY` | Inngest event signing |
| `INNGEST_SIGNING_KEY` | Inngest function verification |
| `TMDB_API_KEY` | TMDB API Bearer token |
| `STRIPE_PUBLISHABLE_KEY` | Stripe frontend key |
| `STRIPE_SECRET_KEY` | Stripe backend key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signature verification |

### Client `.env`
| Variable | Purpose |
|----------|---------|
| `VITE_CURRENCY` | Currency symbol (`&` → displayed in UI) |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk auth on frontend |
| `VITE_BASE_URL` | Backend API base URL |
| `VITE_TMDB_IMAGE_BASE_URL` | TMDB image CDN prefix |

> [!NOTE]
> All client env vars MUST start with `VITE_` to be exposed by Vite's build process. Anything without the prefix is hidden from the browser bundle.
