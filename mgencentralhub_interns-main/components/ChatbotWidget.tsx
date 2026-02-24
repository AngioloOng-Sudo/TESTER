// components/ChatbotWidget.tsxsss
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, Variants, Transition } from "framer-motion";
import { 
  X, 
  Send,
  User,
  Bot,
  Clock,
  HelpCircle,
  Phone,
  Globe,
  DollarSign,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  query: string;
  color: string;
}

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm **Microbot** 👋\nYour AI support assistant from **Microgenesis**. How can I help you today?",
      isUser: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [apiError, setApiError] = useState<string>("");
  const chatBoxRef = useRef<HTMLDivElement>(null);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Lock body scroll on mobile when chat is opens
  useEffect(() => {
    if (isMobile && isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobile, isOpen]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        if (chatBoxRef.current) {
          chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [messages, isTyping, isOpen]);

  // Quick actions configuration
  const quickActions: QuickAction[] = [
    {
      id: "live-agent",
      label: "Live Agent",
      icon: <Phone className="h-3.5 w-3.5" />,
      query: "I need to speak with a live agent",
      color: "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
    },
    {
      id: "pricing",
      label: "Pricing",
      icon: <DollarSign className="h-3.5 w-3.5" />,
      query: "What are your pricing plans?",
      color: "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
    },
    {
      id: "demo",
      label: "Schedule Demo",
      icon: <Calendar className="h-3.5 w-3.5" />,
      query: "I want to schedule a demo",
      color: "bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700"
    },
    {
      id: "features",
      label: "Features",
      icon: <HelpCircle className="h-3.5 w-3.5" />,
      query: "What features does Microgenesis offer?",
      color: "bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700"
    }
  ];

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsAnimatingOut(false);
    }, 300);
  };

  const callGeminiAPI = async (userInput: string): Promise<string> => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message: userInput 
        }),
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      return data.reply;
    } catch (error: unknown) {
      console.error('Error calling chat API:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      if (errorMessage.includes('API') || errorMessage.includes('network') || errorMessage.includes('fetch')) {
        throw new Error('I am experiencing connection issues. Please try again in a moment or contact support directly at 1-800-MICRO-GEN.');
      }
      
      throw error;
    }
  };

  // Fallback responses
  const getFallbackResponse = (userInput: string): string => {
    const lowerInput = userInput.toLowerCase();
    
    if (lowerInput.includes("live agent") || lowerInput.includes("speak with")) {
      return "📞 **Live Support**\n\nCall: **1-800-MICRO-GEN**\nEmail: support@microgenesis.com\n\n**Hours:**\n• Mon-Fri: 9AM-6PM EST\n• Sat: 10AM-2PM EST\n• Emergency: 24/7";
    }
    
    if (lowerInput.includes("pricing") || lowerInput.includes("price") || lowerInput.includes("cost")) {
      return "💰 **Pricing Plans**\n\n**Starter** - $99/mo\n• Basic features\n• Email support\n• 10 users\n\n**Business** - $299/mo\n• Advanced features\n• Phone & email\n• 50 users\n\n**Enterprise** - Custom\n• Full suite\n• 24/7 support\n• Unlimited";
    }
    
    if (lowerInput.includes("demo") || lowerInput.includes("schedule")) {
      return "📅 **Schedule a Demo**\n\n1. Website: mgenesis.com/demo\n2. Email: sales@microgenesis.com\n3. Phone: 1-800-MICRO-GEN\n\nOur team responds within 2 hours!";
    }
    
    if (lowerInput.includes("feature") || lowerInput.includes("what does") || lowerInput.includes("offer")) {
      return "✨ **Key Features**\n\n• **Security Suite** - Firewall, threat detection\n• **Cloud Solutions** - Storage, backup\n• **Analytics** - Real-time insights\n• **Integrations** - API, workflows\n• **Mobile Apps** - iOS & Android";
    }
    
    if (lowerInput.includes("contact") || lowerInput.includes("support") || lowerInput.includes("help")) {
      return "📞 **Contact Support**\n\nPhone: 1-800-MICRO-GEN\nEmail: support@microgenesis.com\nWeb: mgenesis.com/support\n\nAvailable Mon-Fri 9AM-6PM EST";
    }
    
    return "Thanks for your message! Our team will review it shortly. For immediate help, call 1-800-MICRO-GEN.\n\nNeed anything else?";
  };

  const handleSendMessage = async () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: trimmedInput,
      isUser: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);
    setApiError("");

    try {
      let botResponse: string;
      try {
        botResponse = await callGeminiAPI(trimmedInput);
      } catch (err) {
        console.error("Gemini API call failed, using fallback:", err);
        botResponse = getFallbackResponse(trimmedInput);
        setApiError("AI service temporarily unavailable. Showing pre-set response.");
      }
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        isUser: false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Error in handleSendMessage:", error);
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        text: "Sorry, I encountered an error. Please try again or contact support@microgenesis.com for assistance.",
        isUser: false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
      setApiError("Connection error. Please check your internet.");
    } finally {
      setIsTyping(false);
      if (!isMobile) {
        setTimeout(() => {
          const input = document.querySelector('input[type="text"]') as HTMLInputElement;
          input?.focus();
        }, 50);
      }
    }
  };

  const handleQuickAction = (query: string) => {
    setInputValue(query);
    setTimeout(() => {
      handleSendMessage();
    }, 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatMessageText = (text: string) => {
    return text.split('\n').map((line, index) => {
      if (line.startsWith('• ') || line.startsWith('- ')) {
        return (
          <div key={index} className="flex items-start gap-2 pl-1">
            <span className="text-xs md:text-[11px] mt-1.5">•</span>
            <span className="flex-1 text-sm md:text-xs">{line.substring(2)}</span>
          </div>
        );
      }
      if (line.includes('**')) {
        const parts = line.split('**');
        return (
          <div key={index} className="mb-1 text-sm md:text-xs">
            {parts.map((part, i) => 
              i % 2 === 1 ? (
                <strong key={i} className="font-semibold">{part}</strong>
              ) : (
                <span key={i}>{part}</span>
              )
            )}
          </div>
        );
      }
      return <div key={index} className="mb-1 text-sm md:text-xs">{line}</div>;
    });
  };

  const desktopVariants: Variants = {
    initial: { scale: 0.8, opacity: 0, y: 20 },
    animate: { 
      scale: 1, 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring", stiffness: 400, damping: 25 } as Transition
    },
    exit: { 
      scale: 0.8, 
      opacity: 0, 
      y: 20, 
      transition: { duration: 0.2 } as Transition
    }
  };

  const mobileVariants: Variants = {
    initial: { y: "100%", opacity: 0 },
    animate: { 
      y: 0, 
      opacity: 1, 
      transition: { type: "spring", stiffness: 300, damping: 30 } as Transition
    },
    exit: { 
      y: "100%", 
      opacity: 0, 
      transition: { duration: 0.3 } as Transition
    }
  };

  return (
    <>
      {/* Floating Button */}
      <div className={`fixed bottom-6 right-6 z-50 ${isOpen ? 'hidden md:block md:pointer-events-none md:opacity-0' : ''}`}>
        {!isOpen && !isAnimatingOut && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <Button
              onClick={() => setIsOpen(true)}
              className="rounded-full h-12 w-12 md:h-14 md:w-14 shadow-xl bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 hover:shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95"
              size="icon"
            >
              <div className="relative h-full w-full overflow-hidden rounded-full flex items-center justify-center">
                <Image
                  src="/logos/microbot_icon.png"
                  alt="Microbot"
                  fill
                  priority
                  className="object-contain scale-[1.6] translate-x-[10px]"
                />
              </div>
            </Button>
          </motion.div>
        )}
      </div>

      {/* Chat Window */}
      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            key="chat-window"
            variants={isMobile ? mobileVariants : desktopVariants}
            initial="initial"
            animate={isAnimatingOut ? "exit" : "animate"}
            exit="exit"
            // CHANGED: z-50 -> z-[9999] to cover any navigation bars
            className={`fixed z-[9999] flex flex-col 
              ${isMobile ? "inset-0 w-full h-[100dvh]" : "bottom-6 right-6 w-80 h-[500px]"}`}
          >
            <Card className={`
              flex-1 shadow-2xl border border-gray-200/50 dark:border-gray-700/50 
              flex flex-col overflow-hidden transition-opacity duration-300
              ${isMobile ? "rounded-none h-full bg-white dark:bg-gray-900" : "rounded-xl h-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl"}
              ${isAnimatingOut ? "opacity-80" : "opacity-100"}
            `}>
              {/* Header */}
              <div className="p-3 md:p-3 border-b border-gray-200/50 dark:border-gray-700/50 flex items-center justify-between bg-gradient-to-r from-blue-500 to-green-500 text-white shrink-0">
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 3, repeatDelay: 5 }}
                  >
                    <Avatar className="h-8 w-8 md:h-8 md:w-8 overflow-hidden relative
                      bg-[#0b1220]
                      bg-gradient-to-br from-blue-600/80 to-green-500/80
                      shadow-[0_0_20px_rgba(59,130,246,0.45)]
                      border border-white/20">
                      <div className="absolute inset-0" />
                      <AvatarImage
                        src="/logos/microbot_icon.png"
                        alt="Microbot"
                        className="scale-[1.6] translate-x-[6px] translate-y-[3px]"
                      />
                      <AvatarFallback className="text-white text-xs font-bold">
                        MB
                      </AvatarFallback>
                    </Avatar>
                  </motion.div>
                  <div>
                    <h3 className="font-bold text-sm md:text-xs">Microbot AI</h3>
                    <p className="text-xs md:text-[10px] opacity-90">Microgenesis Support</p>
                  </div>
                </div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 md:h-7 md:w-7 text-white/80 hover:text-white hover:bg-white/20 transition-colors"
                    onClick={handleClose}
                  >
                    <X className="h-5 w-5 md:h-3.5 md:w-3.5" />
                  </Button>
                </motion.div>
              </div>

              {/* API Error Alert */}
              {apiError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800/30 shrink-0"
                >
                  <p className="text-[10px] text-amber-700 dark:text-amber-300 flex items-center gap-1">
                    <span>⚠️</span>
                    {apiError}
                  </p>
                </motion.div>
              )}

              {/* Chat Content */}
              <div className="flex-1 flex flex-col min-h-0">
                {/* Quick Actions */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="p-3 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-b from-gray-50/50 to-transparent dark:from-gray-800/30 shrink-0"
                >
                  <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-2">Quick questions:</p>
                  <div className="grid grid-cols-2 gap-2 md:gap-1.5">
                    {quickActions.map((action) => (
                      <motion.button
                        key={action.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleQuickAction(action.query)}
                        className={`text-xs h-9 md:h-7 ${action.color} text-white border-0 rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5`}
                      >
                        {action.icon}
                        {action.label}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>

                {/* Chat Messages */}
                <div
                  ref={chatBoxRef}
                  className="flex-1 overflow-y-auto p-3 space-y-4"
                >
                  {messages.map((msg, index) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`flex ${msg.isUser ? "justify-end" : "justify-start"}`}
                    >
                      <motion.div
                        whileHover={{ scale: 1.01 }}
                        className={`max-w-[85%] rounded-xl p-3 md:p-2.5 ${
                          msg.isUser
                            ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-sm"
                            : "bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 text-gray-800 dark:text-gray-200 rounded-bl-sm"
                        } shadow-sm`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <motion.div
                            whileHover={{ rotate: 5 }}
                            className={`p-0.5 rounded-full ${msg.isUser ? 'bg-blue-400/80' : 'bg-green-400/80'}`}
                          >
                            {msg.isUser ? (
                              <User className="h-3 w-3 md:h-2.5 md:w-2.5 text-white" />
                            ) : (
                              <Bot className="h-3 w-3 md:h-2.5 md:w-2.5 text-white" />
                            )}
                          </motion.div>
                          <span className="text-xs md:text-[10px] font-medium">
                            {msg.isUser ? "You" : "Microbot"}
                          </span>
                        </div>
                        <div className="leading-relaxed">
                          {formatMessageText(msg.text)}
                        </div>
                        <div className={`text-[10px] mt-1.5 flex items-center gap-1 ${msg.isUser ? "text-blue-100/80" : "text-gray-500"}`}>
                          <Clock className="h-2.5 w-2.5" />
                          {msg.timestamp}
                        </div>
                      </motion.div>
                    </motion.div>
                  ))}
                  
                  {/* Typing Indicator */}
                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex justify-start"
                    >
                      <div className="max-w-[85%] p-3 md:p-2.5 rounded-xl bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-bl-sm">
                        <div className="flex items-center gap-2">
                          <div className="flex space-x-1">
                            <motion.span
                              animate={{ y: [0, -3, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                              className="w-1.5 h-1.5 rounded-full bg-gray-400"
                            />
                            <motion.span
                              animate={{ y: [0, -3, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                              className="w-1.5 h-1.5 rounded-full bg-gray-400"
                            />
                            <motion.span
                              animate={{ y: [0, -3, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                              className="w-1.5 h-1.5 rounded-full bg-gray-400"
                            />
                          </div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">
                            Microbot is thinking...
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Input Area */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  // Ensure pb-safe is used to handle iPhone Home Bar when covering nav
                  className="p-3 border-t border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm shrink-0 pb-safe md:pb-3"
                >
                  <div className="flex gap-2 md:gap-1.5">
                    <Input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Ask about products, support..."
                      className="flex-1 text-sm md:text-xs h-10 md:h-8 border-gray-300/80 dark:border-gray-600/80 bg-white/90 dark:bg-gray-800/90 focus:ring-1 focus:ring-blue-500/50"
                      disabled={isTyping}
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSendMessage}
                      disabled={!inputValue.trim() || isTyping}
                      className="h-10 w-10 md:h-8 md:w-8 rounded-lg bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                    >
                      <Send className="h-4 w-4 md:h-3.5 md:w-3.5 text-white" />
                    </motion.button>
                  </div>
                  <div className="flex justify-between items-center mt-2 md:mt-1.5 px-0.5">
                    <div className="text-[10px] text-gray-500/80 dark:text-gray-400/80 flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      <span>Support: 1-800-MICRO-GEN</span>
                    </div>
                    <div className="text-[10px] text-gray-500/80 dark:text-gray-400/80">
                      AI Powered
                    </div>
                  </div>
                </motion.div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatbotWidget;