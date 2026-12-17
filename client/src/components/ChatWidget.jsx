import React, { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X, Bot, User } from "lucide-react";
import axios from "axios";

const ChatWidget = () => {
  // ---------- STATE ----------
  const [isOpen, setIsOpen] = useState(false);       // Is chat window open?
  const [messages, setMessages] = useState([]);       // All chat messages
  const [inputText, setInputText] = useState("");     // Current input text
  const [isLoading, setIsLoading] = useState(false);  // Is AI thinking?

  // Ref to auto-scroll to the latest message
  const messagesEndRef = useRef(null);

  // Auto-scroll when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Add the welcome message when chat is first opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          role: "bot",
          text: "Hey! 👋 I'm CineBot, your movie assistant. Ask me about movies, showtimes, or prices!",
        },
      ]);
    }
  }, [isOpen]);

  // ---------- SEND MESSAGE ----------
  const handleSend = async () => {
    // Don't send empty messages
    if (!inputText.trim() || isLoading) return;

    const userMessage = inputText.trim();
    setInputText("");

    // Add user's message to chat
    const updatedMessages = [...messages, { role: "user", text: userMessage }];
    setMessages(updatedMessages);

    // Show loading state
    setIsLoading(true);

    try {
      // Build chat history (skip the welcome message)
      // This helps the AI remember previous messages in the conversation
      const chatHistory = updatedMessages
        .filter((msg, index) => index > 0) // Skip welcome message
        .map((msg) => ({
          role: msg.role === "user" ? "user" : "model",
          text: msg.text,
        }));

      // Call our backend API
      const { data } = await axios.post("/api/chat", {
        message: userMessage,
        chatHistory: chatHistory,
      });

      if (data.success) {
        // Add AI's reply to chat
        setMessages((prev) => [...prev, { role: "bot", text: data.reply }]);
      } else {
        // Show error message
        setMessages((prev) => [
          ...prev,
          { role: "bot", text: "Sorry, I couldn't process that. Please try again! 😅" },
        ]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Something went wrong. Please try again! 🔄" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Send message on Enter key
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* -------- FLOATING BUTTON -------- */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-primary hover:bg-primary-dull 
                     rounded-full flex items-center justify-center shadow-lg shadow-primary/30 
                     transition-all duration-300 hover:scale-110 cursor-pointer group"
        >
          <MessageCircle className="w-6 h-6 text-white" />

          {/* Pulse ring animation */}
          <span className="absolute w-full h-full rounded-full bg-primary/40 animate-ping" />
        </button>
      )}

      {/* -------- CHAT WINDOW -------- */}
      {isOpen && (
        <div
          className="fixed bottom-6 right-6 z-50 w-[360px] max-sm:w-[calc(100%-2rem)] max-sm:right-4 
                      h-[500px] bg-surface border border-white/10 rounded-2xl shadow-2xl shadow-black/50 
                      flex flex-col overflow-hidden"
        >
          {/* ---- Header ---- */}
          <div className="flex items-center justify-between px-4 py-3 bg-surface-light border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">CineBot</h3>
                <p className="text-xs text-gray-400">AI Movie Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center 
                         transition cursor-pointer"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>

          {/* ---- Messages Area ---- */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scroll">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {/* Bot avatar */}
                {msg.role === "bot" && (
                  <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                )}

                {/* Message bubble */}
                <div
                  className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-white rounded-br-sm"
                      : "bg-surface-light text-gray-200 border border-white/5 rounded-bl-sm"
                  }`}
                  dangerouslySetInnerHTML={{
                    __html: msg.text
                      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") // Bold
                      .replace(/\*(.*?)\*/g, "<em>$1</em>")             // Italic
                      .replace(/\n/g, "<br />"),                        // Line breaks
                  }}
                />

                {/* User avatar */}
                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4 text-accent" />
                  </div>
                )}
              </div>
            ))}

            {/* Loading indicator (3 bouncing dots) */}
            {isLoading && (
              <div className="flex gap-2 justify-start">
                <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-surface-light border border-white/5 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}

            {/* Auto-scroll anchor */}
            <div ref={messagesEndRef} />
          </div>

          {/* ---- Quick Suggestions (shown when chat is empty) ---- */}
          {messages.length <= 1 && (
            <div className="px-4 pb-2 flex flex-wrap gap-2">
              {["What's showing today?", "Any action movies?", "Cheapest tickets?"].map(
                (suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      setInputText(suggestion);
                    }}
                    className="px-3 py-1.5 text-xs bg-surface-light border border-white/10 
                               rounded-full text-gray-300 hover:border-primary/50 hover:text-white 
                               transition cursor-pointer"
                  >
                    {suggestion}
                  </button>
                )
              )}
            </div>
          )}

          {/* ---- Input Area ---- */}
          <div className="p-3 border-t border-white/10">
            <div className="flex items-center gap-2 bg-surface-light rounded-xl px-3 py-2 border border-white/5 focus-within:border-primary/50 transition">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about movies, showtimes..."
                disabled={isLoading}
                className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !inputText.trim()}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${
                  inputText.trim() && !isLoading
                    ? "bg-primary hover:bg-primary-dull text-white"
                    : "bg-white/5 text-gray-500"
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatWidget;
