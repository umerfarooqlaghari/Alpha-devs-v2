import Link from "next/link";
import Image from "next/image";

export default function Footer() {
    return (
        <footer className="bg-light-blue pt-24 pb-8 px-6">
            <div className="max-w-6xl mx-auto">

                {/* Top CTA Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-24 border-b border-black/10 pb-24">
                    <div className="max-w-2xl">
                        <h2 className="text-4xl md:text-6xl font-bold mb-6 text-black leading-tight">
                            Get a free consultation
                        </h2>
                        <p className="text-xl text-gray-900/80 mb-8 max-w-xl">
                            Book a discovery call to discuss your digital transformation today.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/contact?type=booking">
                                <button className="bg-black text-white px-8 py-4 rounded-full font-bold hover:bg-gray-800 transition-colors">
                                    Contact Us
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Bottom Links */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-sm text-gray-900/80">
                    <div className="col-span-1 md:col-span-2">
                        <Link href="/" className="flex items-center gap-6 group mb-8">
                            <div className="relative w-20 h-20 md:w-24 md:h-24 flex-shrink-0 transition-transform duration-700 group-hover:rotate-[360deg]">
                                <Image
                                    src="/favicon.png"
                                    alt="Alpha"
                                    fill
                                    className="object-contain invert"
                                    priority
                                />
                            </div>
                            <div className={`logo-container font-black tracking-tighter text-3xl md:text-5xl uppercase text-black flex flex-col items-start leading-[0.8]`}>
                                <div className="flex">
                                    {"Alpha".split("").map((char, i, arr) => (
                                        <span
                                            key={i}
                                            className="logo-letter animate-logo-wave inline-block"
                                            style={{
                                                animationDelay: `${(arr.length - i - 1) * 0.05}s`,
                                                whiteSpace: char === " " ? "pre" : "normal"
                                            }}
                                        >
                                            {char}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex mt-2">
                                    {"Devs".split("").map((char, i, arr) => (
                                        <span
                                            key={i}
                                            className="logo-letter animate-logo-wave inline-block"
                                            style={{
                                                animationDelay: `${(arr.length - i - 1 + 5) * 0.05}s`,
                                                whiteSpace: char === " " ? "pre" : "normal"
                                            }}
                                        >
                                            {char}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </Link>
                        <p className="text-lg max-w-xs text-gray-900/60 leading-relaxed">
                            A London studio building mobile apps and internal software.
                        </p>
                    </div>

                    <div>
                        <h4 className="font-bold mb-4 text-black">Contact</h4>
                        <p>London, United Kingdom</p>
                        <p className="mt-2">info@alpha-devs.cloud</p>
                        <p>+44 7882512086</p>
                    </div>

                    <div>
                        <h4 className="font-bold mb-4 text-black">Company</h4>
                        <div className="space-y-2 flex flex-col">
                            <Link href="/mobile-app-development" className="hover:text-black transition-colors">Mobile App Development</Link>
                            <Link href="/bespoke-software-development" className="hover:text-black transition-colors">Bespoke Software Development</Link>
                            <Link href="/services" className="hover:text-black transition-colors">Services</Link>
                            <Link href="/alpha-surveillance" className="hover:text-black transition-colors">Alpha Surveillance</Link>
                            <Link href="/ai-agents" className="hover:text-black transition-colors">AI Agents</Link>
                            <Link href="/products" className="hover:text-black transition-colors">Products</Link>
                            <Link href="/consultancy" className="hover:text-black transition-colors">Consultancy</Link>
                            <Link href="/about" className="hover:text-black transition-colors">About Us</Link>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold mb-4 text-black">Social</h4>
                        <div className="space-y-2 flex flex-col">
                            <Link href="https://upwork.com/freelancers/~015bb35b01027c8cb7" className="hover:text-black transition-colors">Upwork</Link>
                            <Link href="https://www.linkedin.com/company/106025983" className="hover:text-black transition-colors">LinkedIn</Link>
                        </div>
                    </div>
                </div>

                <div className="mt-24 flex flex-col md:flex-row justify-between items-center text-xs text-gray-900/50 gap-4">
                    <p>© {new Date().getFullYear()} Alpha Devs. All rights reserved.</p>
                    <div className="flex gap-6">
                        <span className="opacity-50">Made by Numbered</span>
                    </div>
                </div>

            </div>
        </footer>
    );
}
