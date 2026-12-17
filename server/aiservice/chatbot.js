import { GoogleGenerativeAI } from "@google/generative-ai";
import Show from "../models/Show.js";
import Movie from "../models/Movie.js";
import { getSystemPrompt } from "./prompt.js";


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({ 
  model: "gemini-3.5-flash",
  generationConfig: {
    temperature: 0.2, 
    topK: 40,
    topP: 0.95,
  }
});

let contextCache = { text: null, expiresAt: 0 };

const getMovieContextString = async () => {
  const now = Date.now();
  
  // Return cached context if it's still valid
  if (contextCache.text && now < contextCache.expiresAt) {
    return contextCache.text;
  }

  try {
    // Find all upcoming shows (showDateTime >= now) and populate movie details
    const shows = await Show.find({
      showDateTime: { $gte: new Date() },
    })
      .populate("movie")
      .sort({ showDateTime: 1 });

    const movieMap = {};

    shows.forEach((show) => {
      if (!show.movie) return; // Safeguard in case movie was deleted
      const movieTitle = show.movie.title;

      if (!movieMap[movieTitle]) {
        movieMap[movieTitle] = {
          title: show.movie.title,
          genres: show.movie.genres?.map((g) => g.name).join(", ") || "Unknown",
          rating: show.movie.vote_average || "N/A",
          runtime: show.movie.runtime || "N/A",
          overview: show.movie.overview || "",
          language: show.movie.original_language || "Unknown",
          shows: [],
        };
      }

      const showDate = new Date(show.showDateTime);
      movieMap[movieTitle].shows.push({
        date: showDate.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
        time: showDate.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
        }),
        price: show.showPrice,
        availableSeats: 100 - Object.keys(show.occupiedSeats || {}).length,
      });
    });

    // Convert movie data to readable text for the AI
    let movieContext = "";

    Object.values(movieMap).forEach((movie) => {
      movieContext += `\nMovie: ${movie.title}\n`;
      movieContext += `  Genres: ${movie.genres}\n`;
      movieContext += `  Rating: ${movie.rating}/10\n`;
      movieContext += `  Runtime: ${movie.runtime} minutes\n`;
      movieContext += `  Language: ${movie.language}\n`;
      movieContext += `  Overview: ${movie.overview}\n`;
      movieContext += `  Available Shows:\n`;

      movie.shows.forEach((show) => {
        movieContext += `    - Date: ${show.date}, Time: ${show.time}, Price: ₹${show.price}, Available Seats: ${show.availableSeats}\n`;
      });
    });

    if (!movieContext) {
      movieContext = "No shows are currently available.";
    }

    // Update cache
    contextCache = { text: movieContext, expiresAt: now + 5 * 60 * 1000 };
    return movieContext;
  } catch (error) {
    console.error("Error fetching movie context:", error);
    return "Error: Could not retrieve current movie schedule at this time.";
  }
};

// ---------- MAIN: Generate chatbot response ----------
export const getChatResponse = async (userMessage, chatHistory) => {
  // Step 1: Fetch real data from our database (or cache)
  const movieContext = await getMovieContextString();

  // Step 2: Build the prompt for Gemini
  // This is where the "RAG" happens — we give the AI real data to base answers on
  const systemPrompt = getSystemPrompt(movieContext);

  // Step 3: Build the conversation (system prompt + past messages + new message)
  const contents = [];

  // Add previous chat messages for context (keep only the last 10 messages to avoid token limits)
  if (chatHistory && chatHistory.length > 0) {
    const recentHistory = chatHistory.slice(-10);
    recentHistory.forEach((msg) => {
      contents.push({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      });
    });
  }

  // Add the user's new message
  contents.push({
    role: "user",
    parts: [{ text: userMessage }],
  });

  try {
    // Step 4: Call Gemini API and get the response
    const result = await model.generateContent({
      contents: contents,
      systemInstruction: systemPrompt,
    });

    return result.response.text();
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate AI response.");
  }
};
