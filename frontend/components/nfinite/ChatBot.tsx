"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { X, Bot, User, ChevronRight, Phone, Loader, Send } from "lucide-react";
import Vapi from "@vapi-ai/web";
import {
    buildVapiMetadata,
    createEmbedSession,
    getSalesAgentConfigFromEnv,
    isVoiceSessionReady,
    querySalesAgent,
} from "@/lib/salesAgentClient";

interface Message {
    id: string;
    text: string;
    sender: "bot" | "user";
    options?: string[];
    isLoading?: boolean;
}

interface ChatBotProps {
    onClose: () => void;
}

const INITIAL_MESSAGE: Message = {
    id: "1",
    sender: "bot",
    text: "Hello! I am Alpha-Bot, your AI-powered sales assistant from Alpha-Devs. How can I help you today?",
    options: [
        "Show me your products",
        "How does consultancy work?",
        "Tell me about Alpha-Devs",
        "How can I contact the team?",
        "☎️ Call Now",
        "📅 Schedule a Call"
    ]
};

// Fallback responses for common quick questions
const FALLBACK_RESPONSES: Record<string, { text: string; options: string[] }> = {
    "Show me your products": {
        text: "We build high-performance digital solutions across 5 key categories: AI-Powered ERP, Computer Vision, SaaS, Ed-Tech, and Sales Intel. Which area interests you most?",
        options: ["AI & ERP Solutions", "Computer Vision & SOPs", "SaaS & Survey Tools", "Ed-Tech Platforms", "Back to Menu"]
    },
    "How does consultancy work?": {
        text: "We offer end-to-end AI & software consultancy: from architectural discovery and AI feasibility analysis to custom MVP development and production scaling. We build solutions tailored directly to your business goals.",
        options: ["Show me your products", "📅 Schedule a Call", "Back to Menu"]
    },
    "Tell me about Alpha-Devs": {
        text: "Alpha-Devs is an elite engineering studio specializing in AI agents, automated workflow systems, computer vision, and bespoke enterprise software built to drive high-impact growth.",
        options: ["Show me your products", "How does consultancy work?", "Back to Menu"]
    },
    "How can I contact the team?": {
        text: "You can book a direct strategy call with our leadership, connect to our live AI voice agent, or message us directly via our contact form.",
        options: ["☎️ Call Now", "📅 Schedule a Call", "Back to Menu"]
    },
    "AI & ERP Solutions": {
        text: "Our AI-Powered ERP solutions automate complex business operations, inventory tracking, financial analytics, and workflow automation with real-time intelligence.",
        options: ["📅 Schedule a Call", "☎️ Call Now", "Back to Menu"]
    },
    "Computer Vision & SOPs": {
        text: "We build advanced vision systems for quality control, automated inspection, safety compliance, and standard operating procedure tracking in real-time.",
        options: ["📅 Schedule a Call", "☎️ Call Now", "Back to Menu"]
    },
    "SaaS & Survey Tools": {
        text: "From high-scale SaaS architectures to customer feedback engines and intelligent survey platforms, we build resilient, high-conversion web apps.",
        options: ["📅 Schedule a Call", "☎️ Call Now", "Back to Menu"]
    },
    "Ed-Tech Platforms": {
        text: "We design engaging learning management systems, automated grading engines, and interactive student analytics dashboards powered by modern AI.",
        options: ["📅 Schedule a Call", "☎️ Call Now", "Back to Menu"]
    },
    "Back to Menu": {
        text: "Sure! What else would you like to know?",
        options: INITIAL_MESSAGE.options!
    },
    "Ask another question": {
        text: "What would you like to know? Feel free to type your question below or pick from our suggested topics:",
        options: INITIAL_MESSAGE.options!
    },
    "☎️ Call Now": {
        text: "Connecting you to our AI sales agent now...",
        options: []
    },
    "📅 Schedule a Call": {
        text: "Great! Let me redirect you to schedule a time that works best for you.",
        options: []
    }
};

export default function ChatBot({ onClose }: ChatBotProps) {
    const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
    const [inputValue, setInputValue] = useState("");
    const [isLoadingAgent, setIsLoadingAgent] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const isInitialMount = useRef(true);
    const vapiRef = useRef<Vapi | null>(null);

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            if (scrollRef.current) {
                scrollRef.current.scrollTop = 0;
            }
            return;
        }

        const timer = setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 50);

        return () => clearTimeout(timer);
    }, [messages]);

    useEffect(() => {
        return () => {
            try {
                vapiRef.current?.stop();
            } catch {
                /* ignore */
            }
        };
    }, []);

    const callSalesAgent = async (userQuestion: string): Promise<string> => {
        try {
            setIsLoadingAgent(true);
            const result = await querySalesAgent(userQuestion, getSalesAgentConfigFromEnv());
            if (result.ok) {
                return result.answer;
            }
            console.error("Sales agent error:", result.error);
        } catch (error) {
            console.error("Sales agent error:", error);
        } finally {
            setIsLoadingAgent(false);
        }

        return FALLBACK_RESPONSES[userQuestion]?.text ||
            "I'm having trouble connecting right now. Please reach out to our team directly.";
    };

    const handleOptionClick = async (option: string) => {
        if (option === "🛑 End Call") {
            try {
                vapiRef.current?.stop();
            } catch {
                /* ignore */
            }
            return;
        }

        // Handle direct voice call
        if (option === "☎️ Call Now") {
            const userMsg: Message = {
                id: Date.now().toString(),
                sender: "user",
                text: option
            };
            setMessages(prev => [...prev, userMsg]);

            // Show connecting message
            const connectingMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: "bot",
                text: "Connecting you to our AI sales agent now...",
                isLoading: true
            };
            setMessages(prev => [...prev, connectingMsg]);

            try {
                const salesAgent = getSalesAgentConfigFromEnv();
                if (!salesAgent.publishableKey) {
                    throw new Error(
                        "Missing NEXT_PUBLIC_SALES_AGENT_PUBLISHABLE_KEY — restart the Alpha Devs frontend after setting frontend/.env.local."
                    );
                }

                const sessionResult = await createEmbedSession(salesAgent);
                if (!sessionResult.ok) {
                    console.error("SalesAgent voice verification failed:", sessionResult.error, "Status:", sessionResult.status, "Url:", salesAgent.baseUrl);
                    const userMsg = sessionResult.status === 402
                        ? "Free trial or calling minute limit reached. Please schedule a call or contact support."
                        : "Unable to connect the voice assistant right now. Please try again in a moment or schedule a call.";
                    throw new Error(userMsg);
                }
                const data = sessionResult.session;
                const apiKey = (data.vapi_public_key || "").trim();
                const assistantId = (data.vapi_assistant_id || "").trim();

                if (!isVoiceSessionReady(data)) {
                    const backendReason =
                        typeof data?.message === "string" && data.message.trim().length > 0
                            ? data.message
                            : "Call setup is incomplete (missing Vapi public key or assistant id on SalesAgent).";
                    setMessages((prev) => {
                        const updated = [...prev];
                        updated.pop();
                        return [
                            ...updated,
                            {
                                id: (Date.now() + 2).toString(),
                                sender: "bot",
                                text: `${backendReason} Please schedule a call instead.`,
                                options: ["📅 Schedule a Call", "Back to Menu"],
                            },
                        ];
                    });
                    return;
                }

                // Mic permission up front — Vapi.start fails opaquely if denied
                if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
                    try {
                        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                        stream.getTracks().forEach((t) => t.stop());
                    } catch {
                        throw new Error(
                            "Microphone permission is required for voice calls. Allow mic access and try again."
                        );
                    }
                }

                // Use Web SDK with tenant metadata (HTML widget drops metadata → call dies)
                if (vapiRef.current) {
                    try {
                        vapiRef.current.stop();
                    } catch {
                        /* ignore */
                    }
                }
                const vapi = new Vapi(apiKey);
                vapiRef.current = vapi;

                vapi.on("call-start", () => {
                    setMessages((prev) => {
                        const updated = [...prev];
                        updated.pop();
                        return [
                            ...updated,
                            {
                                id: (Date.now() + 2).toString(),
                                sender: "bot",
                                text: "You're connected. Speak anytime — I'm listening.",
                                options: ["🛑 End Call", "Back to Menu"],
                            },
                        ];
                    });
                });

                vapi.on("call-end", () => {
                    setMessages((prev) => [
                        ...prev,
                        {
                            id: Date.now().toString(),
                            sender: "bot",
                            text: "Call ended. Anything else I can help with?",
                            options: ["☎️ Call Now", "📅 Schedule a Call", "Back to Menu"],
                        },
                    ]);
                });

                vapi.on("error", (err: unknown) => {
                    console.error("Vapi error:", err);
                    const detail =
                        err instanceof Error
                            ? err.message
                            : err && typeof err === "object"
                                ? ("message" in err && (err as any).message) || JSON.stringify(err)
                                : String(err);
                    setMessages((prev) => {
                        const updated = [...prev];
                        if (updated[updated.length - 1]?.isLoading) updated.pop();
                        return [
                            ...updated,
                            {
                                id: (Date.now() + 3).toString(),
                                sender: "bot",
                                text: `Voice call error: ${detail || "unknown"}. Please try again or schedule a call.`,
                                options: ["☎️ Call Now", "📅 Schedule a Call", "Back to Menu"],
                            },
                        ];
                    });
                });

                const maxSecs = data.remaining_seconds ? Math.min(data.remaining_seconds, 1800) : 1800;
                await vapi.start(assistantId, {
                    metadata: buildVapiMetadata(data),
                    maxDurationSeconds: maxSecs,
                    variableValues: {
                        tenantId: data.tenant_id,
                        tenant_id: data.tenant_id
                    }
                });
            } catch (error) {
                console.error("Voice call error:", error);
                const detail = error instanceof Error ? error.message : String(error);
                setMessages((prev) => {
                    const updated = [...prev];
                    updated.pop();
                    return [
                        ...updated,
                        {
                            id: (Date.now() + 2).toString(),
                            sender: "bot",
                            text: `Couldn't connect the voice call: ${detail}`,
                            options: ["☎️ Call Now", "📅 Schedule a Call", "Back to Menu"],
                        },
                    ];
                });
            }
            return;
        }

        // Handle schedule call option
        if (option === "📅 Schedule a Call") {
            const userMsg: Message = {
                id: Date.now().toString(),
                sender: "user",
                text: option
            };
            setMessages(prev => [...prev, userMsg]);

            setTimeout(() => {
                window.location.href = "/contact?type=booking";
            }, 300);
            return;
        }

        // Add user message
        const userMsg: Message = {
            id: Date.now().toString(),
            sender: "user",
            text: option
        };
        setMessages(prev => [...prev, userMsg]);

        // Check if we have a fallback response for this option
        if (FALLBACK_RESPONSES[option]) {
            setTimeout(() => {
                const response = FALLBACK_RESPONSES[option];
                const botMsg: Message = {
                    id: (Date.now() + 1).toString(),
                    sender: "bot",
                    text: response.text,
                    options: response.options
                };
                setMessages(prev => [...prev, botMsg]);
            }, 500);
        } else {
            // For other questions, call the Sales Agent API
            const loadingMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: "bot",
                text: "Let me find that information for you...",
                isLoading: true
            };
            setMessages(prev => [...prev, loadingMsg]);

            const answer = await callSalesAgent(option);

            setMessages(prev => {
                const updated = [...prev];
                // Remove loading message
                updated.pop();

                const botMsg: Message = {
                    id: (Date.now() + 2).toString(),
                    sender: "bot",
                    text: answer,
                    options: [
                        "Ask another question",
                        "☎️ Call Now",
                        "Back to Menu"
                    ]
                };
                return [...updated, botMsg];
            });
        }
    };

    const handleTextInput = async (text: string) => {
        if (!text.trim()) return;

        // Add user message
        const userMsg: Message = {
            id: Date.now().toString(),
            sender: "user",
            text: text
        };
        setMessages(prev => [...prev, userMsg]);

        // Check if we have an exact fallback response
        if (FALLBACK_RESPONSES[text]) {
            setTimeout(() => {
                const response = FALLBACK_RESPONSES[text];
                const botMsg: Message = {
                    id: (Date.now() + 1).toString(),
                    sender: "bot",
                    text: response.text,
                    options: response.options
                };
                setMessages(prev => [...prev, botMsg]);
            }, 300);
            return;
        }

        // Show loading state
        const loadingMsg: Message = {
            id: (Date.now() + 1).toString(),
            sender: "bot",
            text: "Connecting to our AI agent...",
            isLoading: true
        };
        setMessages(prev => [...prev, loadingMsg]);

        // Call Sales Agent
        const answer = await callSalesAgent(text);

        setMessages(prev => {
            const updated = [...prev];
            // Remove loading message
            if (updated.length > 0 && updated[updated.length - 1].isLoading) {
                updated.pop();
            }

            const botMsg: Message = {
                id: (Date.now() + 2).toString(),
                sender: "bot",
                text: answer,
                options: [
                    "Ask another question",
                    "☎️ Call Now",
                    "Back to Menu"
                ]
            };
            return [...updated, botMsg];
        });
    };

    return (
        <div className="w-full h-full bg-[#1A1D1B]/95 backdrop-blur-2xl rounded-[2rem] border border-white/10 shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3.5 bg-white/[0.02] border-b border-white/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-light-blue/20 flex items-center justify-center text-light-blue">
                        <Bot className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-xs tracking-tight">Alpha Sales Bot</h3>
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">AI Powered</span>
                        </div>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white cursor-pointer"
                    aria-label="Close chatbot"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Unified Messages & Options Scroll Container */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth">
                {messages.map((msg, index) => {
                    const isLatest = index === messages.length - 1;
                    return (
                        <div key={msg.id} className="space-y-3">
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div className={`flex gap-2.5 max-w-[88%] ${msg.sender === "user" ? "flex-row-reverse" : ""}`}>
                                    <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center ${
                                        msg.sender === "user" ? "bg-white/10 text-white" : "bg-light-blue/20 text-light-blue"
                                    }`}>
                                        {msg.sender === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                                    </div>
                                    <div className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                                        msg.sender === "user"
                                            ? "bg-white text-black font-medium"
                                            : "bg-white/[0.04] border border-white/5 text-gray-200"
                                    }`}>
                                        {msg.isLoading ? (
                                            <div className="flex items-center gap-2">
                                                <Loader className="w-4 h-4 animate-spin text-light-blue" />
                                                <span>{msg.text}</span>
                                            </div>
                                        ) : (
                                            msg.text
                                        )}
                                    </div>
                                </div>
                            </motion.div>

                            {/* Render interactive suggestions under the latest message */}
                            {isLatest && msg.options && msg.options.length > 0 && !isLoadingAgent && (
                                <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="pl-9.5 space-y-2"
                                >
                                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                                        Suggested
                                    </span>
                                    <div className="flex flex-col gap-1.5">
                                        {msg.options.map((option, i) => (
                                            <motion.button
                                                key={i}
                                                whileHover={{ scale: 1.01, x: 2 }}
                                                whileTap={{ scale: 0.99 }}
                                                onClick={() => handleOptionClick(option)}
                                                disabled={isLoadingAgent}
                                                className="w-full text-left py-2.5 px-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-light-blue/40 text-white/90 text-xs font-medium transition-all duration-200 flex items-center justify-between group cursor-pointer disabled:opacity-50"
                                            >
                                                <span className="truncate pr-2">{option}</span>
                                                {option.includes("☎️") ? (
                                                    <Phone className="w-3.5 h-3.5 shrink-0 text-light-blue opacity-70 group-hover:opacity-100 transition-opacity animate-pulse" />
                                                ) : (
                                                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-500 group-hover:text-light-blue transition-colors" />
                                                )}
                                            </motion.button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="p-3 bg-white/[0.02] border-t border-white/5 shrink-0">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (inputValue.trim()) {
                            handleTextInput(inputValue);
                            setInputValue("");
                        }
                    }}
                    className="flex items-center gap-2"
                >
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Ask me anything..."
                        disabled={isLoadingAgent}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs placeholder-gray-500 focus:outline-none focus:border-light-blue transition-colors disabled:opacity-50"
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim() || isLoadingAgent}
                        className="p-2.5 rounded-xl bg-white/10 hover:bg-light-blue hover:text-black text-white transition-all disabled:opacity-30 disabled:hover:bg-white/10 disabled:hover:text-white cursor-pointer disabled:cursor-not-allowed shrink-0"
                        aria-label="Send message"
                    >
                        <Send className="w-3.5 h-3.5" />
                    </button>
                </form>
            </div>

            {/* Footer */}
            <div className="py-2 px-4 text-center border-t border-white/5 shrink-0">
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Powered by Alpha AI Sales Agent</p>
            </div>
        </div>
    );
}
