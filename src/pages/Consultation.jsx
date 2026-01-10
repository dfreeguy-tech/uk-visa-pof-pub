import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Calendar as CalendarIcon, CheckCircle2 } from "lucide-react";
import { createPageUrl } from '../utils';
import { toast } from 'sonner';
import TimeSlotPicker from '../components/consultation/TimeSlotPicker';
import { format } from 'date-fns';

export default function Consultation() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        client_name: '',
        client_email: '',
        client_phone: '',
        consultation_type: '',
        preferred_date: '',
        preferred_time: '',
        message: ''
    });

    // Fetch existing consultations to check booked slots
    const { data: consultations } = useQuery({
        queryKey: ['consultations'],
        queryFn: () => base44.entities.Consultation.list()
    });

    const createConsultationMutation = useMutation({
        mutationFn: async (data) => {
            // Find and update the time slot
            const slots = await base44.entities.AvailableTimeSlot.filter({ 
                date: data.preferred_date,
                time: data.preferred_time
            });
            
            if (slots.length > 0) {
                const slot = slots[0];
                await base44.entities.AvailableTimeSlot.update(slot.id, {
                    booked_count: (slot.booked_count || 0) + 1
                });
            }
            
            const consultation = await base44.entities.Consultation.create(data);
            
            // Send confirmation email to user
            await base44.integrations.Core.SendEmail({
                to: data.client_email,
                subject: 'Consultation Booking Received - Easy Route Travels',
                body: `Dear ${data.client_name},\n\nThank you for booking a consultation with Easy Route Travels!\n\nYour booking details:\nDate: ${format(new Date(data.preferred_date), 'MMMM d, yyyy')}\nTime: ${data.preferred_time}\nType: ${data.consultation_type}\n\nWe have received your request and will confirm your appointment shortly via email or phone.\n\nIf you have any questions, feel free to contact us:\nEmail: info@easyroutetravels.com\nPhone: +2348135142834; +447881829706\n\nBest regards,\nEasy Route Travels Team`
            });
            
            // Send notification to admin
            await base44.integrations.Core.SendEmail({
                to: 'info@easyroutetravels.com',
                subject: 'New Consultation Booking',
                body: `New consultation booking received!\n\nClient: ${data.client_name}\nEmail: ${data.client_email}\nPhone: ${data.client_phone}\nType: ${data.consultation_type}\nDate: ${format(new Date(data.preferred_date), 'MMMM d, yyyy')}\nTime: ${data.preferred_time}\n\nMessage: ${data.message || 'N/A'}\n\nPlease confirm this appointment in the admin panel.`
            });
            
            return consultation;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['consultations']);
            queryClient.invalidateQueries(['available-slots']);
            toast.success('Consultation booked successfully! Check your email for confirmation.');
            navigate(createPageUrl('Home'));
        },
        onError: () => {
            toast.error('Failed to book consultation');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        createConsultationMutation.mutate(formData);
    };



    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(createPageUrl('Home'))}
                    className="mb-6"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Home
                </Button>

                <Card className="border-2 border-slate-200">
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                                <CalendarIcon className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <CardTitle className="text-slate-800">Book Free Consultation</CardTitle>
                                <p className="text-sm text-slate-600 mt-1">Schedule a consultation with our experts</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="client_name">Full Name *</Label>
                                    <Input
                                        id="client_name"
                                        value={formData.client_name}
                                        onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="client_email">Email Address *</Label>
                                    <Input
                                        id="client_email"
                                        type="email"
                                        value={formData.client_email}
                                        onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                                        placeholder="john@example.com"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="client_phone">Phone Number *</Label>
                                    <Input
                                        id="client_phone"
                                        value={formData.client_phone}
                                        onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                                        placeholder="+234 XXX XXX XXXX"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="consultation_type">Consultation Type *</Label>
                                    <Select
                                        value={formData.consultation_type}
                                        onValueChange={(value) => setFormData({ ...formData, consultation_type: value })}
                                        required
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select consultation type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="visa">Visa Consultation</SelectItem>
                                            <SelectItem value="proof_of_funds">Proof of Funds</SelectItem>
                                            <SelectItem value="general">General Inquiry</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="preferred_date">Preferred Date *</Label>
                                    <Input
                                        id="preferred_date"
                                        type="date"
                                        value={formData.preferred_date}
                                        onChange={(e) => setFormData({ ...formData, preferred_date: e.target.value, preferred_time: '' })}
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                    />
                                </div>

                                {formData.preferred_date && (
                                    <TimeSlotPicker
                                        selectedDate={formData.preferred_date}
                                        selectedTime={formData.preferred_time}
                                        onTimeSelect={(time) => setFormData({ ...formData, preferred_time: time })}
                                    />
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="message">Additional Message (Optional)</Label>
                                    <Textarea
                                        id="message"
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        placeholder="Tell us what you'd like to discuss..."
                                        className="h-32"
                                    />
                                </div>
                            </div>

                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-sm text-slate-700">
                                    <strong>Note:</strong> Our team will review your request and confirm the appointment 
                                    via email or phone. Consultations are available Monday-Friday, 9:00 AM - 6:00 PM.
                                </p>
                            </div>

                            <Button
                                type="submit"
                                disabled={createConsultationMutation.isPending}
                                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 py-6"
                            >
                                <CheckCircle2 className="w-5 h-5 mr-2" />
                                {createConsultationMutation.isPending ? 'Submitting...' : 'Book Consultation'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
                    <h3 className="font-semibold text-slate-800 mb-4">Contact Information</h3>
                    <div className="space-y-3 text-sm text-slate-600">
                        <p><strong>Email:</strong> info@easyroutetravels.com</p>
                        <p><strong>Phone:</strong> +2348135142834; +447881829706</p>
                        <p><strong>Hours:</strong> Monday-Friday, 9:00 AM - 6:00 PM</p>
                        <a 
                            href="https://wa.me/message/G6CF3X6TSRAAJ1" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-medium"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                            </svg>
                            WhatsApp Us
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}