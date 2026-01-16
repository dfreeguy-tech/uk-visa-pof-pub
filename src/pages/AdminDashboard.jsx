import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StatusUpdateModal from '../components/admin/StatusUpdateModal';
import BulkUpdateModal from '../components/admin/BulkUpdateModal';
import { Search, Settings as SettingsIcon, FileText, CheckCircle2, Clock, AlertCircle, TrendingUp, Calendar, Users, CheckSquare, Square } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { toast } from 'sonner';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const statusConfig = {
    draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700 border-gray-300' },
    payment_pending: { label: 'Payment Pending', color: 'bg-amber-100 text-amber-700 border-amber-300' },
    payment_uploaded: { label: 'Payment Uploaded', color: 'bg-blue-100 text-blue-700 border-blue-300' },
    processing: { label: 'Processing', color: 'bg-purple-100 text-purple-700 border-purple-300' },
    completed: { label: 'Completed', color: 'bg-green-100 text-green-700 border-green-300' },
    rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700 border-red-300' }
};

export default function AdminDashboard() {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [visaTypeFilter, setVisaTypeFilter] = useState('all');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [selectedRequests, setSelectedRequests] = useState([]);
    const [showBulkUpdate, setShowBulkUpdate] = useState(false);

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: requests, isLoading } = useQuery({
        queryKey: ['all-requests'],
        queryFn: () => base44.entities.ProofOfFundsRequest.list('-created_date'),
        enabled: user?.role === 'admin'
    });

    const { data: consultations } = useQuery({
        queryKey: ['all-consultations'],
        queryFn: () => base44.entities.Consultation.list('-created_date'),
        enabled: user?.role === 'admin'
    });

    const updateRequestMutation = useMutation({
        mutationFn: async ({ id, data }) => {
            const request = await base44.entities.ProofOfFundsRequest.update(id, data);
            
            // Create notification and send email if status changed
            const statusMessages = {
                payment_pending: { title: 'Payment Required', message: 'Your POF request is awaiting payment.' },
                payment_uploaded: { title: 'Payment Received', message: 'We have received your payment receipt and will verify it shortly.' },
                processing: { title: 'Request Processing', message: 'Your POF request is now being processed by our team.' },
                completed: { title: 'Request Completed', message: 'Great news! Your POF request has been completed successfully.' },
                rejected: { title: 'Request Rejected', message: 'Unfortunately, your POF request has been rejected. Please check admin notes for details.' }
            };
            
            if (data.status && statusMessages[data.status]) {
                await base44.entities.Notification.create({
                    user_email: request.client_email,
                    title: statusMessages[data.status].title,
                    message: statusMessages[data.status].message,
                    type: 'pof_status',
                    related_request_id: id,
                    is_read: false
                });
                
                // Send email notification
                await base44.integrations.Core.SendEmail({
                    to: request.client_email,
                    subject: `POF Request Update: ${statusMessages[data.status].title}`,
                    body: `
                        <h2>Hello ${request.client_name},</h2>
                        <p>${statusMessages[data.status].message}</p>
                        <p><strong>Request ID:</strong> ${id.slice(0, 8)}...</p>
                        ${data.admin_notes ? `<p><strong>Admin Notes:</strong> ${data.admin_notes}</p>` : ''}
                        <p>You can view your request details by logging into your account.</p>
                        <p>Best regards,<br/>Easy Route Travels Team</p>
                    `
                });
            }
            
            return request;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['all-requests']);
            setShowUpdateModal(false);
            toast.success('Request updated and user notified!');
        }
    });

    const filteredRequests = requests?.filter(req => {
        const matchesSearch = req.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            req.client_email?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
        const matchesVisaType = visaTypeFilter === 'all' || req.visa_type === visaTypeFilter;
        return matchesSearch && matchesStatus && matchesVisaType;
    }) || [];

    const stats = {
        total: requests?.length || 0,
        pending: requests?.filter(r => r.status === 'payment_pending').length || 0,
        uploaded: requests?.filter(r => r.status === 'payment_uploaded').length || 0,
        completed: requests?.filter(r => r.status === 'completed').length || 0,
        rejected: requests?.filter(r => r.status === 'rejected').length || 0,
        processing: requests?.filter(r => r.status === 'processing').length || 0
    };

    // Analytics data
    const visaTypeDistribution = requests?.reduce((acc, req) => {
        const type = req.visa_type || 'unknown';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
    }, {}) || {};

    const pieData = Object.entries(visaTypeDistribution).map(([name, value]) => ({
        name: name.replace('_', ' + ').toUpperCase(),
        value
    }));

    const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];

    // Request volume by month (last 6 months)
    const volumeData = [];
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        const count = requests?.filter(r => {
            const created = new Date(r.created_date);
            return created >= monthStart && created <= monthEnd;
        }).length || 0;
        
        volumeData.push({
            month: format(monthStart, 'MMM yyyy'),
            requests: count
        });
    }

    // Processing times (average days from created to completed)
    const completedRequests = requests?.filter(r => r.status === 'completed') || [];
    const avgProcessingTime = completedRequests.length > 0
        ? Math.round(completedRequests.reduce((sum, req) => {
            const created = new Date(req.created_date);
            const updated = new Date(req.updated_date);
            return sum + differenceInDays(updated, created);
        }, 0) / completedRequests.length)
        : 0;

    // Success vs Rejection rate
    const successRejectionData = [
        { name: 'Completed', value: stats.completed, color: '#10b981' },
        { name: 'Rejected', value: stats.rejected, color: '#ef4444' },
        { name: 'In Progress', value: stats.pending + stats.uploaded + stats.processing, color: '#f59e0b' }
    ];

    const bulkUpdateMutation = useMutation({
        mutationFn: async ({ status, notes }) => {
            const promises = selectedRequests.map(id => 
                updateRequestMutation.mutateAsync({ id, data: { status, admin_notes: notes } })
            );
            await Promise.all(promises);
        },
        onSuccess: () => {
            setSelectedRequests([]);
            setShowBulkUpdate(false);
            toast.success('Bulk update completed!');
        }
    });

    // Consultation KPIs
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const next48Hours = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const consultationKPIs = {
        thisWeek: consultations?.filter(c => new Date(c.created_date) >= startOfWeek).length || 0,
        thisMonth: consultations?.filter(c => new Date(c.created_date) >= startOfMonth).length || 0,
        confirmed: consultations?.filter(c => c.status === 'confirmed').length || 0,
        pending: consultations?.filter(c => c.status === 'pending').length || 0,
        conversionRate: consultations?.length > 0 
            ? ((consultations.filter(c => c.status === 'confirmed' || c.status === 'completed').length / consultations.length) * 100).toFixed(1)
            : 0
    };

    const upcomingAppointments = consultations?.filter(c => {
        const appointmentDate = new Date(c.preferred_date);
        return appointmentDate >= new Date() && appointmentDate <= next48Hours && c.status === 'confirmed';
    }).sort((a, b) => new Date(a.preferred_date) - new Date(b.preferred_date)) || [];

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0
        }).format(amount);
    };

    if (user?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <Card className="max-w-md">
                    <CardContent className="pt-6 text-center">
                        <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-slate-800 mb-2">Access Denied</h2>
                        <p className="text-slate-600">You need admin privileges to access this page.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Admin Dashboard</h1>
                    <p className="text-slate-600">Manage all proof of funds requests</p>
                </div>

                {/* Consultation KPIs */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Bookings This Week</p>
                                    <p className="text-3xl font-bold text-indigo-600">{consultationKPIs.thisWeek}</p>
                                </div>
                                <Calendar className="w-10 h-10 text-indigo-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Bookings This Month</p>
                                    <p className="text-3xl font-bold text-purple-600">{consultationKPIs.thisMonth}</p>
                                </div>
                                <Users className="w-10 h-10 text-purple-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Conversion Rate</p>
                                    <p className="text-3xl font-bold text-green-600">{consultationKPIs.conversionRate}%</p>
                                </div>
                                <TrendingUp className="w-10 h-10 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Pending Bookings</p>
                                    <p className="text-3xl font-bold text-amber-600">{consultationKPIs.pending}</p>
                                </div>
                                <Clock className="w-10 h-10 text-amber-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Upcoming Appointments */}
                {upcomingAppointments.length > 0 && (
                    <Card className="mb-8 border-2 border-blue-200 bg-blue-50/30">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-blue-900">
                                <Clock className="w-5 h-5" />
                                Upcoming Appointments (Next 48 Hours)
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {upcomingAppointments.map(apt => (
                                    <div key={apt.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-blue-200">
                                        <div className="flex-1">
                                            <p className="font-semibold text-slate-800">{apt.client_name}</p>
                                            <p className="text-sm text-slate-600">{apt.client_email} • {apt.client_phone}</p>
                                            <p className="text-xs text-slate-500 mt-1 capitalize">{apt.consultation_type} consultation</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-blue-600">
                                                {format(new Date(apt.preferred_date), 'MMM d, yyyy')}
                                            </p>
                                            <p className="text-sm text-slate-600">{apt.preferred_time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Stats Grid */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Total Requests</p>
                                    <p className="text-3xl font-bold text-slate-800">{stats.total}</p>
                                </div>
                                <FileText className="w-10 h-10 text-blue-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Payment Pending</p>
                                    <p className="text-3xl font-bold text-amber-600">{stats.pending}</p>
                                </div>
                                <Clock className="w-10 h-10 text-amber-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">To Review</p>
                                    <p className="text-3xl font-bold text-blue-600">{stats.uploaded}</p>
                                </div>
                                <AlertCircle className="w-10 h-10 text-blue-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Completed</p>
                                    <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
                                </div>
                                <CheckCircle2 className="w-10 h-10 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Analytics Charts */}
                <div className="grid lg:grid-cols-2 gap-6 mb-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Request Volume Trend</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <LineChart data={volumeData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="month" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="requests" stroke="#3b82f6" strokeWidth={2} />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Visa Type Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Success vs Rejection Rate</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={successRejectionData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#3b82f6">
                                        {successRejectionData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Key Metrics</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                                    <span className="text-sm font-medium text-slate-700">Avg Processing Time</span>
                                    <span className="text-2xl font-bold text-blue-600">{avgProcessingTime} days</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                    <span className="text-sm font-medium text-slate-700">Success Rate</span>
                                    <span className="text-2xl font-bold text-green-600">
                                        {stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(1) : 0}%
                                    </span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
                                    <span className="text-sm font-medium text-slate-700">Active Requests</span>
                                    <span className="text-2xl font-bold text-amber-600">
                                        {stats.pending + stats.uploaded + stats.processing}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex-1">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                        <Input
                                            placeholder="Search by name or email..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                </div>
                                <Tabs value={statusFilter} onValueChange={setStatusFilter}>
                                    <TabsList>
                                        <TabsTrigger value="all">All</TabsTrigger>
                                        <TabsTrigger value="payment_pending">Pending</TabsTrigger>
                                        <TabsTrigger value="payment_uploaded">Uploaded</TabsTrigger>
                                        <TabsTrigger value="processing">Processing</TabsTrigger>
                                        <TabsTrigger value="completed">Completed</TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </div>
                            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                                <Tabs value={visaTypeFilter} onValueChange={setVisaTypeFilter} className="flex-1">
                                    <TabsList>
                                        <TabsTrigger value="all">All Visa Types</TabsTrigger>
                                        <TabsTrigger value="student">Student</TabsTrigger>
                                        <TabsTrigger value="student_dependent">Student + Dependent</TabsTrigger>
                                        <TabsTrigger value="work">Work</TabsTrigger>
                                    </TabsList>
                                </Tabs>
                                {selectedRequests.length > 0 && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-slate-600">{selectedRequests.length} selected</span>
                                        <Button
                                            size="sm"
                                            onClick={() => setShowBulkUpdate(true)}
                                            className="bg-purple-600 hover:bg-purple-700"
                                        >
                                            Bulk Update
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setSelectedRequests([])}
                                        >
                                            Clear
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Requests Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>All Requests</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="space-y-4">
                                {Array(5).fill(0).map((_, i) => (
                                    <Skeleton key={i} className="h-20" />
                                ))}
                            </div>
                        ) : filteredRequests.length === 0 ? (
                            <div className="text-center py-12 text-slate-600">
                                No requests found
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {filteredRequests.map((request) => {
                                    const statusStyle = statusConfig[request.status];
                                    const isSelected = selectedRequests.includes(request.id);
                                    return (
                                        <div
                                            key={request.id}
                                            className={`flex items-center gap-3 p-4 border-2 rounded-lg hover:border-blue-300 hover:bg-blue-50/50 transition-all ${
                                                isSelected ? 'border-blue-400 bg-blue-50' : 'border-slate-200'
                                            }`}
                                        >
                                            <button
                                                onClick={() => {
                                                    setSelectedRequests(prev =>
                                                        prev.includes(request.id)
                                                            ? prev.filter(id => id !== request.id)
                                                            : [...prev, request.id]
                                                    );
                                                }}
                                                className="flex-shrink-0"
                                            >
                                                {isSelected ? (
                                                    <CheckSquare className="w-5 h-5 text-blue-600" />
                                                ) : (
                                                    <Square className="w-5 h-5 text-slate-400" />
                                                )}
                                            </button>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h4 className="font-semibold text-slate-800">
                                                        {request.client_name}
                                                    </h4>
                                                    <Badge className={`${statusStyle.color} border`}>
                                                        {statusStyle.label}
                                                    </Badge>
                                                </div>
                                                <div className="flex gap-6 text-sm text-slate-600">
                                                    <span>{request.client_email}</span>
                                                    <span>{request.client_phone}</span>
                                                    <span className="capitalize">{request.visa_type?.replace('_', ' + ')} visa</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <div className="text-right">
                                                    <p className="text-sm text-slate-600">POF Amount</p>
                                                    <p className="font-bold text-blue-600">
                                                        {formatCurrency(request.final_pof_naira)}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm text-slate-600">Created</p>
                                                    <p className="text-sm font-medium text-slate-700">
                                                        {format(new Date(request.created_date), 'MMM d, yyyy')}
                                                    </p>
                                                </div>
                                                <Button
                                                    size="sm"
                                                    onClick={() => {
                                                        setSelectedRequest(request);
                                                        setShowUpdateModal(true);
                                                    }}
                                                    className="bg-blue-600 hover:bg-blue-700"
                                                >
                                                    <SettingsIcon className="w-4 h-4 mr-2" />
                                                    Update
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {selectedRequest && (
                <StatusUpdateModal
                    request={selectedRequest}
                    isOpen={showUpdateModal}
                    onClose={() => {
                        setShowUpdateModal(false);
                        setSelectedRequest(null);
                    }}
                    onUpdate={(id, data) => updateRequestMutation.mutate({ id, data })}
                    isUpdating={updateRequestMutation.isPending}
                />
            )}

            <BulkUpdateModal
                count={selectedRequests.length}
                isOpen={showBulkUpdate}
                onClose={() => setShowBulkUpdate(false)}
                onUpdate={(data) => bulkUpdateMutation.mutate(data)}
                isUpdating={bulkUpdateMutation.isPending}
            />
        </div>
    );
}