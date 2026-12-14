/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { canOptimize } from "@/lib/image";

// Truncate long quotes to keep cards uniform
function truncateQuote(text: string, maxLength = 200): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, text.lastIndexOf(" ", maxLength)) + "…";
}

// Assign brand accent colors to avatars round-robin
const AVATAR_ACCENTS = [
    { bg: "bg-neon-purple/20", text: "text-neon-purple", ring: "ring-neon-purple/30" },
    { bg: "bg-neon-cyan/20",   text: "text-neon-cyan",   ring: "ring-neon-cyan/30"   },
    { bg: "bg-light-blue/20",  text: "text-light-blue",  ring: "ring-light-blue/30"  },
    { bg: "bg-neon-purple/20", text: "text-neon-purple", ring: "ring-neon-purple/30" },
    { bg: "bg-neon-cyan/20",   text: "text-neon-cyan",   ring: "ring-neon-cyan/30"   },
    { bg: "bg-light-blue/20",  text: "text-light-blue",  ring: "ring-light-blue/30"  },
];

interface TestimonialData {
    id: string;
    author: string;
    role: string;
    company: string;
    quote: string;
    image: string | null;
}

function StarRating() {
    return (
        <div className="flex items-center gap-0.5 mt-1.5">
            {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-3.5 h-3.5 fill-neon-purple text-neon-purple" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            ))}
            <span className="text-[11px] text-neon-purple font-semibold ml-1">5.0</span>
        </div>
    );
}

function TestimonialCard({ t, idx }: { t: TestimonialData; idx: number }) {
    const accent = AVATAR_ACCENTS[idx % AVATAR_ACCENTS.length];
    const initials = t.author
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
            className="relative flex flex-col bg-charcoal border border-white/[0.07] rounded-2xl p-5 sm:p-6 gap-4
                       hover:border-light-blue/20 hover:bg-charcoal/80 transition-all duration-300 group"
        >
            {/* Quote mark — top right */}
            <div className="absolute top-4 right-4 text-neon-purple/15 group-hover:text-neon-purple/25 transition-colors pointer-events-none">
                <svg className="w-9 h-9 fill-current" viewBox="0 0 40 40">
                    <path d="M0 20C0 8.954 8.954 0 20 0h4v8h-4c-6.627 0-12 5.373-12 12v2h16v18H0V20zm24 0c0-11.046 8.954-20 20-20h4v8h-4c-6.627 0-12 5.373-12 12v2h16v18H24V20z" />
                </svg>
            </div>

            {/* Header: avatar + name + stars */}
            <div className="flex items-start gap-3 pr-10">
                {t.image ? (
                    <Image
                        src={t.image}
                        alt={t.author}
                        width={56}
                        height={56}
                        unoptimized={!canOptimize(t.image)}
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover shrink-0 ring-2 ${accent.ring}`}
                    />
                ) : (
                    <div
                        className={`${accent.bg} ${accent.text} ${accent.ring}
                            w-12 h-12 sm:w-14 sm:h-14 rounded-full shrink-0 ring-2
                            flex items-center justify-center font-bold text-sm sm:text-base`}
                    >
                        {initials}
                    </div>
                )}

                <div className="min-w-0">
                    <p className="text-dark-navy font-bold text-sm sm:text-base leading-tight truncate">
                        {t.author}
                    </p>
                    <p className="text-light-blue text-xs mt-0.5 leading-snug">
                        {t.role}, {t.company}
                    </p>
                    <StarRating />
                </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-white/[0.06]" />

            {/* Quote text */}
            <p className="text-dark-navy/70 text-xs sm:text-sm leading-relaxed flex-1">
                "{truncateQuote(t.quote)}"
            </p>
        </motion.div>
    );
}

export default function Testimonials() {
    const [testimonials, setTestimonials] = useState<TestimonialData[]>([]);
    const [loading, setLoading] = useState(true);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

    useEffect(() => {
        const fetchTestimonials = async () => {
            try {
                const res = await fetch(`${API_URL}/api/testimonials`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.length > 0) setTestimonials(data);
                }
            } catch (err) {
                console.error("Failed to fetch testimonials", err);
            } finally {
                setLoading(false);
            }
        };
        fetchTestimonials();
    }, []);

    if (loading) return <div className="py-32 text-center text-light-blue/50 text-sm">Loading testimonials...</div>;
    if (testimonials.length === 0) return null;

    return (
        <section className="bg-cream py-20 sm:py-28 px-4 sm:px-6 overflow-hidden">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mb-12 sm:mb-16 text-center"
                >
                    <span className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-[0.3em] uppercase text-light-blue mb-4">
                        <span className="w-5 sm:w-6 h-px bg-light-blue" />
                        Client Testimonials
                        <span className="w-5 sm:w-6 h-px bg-light-blue" />
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-dark-navy leading-tight">
                        What Our{" "}
                        <span className="text-light-blue italic">Clients Are Saying</span>
                    </h2>
                </motion.div>

                {/* Responsive Grid: 1 col mobile → 2 col tablet → 3 col desktop */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                    {testimonials.map((t, idx) => (
                        <TestimonialCard key={t.id} t={t} idx={idx} />
                    ))}
                </div>
            </div>
        </section>
    );
}
