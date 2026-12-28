'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import ServicesManager from '../../../components/admin/ServicesManager';
import GalleryTab from '../../../components/admin/GalleryTab';
import TestimonialsManager from '../../../components/admin/TestimonialsManager';
import ProductManager from '../../../components/admin/ProductManager';
import ContactSubmissionsManager from '../../../components/admin/ContactSubmissionsManager';
import MediaContentManager from '@/components/admin/MediaContentManager';
import OptimizationManager from '@/components/admin/OptimizationManager';
import BlogManager from '@/components/admin/BlogManager';
import FAQManager from '@/components/admin/FAQManager';
import AIAgentManager from '@/components/admin/AIAgentManager';
import PortfolioManager from '@/components/admin/PortfolioManager';
import ChangePassword from '@/components/admin/ChangePassword';
import {
    LayoutDashboard,
    Briefcase,
    Image as ImageIcon,
    MessageSquare,
    FileText,
    Globe,
    LogOut,
    PlusCircle,
    Package,
    Search,
    HelpCircle,
    BarChart3,
    Bot,
    FolderKanban,
    KeyRound
} from 'lucide-react';

export default function DashboardPage() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('analytics');

    useEffect(() => {
        if (!loading && !user) {
            router.push('/admin/login');
        }
    }, [user, loading, router]);

    if (loading || !user) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-900">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
            </div>
        );
    }

    const tabs = [
        { id: 'analytics', name: 'Analytics', icon: BarChart3 },
        { id: 'ai-agents', name: 'AI Agents', icon: Bot },
        { id: 'portfolio', name: 'Portfolio', icon: FolderKanban },
        { id: 'blogs', name: 'Blog Posts', icon: FileText },
        { id: 'faqs', name: 'FAQs', icon: HelpCircle },
        { id: 'optimization', name: 'SEO & AEO', icon: Globe },
        { id: 'services', name: 'Services', icon: Briefcase },
        { id: 'products', name: 'Products', icon: Package },
        { id: 'gallery', name: 'Gallery', icon: ImageIcon },
        { id: 'testimonials', name: 'Client Success', icon: MessageSquare },
        { id: 'media', name: 'Media Content', icon: Search },
        { id: 'forms', name: 'Forms & Inquiries', icon: PlusCircle },
        { id: 'password', name: 'Change password', icon: KeyRound },
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'analytics':
                return (
                    <div className="flex flex-col items-center justify-center py-24 gap-6 text-center">
                        <BarChart3 className="w-12 h-12 text-gray-300" />
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Analytics via Google Analytics 4</h3>
                            <p className="text-gray-500 text-sm mb-6 max-w-sm">All traffic data, sessions, conversions and real-time visitors are tracked in your GA4 dashboard.</p>
                        </div>
                        <a
                            href="https://analytics.google.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-6 py-3 bg-[#2D312E] text-white font-semibold rounded-xl hover:bg-[#4A5D4E] transition-colors"
                        >
                            Open GA4 Dashboard
                        </a>
                    </div>
                );
            case 'ai-agents':
                return <AIAgentManager />;
            case 'portfolio':
                return <PortfolioManager />;
            case 'blogs':
                return <BlogManager />;
            case 'faqs':
                return <FAQManager />;
            case 'services':
                return <ServicesManager />;
            case 'gallery':
                return <GalleryTab />;
            case 'testimonials':
                return <TestimonialsManager />;
            case 'products':
                return <ProductManager />;
            case 'forms':
                return <ContactSubmissionsManager />;
            case 'media':
                return <MediaContentManager />;
            case 'password':
                return <ChangePassword email={user.email} />;
            case 'optimization':
                return <OptimizationManager />;
            default:
                return (
                    <div className="flex flex-col items-center justify-center h-[600px] text-gray-500">
                        <LayoutDashboard className="w-16 h-16 mb-4 opacity-20" />
                        <p className="text-xl font-bold uppercase tracking-widest">Select a module to manage</p>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen shrink-0">
                <div className="h-16 shrink-0 flex items-center px-6 border-b border-gray-200">
                    <span className="text-xl font-bold text-indigo-600">Alpha Admin</span>
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-1">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.id
                                    ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.name}
                            </button>
                        );
                    })}
                </div>
                <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold shadow-inner">
                            {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-black text-gray-900 truncate uppercase">{user.name || 'Admin'}</p>
                            <p className="text-[10px] text-gray-500 truncate font-medium">{user.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100 transition-all active:scale-95"
                    >
                        <LogOut className="w-4 h-4" />
                        LOGOUT
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="md:hidden h-16 bg-white border-b border-gray-200 flex items-center justify-between gap-3 px-4">
                    <select
                        aria-label="Section"
                        value={activeTab}
                        onChange={(e) => setActiveTab(e.target.value)}
                        className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 font-medium text-gray-900"
                    >
                        {tabs.map((tab) => (
                            <option key={tab.id} value={tab.id}>{tab.name}</option>
                        ))}
                    </select>
                    <button onClick={logout} aria-label="Log out" className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                        <LogOut className="w-5 h-5" />
                    </button>
                </header>
                <main className="flex-1 overflow-auto bg-gray-50 scrollbar-hide">
                    <div className="p-8">
                        {renderTabContent()}
                    </div>
                </main>
            </div>
        </div>
    );
}
