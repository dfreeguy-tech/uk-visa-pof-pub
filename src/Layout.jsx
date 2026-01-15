import React from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Shield, Home, FileText, LayoutDashboard, Settings, LogOut, Gauge, MessageSquare } from 'lucide-react';
import { createPageUrl } from './utils';
import NotificationBell from './components/notifications/NotificationBell';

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
            {/* Top Blue Bar */}
            <div className="bg-blue-600 h-2"></div>
            
            {/* Navigation */}
            <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
                <div className="px-4">
                    <div className="flex justify-between items-center h-16 gap-2">
                        <Link to={createPageUrl('Home')} className="flex items-center gap-2 flex-shrink-0">
                            <img 
                                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69567f14bfe524d24795c459/14e6b830a_EasyRouteTravelsLogo-Copy.jpg"
                                alt="Easy Route Travels"
                                className="h-8 sm:h-10 w-auto"
                            />
                        </Link>

                        <div className="flex items-center gap-0.5 flex-shrink-0">
                            <Link to={createPageUrl('Home')}>
                                <Button 
                                    variant={currentPageName === 'Home' ? 'default' : 'ghost'}
                                    size="sm"
                                    className={`${currentPageName === 'Home' ? 'bg-blue-600' : ''} p-2`}
                                >
                                    <Home className="w-4 h-4" />
                                </Button>
                            </Link>
                            <Link to={createPageUrl('Dashboard')}>
                                <Button 
                                    variant={currentPageName === 'Dashboard' ? 'default' : 'ghost'}
                                    size="sm"
                                    className={`${currentPageName === 'Dashboard' ? 'bg-blue-600' : ''} p-2`}
                                >
                                    <Gauge className="w-4 h-4" />
                                </Button>
                            </Link>
                            <Link to={createPageUrl('MyRequests')}>
                                <Button 
                                    variant={currentPageName === 'MyRequests' ? 'default' : 'ghost'}
                                    size="sm"
                                    className={`${currentPageName === 'MyRequests' ? 'bg-blue-600' : ''} p-2`}
                                >
                                    <FileText className="w-4 h-4" />
                                </Button>
                            </Link>
                            <Link to={createPageUrl('Messages')}>
                                <Button 
                                    variant={currentPageName === 'Messages' ? 'default' : 'ghost'}
                                    size="sm"
                                    className={`${currentPageName === 'Messages' ? 'bg-blue-600' : ''} p-2`}
                                >
                                    <MessageSquare className="w-4 h-4" />
                                        </Button>
                                    </Link>
                                    {user && <NotificationBell userEmail={user.email} />}
                                    {isAdmin && (
                                <>
                                    <Link to={createPageUrl('AdminDashboard')}>
                                        <Button 
                                            variant={currentPageName === 'AdminDashboard' ? 'default' : 'ghost'}
                                            size="sm"
                                            className={`${currentPageName === 'AdminDashboard' ? 'bg-blue-600' : ''} p-2`}
                                        >
                                            <LayoutDashboard className="w-4 h-4" />
                                        </Button>
                                    </Link>
                                    <Link to={createPageUrl('AdminConsultations')}>
                                        <Button 
                                            variant={currentPageName === 'AdminConsultations' ? 'default' : 'ghost'}
                                            size="sm"
                                            className={`${currentPageName === 'AdminConsultations' ? 'bg-blue-600' : ''} p-2`}
                                            title="Consultations"
                                        >
                                            <FileText className="w-4 h-4" />
                                        </Button>
                                    </Link>
                                    <Link to={createPageUrl('AdminTimeSlots')}>
                                        <Button 
                                            variant={currentPageName === 'AdminTimeSlots' ? 'default' : 'ghost'}
                                            size="sm"
                                            className={`${currentPageName === 'AdminTimeSlots' ? 'bg-blue-600' : ''} p-2`}
                                            title="Time Slots"
                                        >
                                            <Shield className="w-4 h-4" />
                                        </Button>
                                        </Link>
                                        <Link to={createPageUrl('AdminMessages')}>
                                        <Button 
                                            variant={currentPageName === 'AdminMessages' ? 'default' : 'ghost'}
                                            size="sm"
                                            className={`${currentPageName === 'AdminMessages' ? 'bg-blue-600' : ''} p-2`}
                                            title="Messages"
                                        >
                                            <MessageSquare className="w-4 h-4" />
                                        </Button>
                                        </Link>
                                        <Link to={createPageUrl('AdminPayments')}>
                                        <Button 
                                            variant={currentPageName === 'AdminPayments' ? 'default' : 'ghost'}
                                            size="sm"
                                            className={`${currentPageName === 'AdminPayments' ? 'bg-blue-600' : ''} p-2`}
                                            title="Payments"
                                        >
                                            <Shield className="w-4 h-4" />
                                        </Button>
                                        </Link>
                                        <Link to={createPageUrl('Settings')}>
                                        <Button 
                                            variant={currentPageName === 'Settings' ? 'default' : 'ghost'}
                                            size="sm"
                                            className={`${currentPageName === 'Settings' ? 'bg-blue-600' : ''} p-2`}
                                        >
                                            <Settings className="w-4 h-4" />
                                        </Button>
                                        </Link>
                                </>
                            )}
                            {user && (
                                <Button variant="ghost" size="sm" onClick={handleLogout} className="p-2">
                                    <LogOut className="w-4 h-4" />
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
            {currentPageName !== 'NewRequest' && (
                <footer className="bg-slate-900 text-white mt-16">
                    <div className="px-4 py-8">
                        <div className="space-y-6">
                            <div>
                                <div className="mb-3">
                                    <img 
                                        src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69567f14bfe524d24795c459/14e6b830a_EasyRouteTravelsLogo-Copy.jpg"
                                        alt="Easy Route Travels"
                                        className="h-12 w-auto brightness-0 invert"
                                    />
                                </div>
                                <p className="text-slate-400 text-sm">
                                    Professional proof of funds service for UK visa applicants.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-3 text-sm">Contact</h3>
                                <ul className="space-y-2 text-slate-400 text-sm">
                                    <li>Email: info@easyroutetravels.com</li>
                                    <li>Phone: +2348135142834; +447881829706</li>
                                    <li>Hours: Mon-Fri, 9AM-6PM</li>
                                    <li>
                                        <a 
                                            href="https://wa.me/message/G6CF3X6TSRAAJ1" 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors"
                                        >
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                                            </svg>
                                            WhatsApp
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <div className="border-t border-slate-800 mt-6 pt-6 text-center text-slate-400 text-xs space-y-2">
                            <p>&copy; {new Date().getFullYear()} Easy Route Travels</p>
                            <Link to={createPageUrl('PrivacyPolicy')} className="hover:text-slate-300 transition-colors">
                                Privacy Policy
                            </Link>
                        </div>
                    </div>
                </footer>
            )}
        </div>
    );
}