import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
    FileText, 
    Plane, 
    Banknote, 
    Calendar as CalendarIcon, 
    Clock,
    AlertCircle,
    CheckCircle2,
    Loader2,
    ArrowRight
} from 'lucide-react';
import { createPageUrl } from '../utils';
import { format, isAfter, isBefore, addDays, parseISO } from 'date-fns';
import StatusProgress from '../components/dashboard/StatusProgress';
import UpcomingCalendar from '../components/dashboard/UpcomingCalendar';

export default function Dashboard() {
    const navigate = useNavigate();

    const { data: user, isLoading: userLoading } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: pofRequests, isLoading: pofLoading } = useQuery({
        queryKey: ['pof-requests'],
        queryFn: async () => {
            if (!user?.email) return [];
            return await base44.entities.ProofOfFundsRequest.filter({ client_email: user.email });
        },
        enabled: !!user?.email
    });

    const { data: visaApplications, isLoading: visaLoading } = useQuery({
        queryKey: ['visa-applications'],
        queryFn: async () => {
            if (!user?.email) return [];
            return await base44.entities.VisaApplication.filter({ client_email: user.email });
        },
        enabled: !!user?.email
    });

    const { data: tuitionPayments, isLoading: tuitionLoading } = useQuery({
        queryKey: ['tuition-payments'],
        queryFn: async () => {
            if (!user?.email) return [];
            return await base44.entities.TuitionPaymentRequest.filter({ client_email: user.email });
        },
        enabled: !!user?.email
    });

    const { data: consultations, isLoading: consultationsLoading } = useQuery({
        queryKey: ['user-consultations'],
        queryFn: async () => {
            if (!user?.email) return [];
            return await base44.entities.Consultation.filter({ client_email: user.email });
        },
        enabled: !!user?.email
    });

    const isLoading = userLoading || pofLoading || visaLoading || tuitionLoading || consultationsLoading;

    // Calculate notifications and deadlines
    const notifications = useMemo(() => {
        const alerts = [];
        const today = new Date();
        const soon = addDays(today, 7);

        // Check POF requests
        pofRequests?.forEach(req => {
            if (req.status === 'payment_pending') {
                alerts.push({
                    type: 'action',
                    title: 'Payment Required',
                    message: 'Complete your POF payment to proceed',
                    link: createPageUrl('RequestDetails') + '?id=' + req.id,
                    priority: 'high'
                });
            }
        });

        // Check visa applications
        visaApplications?.forEach(app => {
            if (app.status === 'documents_needed') {
                alerts.push({
                    type: 'action',
                    title: 'Documents Required',
                    message: `Upload missing documents for ${app.country} visa`,
                    link: createPageUrl('VisaApplication'),
                    priority: 'high'
                });
            }
        });

        // Check upcoming consultations
        consultations?.forEach(cons => {
            if (cons.status === 'confirmed') {
                const consDate = parseISO(cons.preferred_date);
                if (isAfter(consDate, today) && isBefore(consDate, soon)) {
                    alerts.push({
                        type: 'reminder',
                        title: 'Upcoming Consultation',
                        message: `Consultation on ${format(consDate, 'MMM d, yyyy')} at ${cons.preferred_time}`,
                        link: createPageUrl('Consultation'),
                        priority: 'medium'
                    });
                }
            }
        });

        return alerts;
    }, [pofRequests, visaApplications, consultations]);

    // Calculate statistics
    const stats = {
        active: (pofRequests?.filter(r => ['draft', 'payment_pending', 'payment_uploaded', 'processing'].includes(r.status)).length || 0) +
                (visaApplications?.filter(v => ['pending', 'under_review', 'documents_needed'].includes(v.status)).length || 0) +
                (tuitionPayments?.filter(t => ['pending', 'processing'].includes(t.status)).length || 0),
        completed: (pofRequests?.filter(r => r.status === 'completed').length || 0) +
                   (visaApplications?.filter(v => v.status === 'completed').length || 0) +
                   (tuitionPayments?.filter(t => t.status === 'completed').length || 0),
        consultations: consultations?.filter(c => c.status === 'confirmed').length || 0
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome back, {user?.full_name || 'User'}!</h1>
                    <p className="text-slate-600">Here's an overview of your applications and appointments</p>
                </div>

                {/* Stats Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <Card className="border-2 border-blue-200 bg-white">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Active Requests</p>
                                    <p className="text-3xl font-bold text-blue-600">{stats.active}</p>
                                </div>
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                    <Clock className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-2 border-green-200 bg-white">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Completed</p>
                                    <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
                                </div>
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-2 border-purple-200 bg-white">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Consultations</p>
                                    <p className="text-3xl font-bold text-purple-600">{stats.consultations}</p>
                                </div>
                                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                                    <CalendarIcon className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Notifications */}
                {notifications.length > 0 && (
                    <Card className="mb-8 border-2 border-amber-200 bg-amber-50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-amber-800">
                                <AlertCircle className="w-5 h-5" />
                                Notifications & Actions Required
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {notifications.map((notif, idx) => (
                                    <div key={idx} className="flex items-center justify-between bg-white p-4 rounded-lg">
                                        <div>
                                            <p className="font-semibold text-slate-800">{notif.title}</p>
                                            <p className="text-sm text-slate-600">{notif.message}</p>
                                        </div>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => navigate(notif.link)}
                                        >
                                            <ArrowRight className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content - Applications */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Proof of Funds Requests */}
                        {pofRequests && pofRequests.length > 0 && (
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-green-600" />
                                        Proof of Funds Requests
                                    </CardTitle>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => navigate(createPageUrl('MyRequests'))}
                                    >
                                        View All
                                    </Button>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {pofRequests.slice(0, 3).map(req => (
                                        <div key={req.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <p className="font-semibold text-slate-800">{req.client_name}</p>
                                                    <p className="text-sm text-slate-600">
                                                        {req.visa_type === 'student' ? 'Student Visa' : 'Work Visa'}
                                                    </p>
                                                </div>
                                                <Badge variant={req.status === 'completed' ? 'default' : 'secondary'}>
                                                    {req.status.replace('_', ' ')}
                                                </Badge>
                                            </div>
                                            <StatusProgress type="pof" status={req.status} />
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="mt-3 w-full"
                                                onClick={() => navigate(createPageUrl('RequestDetails') + '?id=' + req.id)}
                                            >
                                                View Details
                                            </Button>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}

                        {/* Visa Applications */}
                        {visaApplications && visaApplications.length > 0 && (
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <Plane className="w-5 h-5 text-blue-600" />
                                        Visa Applications
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {visaApplications.slice(0, 3).map(app => (
                                        <div key={app.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <p className="font-semibold text-slate-800">
                                                        {app.country.replace('_', ' ').toUpperCase()} - {app.visa_purpose}
                                                    </p>
                                                    <p className="text-sm text-slate-600">{app.client_name}</p>
                                                </div>
                                                <Badge variant={app.status === 'completed' ? 'default' : 'secondary'}>
                                                    {app.status.replace('_', ' ')}
                                                </Badge>
                                            </div>
                                            <StatusProgress type="visa" status={app.status} />
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}

                        {/* Tuition Payments */}
                        {tuitionPayments && tuitionPayments.length > 0 && (
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <Banknote className="w-5 h-5 text-emerald-600" />
                                        Tuition Payments
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {tuitionPayments.slice(0, 3).map(payment => (
                                        <div key={payment.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <p className="font-semibold text-slate-800">{payment.school_name}</p>
                                                    <p className="text-sm text-slate-600">
                                                        {payment.country === 'united_kingdom' ? '🇬🇧 UK' : '🇨🇦 Canada'}
                                                    </p>
                                                </div>
                                                <Badge variant={payment.status === 'completed' ? 'default' : 'secondary'}>
                                                    {payment.status}
                                                </Badge>
                                            </div>
                                            <StatusProgress type="tuition" status={payment.status} />
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar - Calendar & Quick Actions */}
                    <div className="space-y-6">
                        {/* Calendar */}
                        <UpcomingCalendar consultations={consultations || []} />

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button
                                    className="w-full justify-start"
                                    variant="outline"
                                    onClick={() => navigate(createPageUrl('POFHome'))}
                                >
                                    <FileText className="w-4 h-4 mr-2" />
                                    New POF Request
                                </Button>
                                <Button
                                    className="w-full justify-start"
                                    variant="outline"
                                    onClick={() => navigate(createPageUrl('VisaApplication'))}
                                >
                                    <Plane className="w-4 h-4 mr-2" />
                                    Apply for Visa
                                </Button>
                                <Button
                                    className="w-full justify-start"
                                    variant="outline"
                                    onClick={() => navigate(createPageUrl('TuitionPaymentService'))}
                                >
                                    <Banknote className="w-4 h-4 mr-2" />
                                    Pay Tuition Fee
                                </Button>
                                <Button
                                    className="w-full justify-start"
                                    variant="outline"
                                    onClick={() => navigate(createPageUrl('Consultation'))}
                                >
                                    <CalendarIcon className="w-4 h-4 mr-2" />
                                    Book Consultation
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}