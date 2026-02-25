import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, Transition, Variants } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import api from "@/src/lib/api";
import { useAuth } from "@/src/contexts/AuthContext";
import { 
  X, 
  Send, 
  Bot, 
  User,
  Loader2,
  Clock,
  Search,
  Activity,
  HelpCircle,
  Users,
  RefreshCw
} from 'lucide-react';
import { SystemCard } from './AISystemCard';
import { SystemStatusCard } from './AISystemStatusCard';
import { AIAssistantResponse, ChatMessage, System } from '@/src/types/system';
import Image from 'next/image';

interface EmployeeChatbotWidgetProps {
  isOpen?: boolean;
  onToggle?: (isOpen: boolean) => void;
  initialInput?: string;
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  query: string;
  color: string;
  action?: 'onboarding' | 'department';
}

// Onboarding localStorage keys - must match useOnboarding hook
const ONBOARDING_KEYS = {
  employee: "onboarding_employee_done",
  admin: "onboarding_admin_done",
  client: "onboarding_client_done",
};

export const EmployeeChatbotWidget: React.FC<EmployeeChatbotWidgetProps> = ({ 
  isOpen: externalIsOpen, 
  onToggle,
  initialInput
}) => {
  const { userRole } = useAuth();
  const [isOpen, setIsOpen] = useState(externalIsOpen || false);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  // --- ADDED MISSING STATE DECLARATIONS HERE ---
  const [isMobile, setIsMobile] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // --- ADDED MISSING REFS HERE ---
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      content: 'Hello! I\'m **Microbot** 👋\nYour internal systems assistant. I can help you find systems, check status, and get onboarding help. How can I assist you today?',
      isUser: false,
      timestamp: new Date(),
      type: 'text'
    }
  ]);

  const quickActions: QuickAction[] = [
    {
      id: "onboarding",
      label: "Onboarding",
      icon: <HelpCircle className="h-3.5 w-3.5" />,
      query: "What systems should I use?",
      color: "bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700",
      action: "onboarding",
    },
    {
      id: "department",
      label: "Department",
      icon: <Users className="h-3.5 w-3.5" />,
      query: "Show me systems for my role",
      color: "bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700",
      action: "department",
    },
  ];

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Lock body scroll on mobile when chat is open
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

  // Sync with external control
  useEffect(() => {
    if (externalIsOpen !== undefined) {
      setIsOpen(externalIsOpen);
    }
  }, [externalIsOpen]);

  // Set initial input when provided
  useEffect(() => {
    if (initialInput && isOpen) {
      setInput(initialInput);
    }
  }, [initialInput, isOpen]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        if (messagesEndRef.current) {
          messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  }, [messages, isLoading, isOpen]);

  // Focus input when opening
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsAnimatingOut(false);
      onToggle?.(false);
    }, 300);
  };

  const handleToggle = () => {
    if (isOpen) {
      handleClose();
    } else {
      const newState = true;
      setIsOpen(newState);
      setIsAnimatingOut(false);
      onToggle?.(newState);
    }
  };

  // Function to clear onboarding completed key
  const clearOnboarding = () => {
    // Determine the correct key based on user role
    let onboardingKey: string | null = null;
    
    if (userRole === 'employee') {
      onboardingKey = ONBOARDING_KEYS.employee;
    } else if (userRole === 'admin') {
      onboardingKey = ONBOARDING_KEYS.admin;
    } else if (userRole === 'client') {
      onboardingKey = ONBOARDING_KEYS.client;
    }
    
    // Clear the key from localStorage if it exists
    if (onboardingKey) {
      localStorage.removeItem(onboardingKey);
      console.log(`Onboarding reset: ${onboardingKey} cleared`);
    }
    
    // Force page reload to restart the onboarding tour
    window.location.reload();
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: input,
      isUser: true,
      timestamp: new Date(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Get JWT token from localStorage
      const accessToken = typeof window !== 'undefined' 
        ? localStorage.getItem('accessToken') 
        : null;

      if (!accessToken) {
        throw new Error('No authentication token found. Please log in again.');
      }

      const response = await api.post("/ai/employee-assistant/", {
        query: input,
      });

      const data: AIAssistantResponse = response.data;

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: data.reply,
        isUser: false,
        timestamp: new Date(),
        type: data.type,
        systems: data.systems,
        statusSystem: data.statusSystem
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error: any) {
      let errorText =
        error instanceof Error
          ? error.message
          : 'Sorry, I encountered an error. Please try again or contact IT support.';

      if (error?.response?.status === 401) {
        errorText = 'Authentication failed. Please log in again.';
      } else if (error?.response?.status === 403) {
        errorText = 'You do not have permission to access the AI assistant.';
      } else if (error?.response?.status === 404) {
        errorText = 'AI assistant service is currently unavailable.';
      } else if (error?.response?.status) {
        errorText = `API error: ${error.response.status}`;
      }

      console.error('Chat error:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: `Sorry: ${errorText}`,
        isUser: false,
        timestamp: new Date(),
        type: 'text'
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickAction = (action: QuickAction) => {
    // If onboarding action, clear the onboarding key first
    if (action.action === 'onboarding') {
      clearOnboarding();
      return;
    }
    
    // For other actions, just send the message
    setInput(action.query);
    setTimeout(() => {
      sendMessage();
    }, 100);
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

  const renderMessage = (message: ChatMessage) => {
    if (message.isUser) {
      return (
        <motion.div
          key={message.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-end mb-4"
        >
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="max-w-[85%] rounded-xl p-3 md:p-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-sm shadow-sm"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <motion.div
                whileHover={{ rotate: 5 }}
                className="p-0.5 rounded-full bg-blue-400/80"
              >
                <User className="h-3 w-3 md:h-2.5 md:w-2.5 text-white" />
              </motion.div>
              <span className="text-xs md:text-[10px] font-medium">You</span>
            </div>
            <div className="leading-relaxed">
              <div className="text-sm md:text-xs">{message.content}</div>
            </div>
            <div className="text-[10px] mt-1.5 flex items-center gap-1 text-blue-100/80">
              <Clock className="h-2.5 w-2.5" />
              {formatTime(message.timestamp)}
            </div>
          </motion.div>
        </motion.div>
      );
    }

    return (
      <motion.div
        key={message.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-start mb-4"
      >
        <div className="w-full">
          <div className="flex items-start gap-2">
            <div className="space-y-3 flex-1">
              {/* AI Response Text */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                className="max-w-[85%] rounded-xl p-3 md:p-2.5 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 text-gray-800 dark:text-gray-200 rounded-bl-sm shadow-sm"
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="p-0.5 rounded-full bg-green-400/80">
                    <Bot className="h-3 w-3 md:h-2.5 md:w-2.5 text-white" />
                  </div>
                  <span className="text-xs md:text-[10px] font-medium">Microbot</span>
                </div>
                <div className="leading-relaxed">
                  {formatMessageText(message.content)}
                </div>
                <div className="text-[10px] mt-1.5 flex items-center gap-1 text-gray-500">
                  <Clock className="h-2.5 w-2.5" />
                  {formatTime(message.timestamp)}
                </div>
              </motion.div>
              
              {/* Systems Grid (if type is 'systems') */}
              {message.type === 'systems' && message.systems && message.systems.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="mt-4 w-full"
                >
                  <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-3">
                    Related Systems ({message.systems.length})
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {message.systems.map((system) => (
                      <SystemCard key={system.id} system={system} compact />
                    ))}
                  </div>
                </motion.div>
              )}
              
              {/* System Status Card (if type is 'status') */}
              {message.type === 'status' && message.statusSystem && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="mt-4 w-full"
                >
                  <SystemStatusCard system={message.statusSystem} />
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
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
              onClick={handleToggle}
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
              className={`fixed z-[9999] flex flex-col 
                ${isMobile ? "inset-0 w-full h-[100dvh]" : "bottom-6 right-6 w-80 h-[500px]"}`}
            >
              <div className={`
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
                      <div className="h-8 w-8 md:h-8 md:w-8 overflow-hidden relative rounded-full
                        bg-[#0b1220]
                        bg-gradient-to-br from-blue-600/80 to-green-500/80
                        shadow-[0_0_20px_rgba(59,130,246,0.45)]
                        border border-white/20">
                        <div className="absolute inset-0" />
                        <Image
                          src="/logos/microbot_icon.png"
                          alt="Microbot"
                          fill
                          className="scale-[1.6] translate-x-[6px] translate-y-[3px]"
                        />
                      </div>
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
                          onClick={() => handleQuickAction(action)}
                          className={`text-xs h-9 md:h-7 ${action.color} text-white border-0 rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5`}
                        >
                          {action.icon}
                          {action.label}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>

                  {/* Chat Messages */}
                  <ScrollArea className="flex-1 p-3 space-y-3">
                  {messages.map(renderMessage)}
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex justify-start"
                    >
                      <div className="flex items-start gap-2">
                        <div className="p-0.5 rounded-full bg-green-400/80">
                          <Bot className="h-3 w-3 md:h-2.5 md:w-2.5 text-white" />
                        </div>
                        <div className="bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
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
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Thinking...
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                    <div ref={messagesEndRef} />
                  </ScrollArea>

                  {/* Input Area */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-3 border-t border-gray-200/50 dark:border-gray-700/50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm shrink-0 pb-safe md:pb-3"
                  >
                    <div className="flex gap-2 md:gap-1.5">
                      <Input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Ask about systems, status, or onboarding..."
                        className="flex-1 text-sm md:text-xs h-10 md:h-8 border-gray-300/80 dark:border-gray-600/80 bg-white/90 dark:bg-gray-800/90 focus:ring-1 focus:ring-blue-500/50"
                        disabled={isLoading}
                      />
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={sendMessage}
                        disabled={!input.trim() || isLoading}
                        className="h-10 w-10 md:h-8 md:w-8 rounded-lg bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                      >
                        <Send className="h-4 w-4 md:h-3.5 md:w-3.5 text-white" />
                      </motion.button>
                    </div>
                    <div className="flex justify-between items-center mt-2 md:mt-1.5 px-0.5">
                      <div className="text-[10px] text-gray-500/80 dark:text-gray-400/80">
                        Try: "What systems does QA use?"
                      </div>
                      <div className="text-[10px] text-gray-500/80 dark:text-gray-400/80">
                        AI Powered
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
    </>
  );
};
