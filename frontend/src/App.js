import { useState, useEffect, useRef } from "react";
import "@/App.css";
import axios from "axios";
import { Send, Bot, User, Sparkles } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function generateSessionId() {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function ChatBubble({ message, isUser }) {
  return (
    <div
      className={`flex w-full message-enter ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      <div className="flex items-start gap-3 max-w-[80%]">
        {!isUser && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center mt-1">
            <Bot size={16} className="text-zinc-700" />
          </div>
        )}
        <div
          className={`${
            isUser
              ? "bg-zinc-100 text-zinc-900 rounded-2xl rounded-tr-sm"
              : "bg-white text-zinc-900 border border-zinc-100 shadow-sm rounded-2xl rounded-tl-sm"
          } px-5 py-3`}
        >
          <p className="text-base leading-relaxed whitespace-pre-wrap break-words">
            {message.content}
          </p>
        </div>
        {isUser && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-zinc-900 flex items-center justify-center mt-1">
            <User size={16} className="text-white" />
          </div>
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex w-full justify-start message-enter">
      <div className="flex items-start gap-3 max-w-[80%]">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center mt-1">
          <Bot size={16} className="text-zinc-700" />
        </div>
        <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl rounded-tl-sm px-5 py-2">
          <div className="typing-indicator">
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => generateSessionId());
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await axios.get(`${API}/history/${sessionId}`);
      setMessages(response.data);
    } catch (error) {
      console.error("Error loading history:", error);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      role: "user",
      content: inputValue.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        message: userMessage.content,
        session_id: sessionId,
      });

      const aiMessage = {
        role: "assistant",
        content: response.data.response,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = {
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-zinc-100">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <h1 className="font-heading font-extrabold text-2xl tracking-tight text-zinc-900">
                Emergent Chat
              </h1>
              <p className="text-sm text-zinc-500">Powered by Gemini 2.5 Flash</p>
            </div>
          </div>
        </div>
      </header>

      {/* Chat Container */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-6">
            {messages.length === 0 && !isLoading ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-20">
                <div className="w-20 h-20 rounded-full bg-zinc-50 flex items-center justify-center mb-6">
                  <Sparkles size={32} className="text-zinc-400" />
                </div>
                <h2 className="font-heading font-semibold text-4xl tracking-tight text-zinc-900 mb-3">
                  Ask. Explore. Emerge.
                </h2>
                <p className="text-base text-zinc-500 max-w-md">
                  Start a conversation and let AI assist you with your questions.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                {messages.map((msg, idx) => (
                  <ChatBubble
                    key={idx}
                    message={msg}
                    isUser={msg.role === "user"}
                  />
                ))}
                {isLoading && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="sticky bottom-0 z-50 bg-white/80 backdrop-blur-xl border-t border-zinc-100">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                data-testid="chat-input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                rows="1"
                className="w-full px-5 py-3 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 resize-none focus:outline-none text-base leading-relaxed"
                style={{ minHeight: "48px", maxHeight: "120px" }}
              />
            </div>
            <button
              data-testid="send-button"
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading}
              className="flex-shrink-0 w-12 h-12 rounded-full bg-zinc-900 text-white flex items-center justify-center hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed transition-all duration-200 active:scale-95"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
