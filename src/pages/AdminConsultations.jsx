import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarIcon, Clock, User, Mail, Phone, MessageSquare, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { toast } from 'sonner';

const statusConfig = {
    pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700 border-amber-300', icon: Clock },
    confirmed: { label: 'Confirmed', color: 'bg-green-100 text-green-700 border-green-300', icon: CheckCircle2 },
    completed: { label: 'Completed', color: 'bg-blue-100 text-blue-700 border-blue-300', icon: CheckCircle2 },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700 border-red-300', icon: XCircle }
};

export default function AdminConsultations() {
    const queryClient = useQueryClient();
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedConsultation, setSelectedConsultation] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: consultations, isLoading } = useQuery({
        queryKey: ['consultations'],
        queryFn: () => base44.entities.Consultation.list('-created_date'),
        enabled: user?.role === 'admin'
    });

    const updateConsultationMutation = useMutation({
        mutationFn: async ({ id, data }) => {
            const result = await base44.entities.Consultation.update(id, data);
            
            // Send email notification if status is confirmed
            if (data.status === 'confirmed') {
                const consultation = consultations.find(c => c.id === id);
                await base44.integrations.Core.SendEmail({
                    to: consultation.client_email,
                    subject: 'Consultation Confirmed - Easy Route Travels',
                    body: `Dear ${consultation.client_name},\n\nYour consultation has been confirmed!\n\nDate: ${format(parseISO(consultation.preferred_date), 'MMMM d, yyyy')}\nTime: ${consultation.preferred_time}\nType: ${consultation.consultation_type}\n\nWe look forward to speaking with you.\n\nBest regards,\nEasy Route Travels Team\n\nEmail: info@easyroutetravels.com\nPhone: +2348135142834; +447881829706`
                });
            }
            
            return result;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['consultations']);
            setShowDetailModal(false);
            toast.success('Consultation updated successfully!');
        }
    });

    const monthStart = startOfMonth(selectedDate);
    const monthEnd = endOfMonth(selectedDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const getConsultationsForDate = (date) => {
        if (!consultations) return [];
        return consultations.filter(c => 
            isSameDay(parseISO(c.preferred_date), date)
        );
    };

    const stats = {
        total: consultations?.length || 0,
        pending: consultations?.filter(c => c.status === 'pending').length || 0,
        confirmed: consultations?.filter(c => c.status === 'confirmed').length || 0,
        completed: consultations?.filter(c => c.status === 'completed').length || 0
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
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Consultation Calendar</h1>
                    <p className="text-slate-600">Manage all consultation bookings</p>
                </div>

                {/* Stats */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Total Bookings</p>
                                    <p className="text-3xl font-bold text-slate-800">{stats.total}</p>
                                </div>
                                <CalendarIcon className="w-10 h-10 text-purple-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Pending</p>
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
                                    <p className="text-sm text-slate-600 mb-1">Confirmed</p>
                                    <p className="text-3xl font-bold text-green-600">{stats.confirmed}</p>
                                </div>
                                <CheckCircle2 className="w-10 h-10 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Completed</p>
                                    <p className="text-3xl font-bold text-blue-600">{stats.completed}</p>
                                </div>
                                <CheckCircle2 className="w-10 h-10 text-blue-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Calendar */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>{format(selectedDate, 'MMMM yyyy')}</CardTitle>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => setSelectedDate(new Date(selectedDate.setMonth(selectedDate.getMonth() - 1)))}
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setSelectedDate(new Date())}
                                >
                                    Today
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setSelectedDate(new Date(selectedDate.setMonth(selectedDate.getMonth() + 1)))}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="space-y-4">
                                {Array(3).fill(0).map((_, i) => (
                                    <Skeleton key={i} className="h-24" />
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-7 gap-2">
                                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                    <div key={day} className="text-center font-semibold text-sm text-slate-600 py-2">
                                        {day}
                                    </div>
                                ))}
                                {Array(daysInMonth[0].getDay()).fill(null).map((_, i) => (
                                    <div key={`empty-${i}`} />
                                ))}
                                {daysInMonth.map(day => {
                                    const dayConsultations = getConsultationsForDate(day);
                                    const isToday = isSameDay(day, new Date());
                                    
                                    return (
                                        <div
                                            key={day.toString()}
                                            className={`min-h-24 border rounded-lg p-2 ${
                                                isToday ? 'bg-blue-50 border-blue-300' : 'bg-white border-slate-200'
                                            }`}
                                        >
                                            <div className="text-sm font-medium text-slate-700 mb-1">
                                                {format(day, 'd')}
                                            </div>
                                            <div className="space-y-1">
                                                {dayConsultations.map(consultation => {
                                                    const config = statusConfig[consultation.status];
                                                    return (
                                                        <button
                                                            key={consultation.id}
                                                            onClick={() => {
                                                                setSelectedConsultation(consultation);
                                                                setShowDetailModal(true);
                                                            }}
                                                            className="w-full text-left text-xs p-1 rounded bg-purple-100 hover:bg-purple-200 transition-colors"
                                                        >
                                                            <div className="font-medium truncate">{consultation.client_name}</div>
                                                            <div className="text-purple-600">{consultation.preferred_time}</div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* All Consultations List */}
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>All Consultations</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {consultations?.map(consultation => {
                                const config = statusConfig[consultation.status];
                                const StatusIcon = config.icon;
                                
                                return (
                                    <div
                                        key={consultation.id}
                                        className="flex items-center justify-between p-4 border-2 border-slate-200 rounded-lg hover:border-purple-300 hover:bg-purple-50/50 transition-all"
                                    >
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h4 className="font-semibold text-slate-800">{consultation.client_name}</h4>
                                                <Badge className={`${config.color} border`}>
                                                    <StatusIcon className="w-3 h-3 mr-1" />
                                                    {config.label}
                                                </Badge>
                                            </div>
                                            <div className="flex gap-6 text-sm text-slate-600">
                                                <span className="flex items-center gap-1">
                                                    <CalendarIcon className="w-4 h-4" />
                                                    {format(parseISO(consultation.preferred_date), 'MMM d, yyyy')}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    {consultation.preferred_time}
                                                </span>
                                                <span className="capitalize">{consultation.consultation_type}</span>
                                            </div>
                                        </div>
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                setSelectedConsultation(consultation);
                                                setShowDetailModal(true);
                                            }}
                                            className="bg-purple-600 hover:bg-purple-700"
                                        >
                                            View Details
                                        </Button>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Detail Modal */}
            {selectedConsultation && (
                <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Consultation Details</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Client Name</p>
                                    <p className="font-semibold flex items-center gap-2">
                                        <User className="w-4 h-4" />
                                        {selectedConsultation.client_name}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Status</p>
                                    <Badge className={statusConfig[selectedConsultation.status].color}>
                                        {statusConfig[selectedConsultation.status].label}
                                    </Badge>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Email</p>
                                    <p className="flex items-center gap-2 text-sm">
                                        <Mail className="w-4 h-4" />
                                        {selectedConsultation.client_email}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Phone</p>
                                    <p className="flex items-center gap-2 text-sm">
                                        <Phone className="w-4 h-4" />
                                        {selectedConsultation.client_phone}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Preferred Date</p>
                                    <p className="flex items-center gap-2">
                                        <CalendarIcon className="w-4 h-4" />
                                        {format(parseISO(selectedConsultation.preferred_date), 'MMMM d, yyyy')}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Preferred Time</p>
                                    <p className="flex items-center gap-2">
                                        <Clock className="w-4 h-4" />
                                        {selectedConsultation.preferred_time}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <p className="text-sm text-slate-600 mb-1">Consultation Type</p>
                                <p className="capitalize">{selectedConsultation.consultation_type}</p>
                            </div>

                            {selectedConsultation.message && (
                                <div>
                                    <p className="text-sm text-slate-600 mb-1 flex items-center gap-2">
                                        <MessageSquare className="w-4 h-4" />
                                        Message
                                    </p>
                                    <p className="text-sm bg-slate-50 p-3 rounded-lg">{selectedConsultation.message}</p>
                                </div>
                            )}

                            <div>
                                <p className="text-sm text-slate-600 mb-2">Update Status</p>
                                <Select
                                    value={selectedConsultation.status}
                                    onValueChange={(value) => {
                                        updateConsultationMutation.mutate({
                                            id: selectedConsultation.id,
                                            data: { status: value }
                                        });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <p className="text-sm text-slate-600 mb-2">Admin Notes</p>
                                <Textarea
                                    value={selectedConsultation.admin_notes || ''}
                                    onChange={(e) => setSelectedConsultation({
                                        ...selectedConsultation,
                                        admin_notes: e.target.value
                                    })}
                                    placeholder="Add internal notes..."
                                    className="h-24"
                                />
                                <Button
                                    onClick={() => {
                                        updateConsultationMutation.mutate({
                                            id: selectedConsultation.id,
                                            data: { admin_notes: selectedConsultation.admin_notes }
                                        });
                                    }}
                                    disabled={updateConsultationMutation.isPending}
                                    className="mt-2"
                                >
                                    Save Notes
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}