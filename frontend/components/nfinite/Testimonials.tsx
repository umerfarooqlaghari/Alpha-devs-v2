/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState, useEffect } from "react";

// Helper: truncate long quotes to keep the carousel clean
function truncateQuote(text: string, maxLength = 220): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, text.lastIndexOf(" ", maxLength)) + "…";
}

interface TestimonialData {
    id: string;
    author: string;
    role: string;
    company: string;
    quote: string;
    image: string | null;
}

export default function Testimonials() {
    const [activeIndex, setActiveIndex] = useState(0);
    const [testimonials, setTestimonials] = useState<TestimonialData[]>([]);
    const [loading, setLoading] = useState(true);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

    // Fetch Testimonials from DB
    useEffect(() => {
        const fetchTestimonials = async () => {
            try {
                const res = await fetch(`${API_URL}/api/testimonials`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.length > 0) {
                        setTestimonials(data);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch testimonials", err);
            } finally {
                setLoading(false);
            }
        };

        fetchTestimonials();
    }, []);

    // Auto-rotate
    useEffect(() => {
        if (testimonials.length === 0) return;
        const interval = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % testimonials.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [testimonials.length]);

    if (loading) return <div className="py-32 text-center text-white">Loading testimonials...</div>;
    if (testimonials.length === 0) return null;

    return (
        <section className="bg-cream py-32 px-6 overflow-hidden">
            <div className="max-w-6xl mx-auto">
                <div className="mb-16 text-center">
                    <span className="text-sm font-bold tracking-widest uppercase text-white mb-4 block">
                        Client Success
                    </span>
                    <h2 className="text-4xl md:text-6xl font-bold leading-tight text-white">
                        Trusted by Industry Leaders
                    </h2>
                </div>

                <div className="relative max-w-4xl mx-auto">
                    {/* Carousel Area — min-height so content doesn't overflow heading */}
                    <div className="relative min-h-[280px] flex items-center">
                        {testimonials.map((t: any, idx) => {
                            const isActive = idx === activeIndex;
                            return (
                                <div
                                    key={t.id ?? idx}
                                    className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-700 ease-in-out transform px-4 ${
                                        isActive
                                            ? "opacity-100 translate-x-0 scale-100 z-10"
                                            : "opacity-0 translate-x-10 scale-95 z-0"
                                    }`}
                                >
                                    <blockquote className="text-xl md:text-3xl font-medium text-center text-dark-navy leading-snug mb-8">
                                        &quot;{truncateQuote(t.quote)}&quot;
                                    </blockquote>

                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-dark-navy/10 shrink-0 flex items-center justify-center bg-gray-300">
                                            {t.image ? (
                                                <img src={t.image} alt={t.author} className="object-cover w-full h-full" />
                                            ) : (
                                                <span className="text-sm font-bold text-black">
                                                    {t.author[0].toUpperCase()}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-left">
                                            <div className="font-bold text-white text-base">{t.author}</div>
                                            <div className="text-dark-navy/60 text-sm">{t.role}, {t.company}</div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Indicators */}
                    <div className="flex justify-center gap-3 mt-10">
                        {testimonials.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setActiveIndex(idx)}
                                className={`h-2 rounded-full transition-all duration-300 ${
                                    idx === activeIndex ? "w-8 bg-black" : "w-2 bg-dark-navy/20 hover:bg-dark-navy/40"
                                }`}
                                aria-label={`Go to testimonial ${idx + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
