import React from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Shield, Home, FileText, LayoutDashboard, Settings, LogOut } from 'lucide-react';
import { createPageUrl } from './utils';

export default function Layout({ children, currentPageName }) {
    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const isAdmin = user?.role === 'admin';

    const handleLogout = () => {
        base44.auth.logout();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Navigation */}
            <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link to={createPageUrl('Home')} className="flex items-center gap-3">
                            <img 
                                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69567f14bfe524d24795c459/14e6b830a_EasyRouteTravelsLogo-Copy.jpg"
                                alt="Easy Route Travels"
                                className="h-12 w-auto"
                            />
                        </Link>

                        <div className="flex items-center gap-1">
                            <Link to={createPageUrl('Home')}>
                                <Button 
                                    variant={currentPageName === 'Home' ? 'default' : 'ghost'}
                                    className={currentPageName === 'Home' ? 'bg-blue-600' : ''}
                                >
                                    <Home className="w-4 h-4 mr-2" />
                                    Home
                                </Button>
                            </Link>
                            <Link to={createPageUrl('MyRequests')}>
                                <Button 
                                    variant={currentPageName === 'MyRequests' ? 'default' : 'ghost'}
                                    className={currentPageName === 'MyRequests' ? 'bg-blue-600' : ''}
                                >
                                    <FileText className="w-4 h-4 mr-2" />
                                    My Requests
                                </Button>
                            </Link>
                            {isAdmin && (
                                <>
                                    <Link to={createPageUrl('AdminDashboard')}>
                                        <Button 
                                            variant={currentPageName === 'AdminDashboard' ? 'default' : 'ghost'}
                                            className={currentPageName === 'AdminDashboard' ? 'bg-blue-600' : ''}
                                        >
                                            <LayoutDashboard className="w-4 h-4 mr-2" />
                                            Dashboard
                                        </Button>
                                    </Link>
                                    <Link to={createPageUrl('Settings')}>
                                        <Button 
                                            variant={currentPageName === 'Settings' ? 'default' : 'ghost'}
                                            className={currentPageName === 'Settings' ? 'bg-blue-600' : ''}
                                        >
                                            <Settings className="w-4 h-4 mr-2" />
                                            Settings
                                        </Button>
                                    </Link>
                                </>
                            )}
                            {user && (
                                <Button variant="ghost" onClick={handleLogout}>
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Logout
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main>
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-slate-900 text-white mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid md:grid-cols-3 gap-8">
                        <div>
                            <div className="mb-4">
                                <img 
                                    src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69567f14bfe524d24795c459/14e6b830a_EasyRouteTravelsLogo-Copy.jpg"
                                    alt="Easy Route Travels"
                                    className="h-16 w-auto brightness-0 invert"
                                />
                            </div>
                            <p className="text-slate-400">
                                Professional proof of funds service for UK visa applicants. 
                                Trusted by thousands of students and professionals.
                            </p>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-4">Services</h3>
                            <ul className="space-y-2 text-slate-400">
                                <li>Student Visa POF</li>
                                <li>Work Visa POF</li>
                                <li>Express Processing</li>
                                <li>Document Verification</li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-4">Contact</h3>
                            <ul className="space-y-2 text-slate-400">
                                <li>Email: info@easyroutetravels.com</li>
                                <li>Phone: +234 XXX XXX XXXX</li>
                                <li>Hours: Mon-Fri, 9AM-6PM</li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
                        <p>&copy; {new Date().getFullYear()} Easy Route Travels. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}