import Stripe from "stripe";
import Booking from "../models/booking.js";
import { inngest } from "../inngest/index.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const stripeWebhooks = async (req, res) => {
    try {
        // Stripe requires the raw body to verify the signature
        const sig = req.headers["stripe-signature"];
        let event;

        try {
            event = stripe.webhooks.constructEvent(req.body,
                sig,
                process.env.STRIPE_WEBHOOK_SECRET
            );
        } catch (err) {
            console.error("Webhook signature verification failed:", err.message);
            return res.status(400).send(`Webhook Error: ${err.message}`);
        }
        console.log("🔥 Webhook triggered:", event.type);
        // Handle different event types
        switch (event.type) {
            case "payment_intent.succeeded": {
                const paymentIntent = event.data.object;

               const sessionList=await stripe.checkout.sessions.list({
                payment_intent:paymentIntent.id
               })
               const session=sessionList.data[0]
               if (session && session.metadata && session.metadata.bookingId) {
                   const {bookingId}=session.metadata
                   await Booking.findByIdAndUpdate(bookingId,{
                    isPaid:true,
                    paymentLink:""
                   })
    
                   //send confirmation email
                   await inngest.send({
                    name:"app/show.booked",
                    data:{bookingId}
                   })
               }
               break;
            }

            

            default:
                console.log(`Unhandled event type: ${event.type}`);
        }

        res.json({ received: true });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    }
    
};