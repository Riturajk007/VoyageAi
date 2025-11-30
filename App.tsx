
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { sendMessageToGemini, initializeChat } from './services/geminiService';
import { Message, User, TripSavings } from './types';
import ChatMessage from './components/ChatMessage';
import Sidebar from './components/Sidebar';
import AuthModal from './components/AuthModal';

// Initial state for the chat
const INITIAL_MESSAGE: Message = {
  id: 'init-1',
  role: 'model',
  text: "# Welcome to VoyageAI! 🌍✈️\n\nI'm your personal travel assistant. I can help you plan detailed itineraries, find accommodation, suggest local cuisine, and estimate costs.\n\nTell me about your dream trip or pick a suggestion below to get started!",
};

const SUGGESTED_PROMPTS = [
  { 
    title: "🇯🇵 Tokyo Adventure", 
    text: "Plan a 7-day trip to Tokyo from New York in April. I love sushi and anime. Budget is around $3000." 
  },
  { 
    title: "🇮🇹 Italian Getaway", 
    text: "I want a budget weekend getaway in Rome starting from London. Focus on history and food." 
  },
  { 
    title: "🎒 Euro Trip", 
    text: "Plan a 2-week backpacking trip across Europe starting in Amsterdam. Prefer trains and hostels." 
  },
  { 
    title: "🏔️ Swiss Alps", 
    text: "Planning a luxury ski trip to the Swiss Alps for a family of 4 in December." 
  },
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // User & Persistence State
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('voyage_user');
      return savedUser ? JSON.parse(savedUser) : null;
    }
    return null;
  });

  const [tripSavings, setTripSavings] = useState<TripSavings>(() => {
    if (typeof window !== 'undefined') {
      const savedSavings = localStorage.getItem('voyage_savings');
      return savedSavings ? JSON.parse(savedSavings) : { goal: 5000, current: 0, currency: 'USD' };
    }
    return { goal: 5000, current: 0, currency: 'USD' };
  });

  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Apply theme
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Persist Savings
  useEffect(() => {
    localStorage.setItem('voyage_savings', JSON.stringify(tripSavings));
  }, [tripSavings]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Auto-scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Initialize Chat
  useEffect(() => {
    const init = async () => {
      try {
        await initializeChat();
        setIsInitialized(true);
      } catch (error) {
        console.error("Failed to init chat:", error);
        setMessages(prev => [...prev, {
          id: 'err-init',
          role: 'model',
          text: "⚠️ Error: Could not initialize the AI service. Please check your API configuration.",
          isError: true
        }]);
      }
    };
    init();
  }, []);

  // Voice Input Logic
  const toggleVoiceInput = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice input is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (isListening) {
      // Stop logic is handled by 'end' event usually, but we can force stop if needed
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputValue(prev => prev ? `${prev} ${transcript}` : transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    recognition.start();
  }, [isListening]);

  const handleSendMessage = useCallback(async (textOverride?: string) => {
    const textToSend = textOverride || inputValue.trim();
    if (!textToSend || isLoading || !isInitialized) return;

    setInputValue('');
    if(isSidebarOpen && window.innerWidth < 768) setIsSidebarOpen(false); // Close sidebar on mobile send
    
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend,
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await sendMessageToGemini(textToSend);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        groundingMetadata: response.groundingMetadata
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Sorry, I encountered a temporary error. Please try again.",
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, isLoading, isInitialized, isSidebarOpen]);

  // Auth Handlers
  const handleLogin = (email: string, name: string) => {
    const newUser = { email, name };
    setUser(newUser);
    localStorage.setItem('voyage_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('voyage_user');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      
      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLogin={handleLogin} 
      />

      {/* Sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        user={user}
        onSignIn={() => { setIsSidebarOpen(false); setIsAuthModalOpen(true); }}
        onSignOut={handleLogout}
        onQuickAction={(text) => handleSendMessage(text)}
        savings={tripSavings}
        onUpdateSavings={setTripSavings}
      />

      {/* Header */}
      <header className="flex-none bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 shadow-sm z-10 flex items-center justify-between transition-colors">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
             <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">VoyageAI</h1>
             <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">Intelligent Travel Planning</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'light' ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>
          
          <button 
            onClick={() => window.location.reload()}
            className="text-sm text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 font-medium px-3 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden sm:block"
          >
            New Trip
          </button>

          <button
            onClick={() => setIsSidebarOpen(true)}
            className="ml-2 bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 p-2 rounded-lg hover:bg-indigo-100 dark:hover:bg-slate-700 transition-colors relative"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            {!user && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-white dark:border-slate-800"></span>}
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-6 md:px-20 lg:px-40 scroll-smooth">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {/* Suggested Prompts */}
        {messages.length === 1 && !isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 px-2 md:px-0">
            {SUGGESTED_PROMPTS.map((prompt, index) => (
               <button
                 key={index}
                 onClick={() => handleSendMessage(prompt.text)}
                 className="text-left p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-lg transition-all group"
               >
                 <span className="block font-bold text-slate-800 dark:text-slate-100 mb-2 text-lg group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                   {prompt.title}
                 </span>
                 <span className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                   {prompt.text}
                 </span>
               </button>
            ))}
          </div>
        )}
        
        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex w-full mb-6 justify-start">
             <div className="flex max-w-[80%] flex-row gap-3">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
                  </svg>
                </div>
                <div className="bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-5 py-3 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-2">
                  <span className="text-sm font-medium">Planning your trip...</span>
                  <div className="flex gap-1 ml-2">
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms'}}></span>
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms'}}></span>
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms'}}></span>
                  </div>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="flex-none bg-white dark:bg-slate-900 p-4 border-t border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-4xl mx-auto flex gap-2 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? "Listening..." : "Where do you want to go?"}
              className={`w-full resize-none rounded-xl border px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700 dark:text-slate-100 bg-white dark:bg-slate-800 placeholder-slate-400 dark:placeholder-slate-500 shadow-sm min-h-[56px] max-h-32 transition-colors ${isListening ? 'border-red-400 ring-2 ring-red-100' : 'border-slate-300 dark:border-slate-600'}`}
              rows={1}
              disabled={isLoading}
            />
            <button 
              onClick={toggleVoiceInput}
              className={`absolute right-3 bottom-3 p-1.5 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
              title="Voice Input"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          <button
            onClick={() => handleSendMessage()}
            disabled={isLoading || !inputValue.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 dark:disabled:bg-slate-700 text-white rounded-xl px-4 py-3 h-[56px] font-medium transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="hidden sm:inline">Send</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-4 sm:w-4 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <div className="max-w-4xl mx-auto mt-2 text-center">
            <p className="text-xs text-slate-400 dark:text-slate-500">VoyageAI can make mistakes. Check important info.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
