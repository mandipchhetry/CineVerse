import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { clerkMiddleware } from '@clerk/express'
import connectDB from './configs/db.js'
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js"
import showRouter from './routes/showRoutes.js'
import bookingRouter from './routes/bookingRoutes.js'
import adminRouter from './routes/adminRoutes.js'
import userRouter from './routes/userRoutes.js'
import { stripeWebhooks } from './controller/stripeWebhooks.js'
import chatRouter from './routes/chatRoutes.js'
const app=express()
const port=3000



//stripe webhook route

app.use('/api/stripe',express.raw({type:'application/json'}),stripeWebhooks)

const allowedOrigins = [
  'http://localhost:5173',
  'https://cineversebook.vercel.app',
  process.env.CLIENT_URL
].filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || /\.vercel\.app$/.test(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  }
}))
app.use(express.json())
app.use(clerkMiddleware())

await connectDB()



app.get('/',(req,res)=>res.send('Server is Live!'))
app.use("/api/inngest", serve({ client: inngest, functions }));
app.use('/api/show',showRouter)
app.use('/api/booking',bookingRouter)
app.use('/api/admin',adminRouter)
app.use('/api/user',userRouter)
app.use('/api/chat',chatRouter)
app.listen(port,()=>console.log(`Server listening at port ${port}`))

// Export the Express API for Vercel serverless functions
export default app;