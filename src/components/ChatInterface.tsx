import React, { useState, useRef, useEffect } from "react";
import { Rocket, Menu, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { ScrollArea } from "@/components/ui/scroll-area";
import { chatWithGemini, Message } from "../services/geminiService";
import { motion, AnimatePresence } from "motion/react";

const INITIAL_MESSAGE: Message = {
  role: "model",
  content: "Greetings, explorer! I am Cosmos AI. Ask me anything about the universe, from the rings of Saturn to the mysteries of black holes.",
};

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await chatWithGemini(messages, input);
      const modelMessage: Message = { role: "model", content: response };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-accent rounded-full flex items-center justify-center">
            <Rocket className="w-3 h-3 text-accent" />
          </div>
          <h1 className="text-lg font-bold tracking-widest text-accent uppercase">COSMOS AI</h1>
        </div>
        <button 
          className="lg:hidden text-text-muted hover:text-text-main"
          onClick={() => setIsSidebarOpen(false)}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex flex-col gap-8 flex-1 overflow-hidden">
        <section>
          <h3 className="text-[11px] uppercase tracking-[0.1em] text-text-muted font-medium mb-4">Mission History</h3>
          <div className="space-y-1">
            {[
              "Mars Rover Trajectory",
              "JWST Deep Field Specs",
              "Apollo 11 Landing Site",
              "Artemis III Timeline",
              "Voyager 1 Distance"
            ].map((item, i) => (
              <button
                key={item}
                className={`w-full text-left py-3 text-sm border-b border-border-subtle transition-colors ${
                  i === 0 ? "text-accent font-medium" : "text-text-muted hover:text-text-main"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-auto">
          <h3 className="text-[11px] uppercase tracking-[0.1em] text-text-muted font-medium mb-4">Astro Tools</h3>
          <div className="space-y-1">
            {["Star Map Generator", "Atmospheric Analysis"].map((item) => (
              <button
                key={item}
                className="w-full text-left py-3 text-sm border-b border-border-subtle text-text-muted hover:text-text-main transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-bg-dark text-text-main font-sans overflow-hidden relative">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-[280px] bg-sidebar-bg border-r border-border-subtle p-6 z-50 lg:hidden flex flex-col"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] flex-col border-r border-border-subtle bg-sidebar-bg p-6">
        <SidebarContent />
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative bg-[radial-gradient(circle_at_70%_30%,#0c1222_0%,#050507_70%)] w-full">
        {/* Header */}
        <header className="flex items-center justify-between px-4 lg:px-10 py-4 lg:py-6 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <button 
              className="lg:hidden p-2 -ml-2 text-text-muted hover:text-text-main"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-base lg:text-lg font-medium">Exploration Console</h2>
              <p className="text-xs lg:text-sm text-text-muted hidden sm:block">Analyzing telemetry from deep space probes...</p>
            </div>
          </div>
          <div className="bg-accent/10 border border-accent/20 text-accent px-2 lg:px-3 py-1 rounded-full text-[10px] lg:text-xs font-medium whitespace-nowrap">
            Orbital Sync Active
          </div>
        </header>

        {/* Messages */}
        <ScrollArea className="flex-1" ref={scrollRef}>
          <div className="max-w-4xl mx-auto p-4 lg:p-10 flex flex-col gap-6 lg:gap-8">
            <AnimatePresence initial={false}>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 lg:gap-4 max-w-[90%] lg:max-w-[80%] ${msg.role === "user" ? "self-end flex-row-reverse" : "self-start"}`}
                >
                  <div className="w-8 h-8 lg:w-9 lg:h-9 bg-card-bg border border-border-subtle rounded-lg flex-shrink-0 flex items-center justify-center text-base lg:text-lg">
                    {msg.role === "user" ? "👨‍🚀" : "🛰️"}
                  </div>
                  <div className={`bubble px-4 lg:px-5 py-3 lg:py-4 rounded-xl text-sm lg:text-[15px] leading-relaxed ${
                    msg.role === "user" 
                      ? "bg-accent text-white" 
                      : "bg-card-bg border border-border-subtle text-text-main"
                  }`}>
                    <div className={`prose prose-sm max-w-none ${msg.role === "user" ? "text-white prose-invert" : "prose-invert"}`}>
                      <ReactMarkdown>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {isLoading && (
              <div className="flex gap-3 lg:gap-4 self-start">
                <div className="w-8 h-8 lg:w-9 lg:h-9 bg-card-bg border border-border-subtle rounded-lg flex items-center justify-center text-base lg:text-lg">
                  🛰️
                </div>
                <div className="bg-card-bg border border-border-subtle px-4 lg:px-5 py-3 lg:py-4 rounded-xl flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-text-muted/40 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-text-muted/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-text-muted/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <footer className="p-4 lg:p-10 bg-gradient-to-t from-bg-dark via-bg-dark/60 to-transparent">
          <div className="max-w-4xl mx-auto">
            <div className="bg-card-bg border border-border-subtle rounded-2xl p-2 lg:p-4 flex items-center gap-2 lg:gap-4">
              <span className="hidden sm:inline opacity-50 text-accent ml-2">✧</span>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask about the cosmos..."
                className="flex-1 bg-transparent border-none text-white text-sm lg:text-[15px] outline-none placeholder:text-text-muted/50 px-2"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="bg-accent hover:bg-accent/90 text-white px-3 lg:px-4 py-2 rounded-lg font-semibold text-xs lg:text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                TRANSMIT
              </button>
            </div>
            <div className="flex gap-2 lg:gap-3 mt-3 lg:mt-4 overflow-x-auto no-scrollbar pb-2">
              {["Saturn's Rings", "Voyager Gold Record", "Black Hole Horizons"].map((chip) => (
                <button
                  key={chip}
                  onClick={() => setInput(`Tell me about ${chip}`)}
                  className="bg-white/[0.03] border border-border-subtle px-3 lg:px-3.5 py-1 lg:py-1.5 rounded-full text-[10px] lg:text-xs text-text-muted hover:text-text-main hover:bg-white/[0.06] transition-colors whitespace-nowrap"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}


