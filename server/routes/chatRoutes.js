import express from 'express'
import { getChatResponse } from '../aiservice/chatbot.js'

const chatRouter = express.Router()

// POST /api/chat — Send a message to the AI chatbot
chatRouter.post('/', async (req, res) => {
  try {
    const { message, chatHistory } = req.body

    // Validate: message is required
    if (!message || message.trim() === '') {
      return res.json({ success: false, message: 'Message is required.' })
    }

    // Call our AI chatbot function
    const reply = await getChatResponse(message, chatHistory || [])

    res.json({ success: true, reply })
  } catch (error) {
    console.error('Chat error:', error)
    res.json({ success: false, message: 'Failed to get AI response. Please try again.' })
  }
})

export default chatRouter
