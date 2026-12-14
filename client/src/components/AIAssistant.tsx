import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { 
  Loader2, 
  Send, 
  X, 
  Sparkles, 
  Bot, 
  Globe, 
  Minimize2, 
  Maximize2, 
  Volume2, 
  VolumeX, 
  RefreshCw,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { useAuth } from '@/context/AuthProvider';
import { useLocation } from 'react-router-dom';
import api from '@/lib/api';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

const defaultMessages: Message[] = [
  {
    id: 'welcome-msg',
    content: "Greetings! I am the **UNESCO EduSphere AI Mentor**, your digital tutor and educational navigator. I am here to guide your study pathways, assist with curriculum concepts, and provide resources aligned with UN SDG 4 global education standards. How may I assist your learning today?",
    sender: 'ai',
    timestamp: new Date()
  }
];

const getContextualPrompts = (pathname: string) => {
  if (pathname.includes('/courses')) {
    return [
      "What beginner courses align with UN SDG 4?",
      "Tell me about the Quantum Computing track",
      "How are certificate credentials verified?",
      "Recommend foundational coding courses"
    ];
  } else if (pathname.includes('/course-detail')) {
    return [
      "What are the prerequisites for this syllabus?",
      "How does the course completion quiz work?",
      "Can I receive a verifiable PDF certificate?",
      "Explain the key learning points in plain terms"
    ];
  } else if (pathname.includes('/dashboard')) {
    return [
      "How can I accelerate my module completion?",
      "Where are my issued UNESCO certificates?",
      "Recommend my next technical milestone"
    ];
  } else {
    return [
      "What is the UNESCO EduSphere initiative?",
      "How do open verifiable certificates work?",
      "Which learning tracks are currently open?",
      "How can educators contribute curriculum?"
    ];
  }
};

export function AIAssistant() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>(defaultMessages);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [contextualPrompts, setContextualPrompts] = useState<string[]>([]);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const { user } = useAuth();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setContextualPrompts(getContextualPrompts(location.pathname));
  }, [location.pathname]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
    }
  }, [isOpen, isMinimized]);

  // Personalized greeting when authenticated
  useEffect(() => {
    if (user && messages.length === 1) {
      const userGreeting: Message = {
        id: generateId(),
        content: `Welcome to your global study session, **${user.name}**! I am ready to assist you across your enrolled tracks and course milestones.`,
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, userGreeting]);
    }
  }, [user]);

  // Voice narration helper using browser SpeechSynthesis
  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*#_`]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis unsupported or blocked
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend || inputValue).trim();
    if (!messageContent || isLoading) return;

    const userMessage: Message = {
      id: generateId(),
      content: messageContent,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await api.post('/ai/chat', {
        message: messageContent
      });

      const replyContent = response.data?.message || response.data?.reply || "I am processing your inquiry according to global curriculum standards.";
      
      const aiMessage: Message = {
        id: generateId(),
        content: replyContent,
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      speakText(replyContent);
    } catch (error) {
      // Graceful offline fallback providing educational guidance
      const fallbackReplies = [
        "EduSphere courses feature self-paced modules, interactive video walkthroughs, and end-of-unit knowledge checks. When you attain 100% completion, your cryptographically verifiable UNESCO certificate is issued automatically.",
        "To explore courses across engineering, quantum sciences, and data literacy, visit the **Curriculum & Tracks** page in the top navigation. Enrollment is open to learners globally.",
        "Under UN Sustainable Development Goal 4, all course materials are designed to be accessible and universally verifiable. Let me know which academic subject you would like to explore."
      ];
      const randomFallback = fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];

      const fallbackMsg: Message = {
        id: generateId(),
        content: randomFallback,
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, fallbackMsg]);
      speakText(randomFallback);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handlePromptClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  return (
    <>
      {/* Floating Holographic Toggle Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          <Button
            onClick={() => setIsOpen(true)}
            className="group relative h-14 w-14 rounded-full bg-gradient-to-tr from-primary via-primary to-accent p-0 shadow-neon-blue transition-all duration-300 hover:scale-110 active:scale-95"
            aria-label="Open UNESCO AI Mentor"
          >
            {/* Ambient Pulsing Glow Ring */}
            <span className="absolute -inset-1 rounded-full bg-accent/30 blur-sm animate-pulse-glow" />
            
            <div className="relative flex items-center justify-center w-full h-full text-white">
              <Bot className="h-7 w-7 transition-transform group-hover:rotate-12" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-accent items-center justify-center">
                  <Sparkles className="w-2.5 h-2.5 text-black" />
                </span>
              </span>
            </div>
          </Button>
        </div>
      )}

      {/* Floating Holographic Mentor Window */}
      {isOpen && (
        <div
          className={cn(
            "fixed z-50 transition-all duration-300 flex flex-col glass-card border border-primary/30 shadow-2xl rounded-2xl overflow-hidden",
            isMinimized 
              ? "bottom-6 right-6 w-80 h-16" 
              : "bottom-4 right-4 sm:bottom-6 sm:right-6 w-[calc(100vw-2rem)] sm:w-[420px] h-[580px] max-h-[85vh]"
          )}
        >
          {/* Header Bar */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-primary/20 via-background/80 to-accent/20 border-b border-border/80 flex items-center justify-between backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-sm">
                <Bot className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-bold text-sm text-foreground leading-tight">
                    EduSphere AI Mentor
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-accent/20 text-accent border border-accent/30 uppercase">
                    UNESCO
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] text-muted-foreground font-medium">
                    Global Academic Tutor Online
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 text-muted-foreground">
              {/* Voice TTS Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-md hover:text-primary"
                onClick={() => setVoiceEnabled(prev => !prev)}
                title={voiceEnabled ? "Mute Voice Narration" : "Enable Voice Narration"}
              >
                {voiceEnabled ? <Volume2 className="h-4 w-4 text-accent" /> : <VolumeX className="h-4 w-4" />}
              </Button>

              {/* Minimize Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-md hover:text-foreground"
                onClick={() => setIsMinimized(prev => !prev)}
                title={isMinimized ? "Expand" : "Minimize"}
              >
                {isMinimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
              </Button>

              {/* Close Window */}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-md hover:text-destructive"
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Main Body (hidden when minimized) */}
          {!isMinimized && (
            <>
              {/* Conversation Stream */}
              <ScrollArea className="flex-1 p-4 space-y-4">
                <div className="space-y-3.5 pb-2">
                  {messages.map((message) => {
                    const isAi = message.sender === 'ai';
                    return (
                      <div
                        key={message.id}
                        className={cn(
                          "flex gap-2.5 max-w-[88%]",
                          isAi ? "mr-auto" : "ml-auto flex-row-reverse"
                        )}
                      >
                        {isAi && (
                          <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
                            <Bot className="w-3.5 h-3.5" />
                          </div>
                        )}

                        <div
                          className={cn(
                            "rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-sm",
                            isAi
                              ? "bg-card/90 border border-border/80 text-foreground rounded-tl-sm backdrop-blur-md"
                              : "bg-primary text-primary-foreground font-medium rounded-tr-sm shadow-neon-blue"
                          )}
                        >
                          <div className="whitespace-pre-wrap">{message.content}</div>
                          <div
                            className={cn(
                              "text-[9px] mt-1 text-right opacity-60",
                              isAi ? "text-muted-foreground" : "text-primary-foreground"
                            )}
                          >
                            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Typing Loader Indicator */}
                  {isLoading && (
                    <div className="flex gap-2.5 max-w-[80%] mr-auto">
                      <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      </div>
                      <div className="rounded-2xl rounded-tl-sm bg-card border border-border p-3 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" />
                        <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0.2s]" />
                        <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Contextual Recommendation Chips */}
              {contextualPrompts.length > 0 && (
                <div className="px-3 py-2 bg-muted/40 border-t border-border/60 overflow-x-auto no-scrollbar flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-accent flex-shrink-0 ml-1" />
                  {contextualPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePromptClick(prompt)}
                      className="text-[11px] whitespace-nowrap px-2.5 py-1 rounded-full bg-card/80 hover:bg-primary/20 text-muted-foreground hover:text-primary border border-border/80 transition-colors flex-shrink-0"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Input Footer */}
              <div className="p-3 bg-card/90 border-t border-border/80 backdrop-blur-xl">
                <div className="flex items-center gap-2">
                  <Input
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask your UNESCO tutor anything..."
                    className="h-10 text-xs sm:text-sm bg-background/80 border-border/80 focus-visible:ring-primary rounded-xl"
                    disabled={isLoading}
                  />
                  <Button
                    onClick={() => handleSendMessage()}
                    disabled={isLoading || !inputValue.trim()}
                    className="h-10 w-10 p-0 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-neon-blue flex-shrink-0"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </div>
                <div className="flex justify-between items-center px-1 mt-1.5 text-[10px] text-muted-foreground/70">
                  <span>Press Enter to send</span>
                  <span>UNESCO SDG 4 Digital Knowledge Network</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
