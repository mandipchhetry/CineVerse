# 🎬 CineVerse — Interview Preparation Guide

---

## 1. The Elevator Pitch (30 seconds)

> "CineVerse is a full-stack movie ticket booking platform I built end-to-end. Users can browse currently playing movies powered by the TMDB API, chat with a real-time AI assistant for movie recommendations and showtimes, select seats on an interactive theater layout, pay securely via Stripe Checkout, and receive email confirmations — all with real-time seat availability. It also has a dedicated admin panel for managing shows, bookings, and revenue. The stack is **React 19 + Vite** on the frontend, **Node.js/Express 5** on the backend, **MongoDB Atlas** for the database, **Clerk** for authentication, **Stripe** for payments, **Google Gemini API** for AI interactions, and **Inngest** for background jobs — all deployed on **Vercel**."

---

## 2. Why Did You Build This?

Pick the angle that fits your situation:

- **"I wanted to build something that goes beyond CRUD"** — This project covers real-time seat management, payment integration, webhooks, background job scheduling, third-party API consumption, role-based access control, and transactional emails — all things you'd encounter in a production system.
- **"I wanted to understand how a real booking system handles concurrency and payment reliability"** — The seat-locking + timed-release pattern is a real-world distributed systems problem, and I wanted to implement it myself.

---

## 3. Architecture Overview (Draw This If Asked)

```
┌─────────────────────────────────────────────────────────────────┐
│                       CLIENT (React + Vite)                      │
│ Clerk Auth │ Movie Browse │ Seat Selection │ Bookings │ Chatbot │
└───────────────────────────┬─────────────────────────────────────┘
                            │  REST API
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SERVER (Express 5 + Node.js)                  │
│                                                                 │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌────────┐  ┌─────┐ │
│  │ Show API │  │Booking API│  │Admin API │  │User API│  │Chat │ │
│  └────┬─────┘  └─────┬─────┘  └────┬─────┘  └───┬────┘  └──┬──┘ │
│       │              │             │             │         │    │
│  ┌────▼──────────────▼─────────────▼─────────────▼─────────▼──┐ │
│  │              Clerk Auth Middleware                          │ │
│  │           + Admin Role Guard (privateMetadata)              │ │
│  └────────────────────────────────────────────────────────────┘ │
└──┬──────────┬──────────────┬──────────────┬───────────────┬─────┘
   │          │              │              │               │
   ▼          ▼              ▼              ▼               ▼
MongoDB    TMDB API     Stripe API      Inngest         Gemini API
 Atlas    (movies)     (payments +    (background       (Chatbot)
                       webhooks)       jobs)
                                         │
                                    ┌────┘└────┐
                                    ▼          ▼
                              Seat Release  Email
                              (10 min TTL)  (Nodemailer)
```

---

## 4. Key Technical Decisions — Be Ready to Explain "Why"

### Q: Why Clerk for auth instead of building your own JWT system?
> "Clerk gives me production-grade auth — OAuth providers, session management, user webhooks — out of the box. It let me focus on the booking logic rather than reinventing auth. Clerk also emits webhook events (`user.created`, `user.updated`, `user.deleted`) which I consume via Inngest to keep my MongoDB user collection in sync automatically."

### Q: Why integrate the Gemini API for a Chatbot?
> "I wanted to explore how RAG (Retrieval-Augmented Generation) could enhance user experience. Instead of making users manually search for movies or showtimes, I implemented an AI assistant that uses the Gemini API. By dynamically injecting live MongoDB schedule data into the AI's prompt context, the chatbot provides real-time, accurate answers to user queries without hallucinating."

### Q: Why Inngest for background jobs?
> "Inngest provides serverless-friendly, event-driven background functions with built-in retry, sleep, and step orchestration. The key use case is the **seat-release timer**: when a user selects seats and initiates checkout, I fire an `app/checkpayment` event. Inngest sleeps for 10 minutes, then checks if the booking is still unpaid. If so, it releases the seats and deletes the booking — all without me managing a cron server or message queue."

### Q: Why store `occupiedSeats` as a plain `Object` in MongoDB instead of an array?
> "Using an object with seat IDs as keys gives me O(1) lookup to check if a seat is taken, easy deletion by key when releasing seats, and I can store the userId as the value for traceability. I use `markModified('occupiedSeats')` because Mongoose doesn't auto-detect changes inside Mixed/Object types."

### Q: Why TMDB API and not a custom movie database?
> "TMDB is the industry-standard movie database with rich metadata — posters, backdrops, trailers, cast, ratings. My backend acts as a **caching layer**: the first time a movie is used in a show, I fetch its full details from TMDB and persist it in MongoDB so subsequent requests are served from my own database."

### Q: Why Stripe Checkout instead of a custom payment form?
> "Stripe Checkout is PCI-compliant out of the box. I don't need to handle sensitive card data on my server. Stripe also supports webhooks for reliable payment confirmation — I listen for `payment_intent.succeeded`, verify the signature, mark the booking as paid, and trigger the confirmation email."

---

## 5. Anticipated Interview Questions & Answers

### 🔹 Booking Flow (Most Likely to Be Asked)

**Q: Walk me through what happens when a user books a ticket.**

> 1. **Seat Selection** — User picks seats on the interactive layout. The frontend sends `{ showId, selectedSeats }` to the server.
> 2. **Availability Check** — The server loads the show's `occupiedSeats` object and checks if any selected seat is already taken. If yes → reject immediately.
> 3. **Optimistic Lock** — If available, I immediately mark those seats as occupied (storing the userId) and save the show document. This **prevents double-booking** for the same seats.
> 4. **Booking Record** — A `Booking` document is created with `isPaid: false`.
> 5. **Stripe Session** — I create a Stripe Checkout session with the booking amount, set `metadata.bookingId` for traceability, and return the session URL to the frontend.
> 6. **Seat Release Timer** — Simultaneously, I fire an Inngest event (`app/checkpayment`) that will sleep for 10 minutes and then check if the booking is still unpaid.
> 7. **Payment Webhook** — When Stripe confirms payment, my webhook handler sets `isPaid: true` and fires another Inngest event (`app/show.booked`) to send a confirmation email.
> 8. **Timeout Handling** — If the user doesn't pay within 10 minutes, the Inngest function releases the seats from `occupiedSeats` and deletes the booking.

**Q: What happens if two users try to book the same seat at the same time?**

> "Since I optimistically lock seats the moment they're validated as available, the first request to reach MongoDB wins. The second request will find those seats already in `occupiedSeats` and get rejected by the `checkSeatsAvailability` function. However, I'd note that for true high-concurrency scenarios, I could improve this with MongoDB's `findOneAndUpdate` with conditions, or use optimistic concurrency control with version fields."

---

### 🔹 System Design Questions

**Q: How do you handle payment failures or abandoned checkouts?**

> "I designed a **two-phase commit pattern**:
> - **Phase 1**: Seats are reserved optimistically, booking is created as unpaid.
> - **Phase 2**: Stripe webhook confirms payment → booking marked as paid.
> - **Rollback**: If payment never comes, Inngest's `releaseSeatsAndBooking` function fires after 10 minutes, releases the seats, and deletes the stale booking.
> 
> The Stripe Checkout session itself also has an `expires_at` set to 30 minutes."

**Q: How do you ensure the Stripe webhook is legitimate?**

> "I verify every incoming webhook using `stripe.webhooks.constructEvent()` with the raw request body and the webhook signing secret. If signature verification fails, I return a 400. This prevents spoofed webhook calls. I also register the webhook route **before** `express.json()` middleware so the raw body is preserved for signature verification."

**Q: How does the admin panel work? How do you restrict access?**

> "On the server side, I have a `protectAdmin` middleware that:
> 1. Checks if the request has a valid Clerk session (`req.auth().userId`)
> 2. Fetches the full user from Clerk's backend API
> 3. Checks `user.privateMetadata.role === 'admin'`
> 
> `privateMetadata` is set from the Clerk dashboard — it's not user-editable, so it's secure. On the frontend, the admin panel routes are nested under `/admin/*` and show a Clerk sign-in gate if no user is authenticated."

---

### 🔹 Frontend Questions

**Q: How is the seat layout implemented?**

> "The seat layout page receives the `showId` and fetches occupied seats from the API. Each seat is rendered as an interactive element. Occupied seats are visually distinguished and non-clickable. When a user selects/deselects seats, it updates local state. On confirm, the selected seat IDs are sent to the booking API."

**Q: How do you fetch and display movie data?**

> "The homepage fetches 'now playing' movies from my backend, which proxies the TMDB API with a **30-minute in-memory cache** to reduce external API calls. Movie detail pages fetch from my own MongoDB if the movie was already used in a show, or fall back to TMDB. I also batch API calls using `Promise.all` for movie details, credits, and videos to minimize response time."

**Q: What state management approach did you use?**

> "I used **React Context API** (`AppContext`) for global state like user info and commonly shared data. For server data, I use simple `fetch` calls managed at the component level. This was sufficient for the project's scale — I didn't need Redux or a complex state management library."

---

### 🔹 AI & Chatbot Questions

**Q: How does the AI Chatbot (CineBot) work? Is it just a basic wrapper around an LLM?**

> "No, it uses a simplified RAG (Retrieval-Augmented Generation) approach. Instead of relying on the LLM's outdated training data, my Node backend dynamically fetches the live schedule (movies, showtimes, available seats) from MongoDB, formats it into a context string, and injects it into a strict system prompt. The model (`gemini-3.5-flash`) is then forced to answer *only* based on that injected context."

**Q: How did you optimize the Chatbot to prevent crashing or high costs?**

> "I implemented three key safeguards:
> 1. **In-Memory Caching**: I cache the database schedule for 5 minutes. Querying the DB for every chat message would be too slow and expensive.
> 2. **Context Window Trimming**: I use a sliding window approach (`chatHistory.slice(-10)`) to only send the last 10 messages to the Gemini API, preventing token-limit exhaustion during long conversations.
> 3. **Model Tuning**: I set the `temperature` to 0.2 to prevent hallucinations. The bot is strictly instructed to act as an information agent and not attempt to execute bookings."

---

### 🔹 Database Questions

**Q: Describe your MongoDB schema design.**

> "I have 4 collections:
> - **Movie** — Cached TMDB data (title, genres, cast, trailer, poster, etc.). Uses the TMDB movie ID as `_id` so I can upsert without duplicates.
> - **Show** — Links to a Movie, has a `showDateTime`, `showPrice`, and an `occupiedSeats` object (seat → userId map). Indexed on `showDateTime` and `[movie, showDateTime]` for efficient queries.
> - **Booking** — Links to User and Show, stores `bookedSeats` array, `amount`, `isPaid` flag, and `paymentLink`.
> - **User** — Synced from Clerk via Inngest webhooks. Stores `_id` (Clerk user ID), email, name, image."

**Q: Why did you index `showDateTime` and `[movie, showDateTime]`?**

> "The most common query pattern is 'show me all upcoming shows' — that filters by `showDateTime >= now` and sorts by it. The compound index on `[movie, showDateTime]` supports the movie detail page where I query shows for a specific movie ordered by time."

---

### 🔹 Deployment & DevOps

**Q: How is this deployed?**

> "Both client and server are deployed on **Vercel**. The server uses Vercel's serverless functions via `vercel.json`. I configured CORS to allow both localhost (for dev) and my production domain. Environment variables are managed through Vercel's dashboard. Webhooks (Stripe + Inngest + Clerk) are configured to point to the production server URL."

---

## 6. Challenges You Faced (Great for "Tell Me About a Challenge" Questions)

### Challenge 1: Stripe Webhook Raw Body Issue
> "Stripe requires the **raw request body** for webhook signature verification, but Express's `express.json()` middleware parses it before it reaches the handler. I solved this by registering the Stripe webhook route with `express.raw({type: 'application/json'})` **before** the `express.json()` middleware — this was a subtle ordering issue that took debugging to figure out."

### Challenge 2: Mongoose Not Detecting Nested Object Changes
> "When I updated seats inside the `occupiedSeats` object, Mongoose didn't detect the change because it doesn't deeply track `Mixed`/`Object` types. Bookings appeared successful but seats weren't persisting as occupied. The fix was calling `show.markModified('occupiedSeats')` before `save()` — a Mongoose-specific gotcha."

### Challenge 3: Seat Release Race Condition
> "I had to carefully design the seat-release flow so that if a user pays just as the 10-minute timer fires, the system doesn't accidentally release already-paid seats. The solution is simple: the Inngest function re-fetches the booking and checks `isPaid` before doing anything. If it's already paid, it's a no-op."

---

## 7. What Would You Improve? (Shows Maturity)

| Area | Improvement |
|---|---|
| **Concurrency** | Use MongoDB transactions or `findOneAndUpdate` with conditions to eliminate any race window on seat booking |
| **Real-time** | Add WebSocket/Socket.io to show seat availability updates in real-time to other users viewing the same show |
| **Scalability** | Replace the in-memory caches (TMDB & AI Context) with Redis for multi-instance deployments |
| **AI & Chatbot**| Convert the Chatbot to support conversational seat booking or tool-calling (function calling) for direct actions |
| **Testing** | Add unit tests for booking logic and integration tests for the Stripe webhook flow |
| **Monitoring** | Add error tracking (Sentry) and structured logging for production debugging |
| **Search** | Add movie search with fuzzy matching and filters (genre, language, date) |

---

## 8. Quick-Fire Cheat Sheet

| If They Ask... | Key Phrase to Use |
|---|---|
| "What's unique about this project?" | "The **seat-locking + timed-release pattern** using Inngest and the **RAG-based AI assistant** using live MongoDB data." |
| "Is this just a tutorial clone?" | "I designed the **event-driven architecture**, the **two-phase booking commit**, and integrated a **context-aware LLM feature** entirely from scratch." |
| "How do you handle errors?" | "Stripe webhook signature verification, graceful seat-release on payment timeout, and availability re-checks before booking" |
| "Scale concerns?" | "I'd add Redis caching, MongoDB transactions, WebSockets for real-time updates, and horizontal scaling via Vercel's serverless model" |
| "What did you learn?" | "How to integrate multiple third-party services (Clerk, Stripe, TMDB, Inngest, Gemini API) into a cohesive system with proper webhook handling and event-driven architecture" |

---

> [!TIP]
> **During the interview**: Don't just list features. Tell the *story* of a user booking a ticket from start to finish — it naturally covers auth, API design, payments, background jobs, and error handling in one cohesive narrative.

> [!IMPORTANT]
> **Practice saying the booking flow out loud** — it's the most impressive part of this project and covers 80% of what an interviewer would want to hear.
