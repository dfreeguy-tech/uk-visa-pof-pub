import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, CheckCircle2, Loader2 } from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';
import MonnifyPayment from '../components/payment/MonnifyPayment';

const statusColors = {
    pending: 'bg-amber-100 text-amber-800',
    processing: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    refunded: 'bg-purple-100 text-purple-800'
};

export default function TuitionPaymentConfirmation() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const requestId = new URLSearchParams(window.location.search).get('id');

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: request, isLoading } = useQuery({
        queryKey: ['tuition-request', requestId],
        queryFn: async () => {
            const requests = await base44.entities.TuitionPaymentRequest.filter({ id: requestId });
            return requests[0];
        },
        enabled: !!requestId
    });

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 py-12">
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                </div>
            </div>
        );
    }

    if (!request) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 py-12">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-slate-600">Request not found</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(createPageUrl('Home'))}
                    className="mb-6"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Home
                </Button>

                <div className="space-y-6">
                    {/* Request Details */}
                    <Card>
                        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50">
                            <div className="flex items-center justify-between">
                                <CardTitle>Tuition Payment Request</CardTitle>
                                <Badge className={statusColors[request.status]}>
                                    {request.status}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm text-slate-600">Student Name</p>
                                    <p className="font-semibold text-slate-800">{request.client_name}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-600">University</p>
                                    <p className="font-semibold text-slate-800">{request.school_name}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-600">Country</p>
                                    <p className="font-semibold text-slate-800 capitalize">
                                        {request.country === 'united_kingdom' ? '🇬🇧 United Kingdom' : '🇨🇦 Canada'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-600">Tuition Fee</p>
                                    <p className="font-semibold text-slate-800">
                                        {request.country === 'united_kingdom' 
                                            ? `£${request.tuition_amount_gbp?.toLocaleString('en-GB', { minimumFractionDigits: 2 })}`
                                            : `$${request.tuition_amount_cad?.toLocaleString('en-CA', { minimumFractionDigits: 2 })}`
                                        }
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-700">Amount to Pay (Naira):</span>
                                    <span className="text-2xl font-bold text-emerald-700">
                                        ₦{request.amount_in_naira?.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                </div>
                                {request.exchange_rate && (
                                    <p className="text-sm text-slate-600 mt-2">
                                        Exchange rate: {request.exchange_rate}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Payment Section */}
                    {request.status === 'pending' && (
                        <div className="space-y-4">
                            {!showPaymentModal ? (
                                <Card>
                                    <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                                        <CardTitle className="flex items-center gap-2">
                                            <CreditCard className="w-5 h-5 text-green-600" />
                                            Complete Payment
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <div className="space-y-4">
                                            <p className="text-slate-700">
                                                Click the button below to proceed with secure payment via Monnify
                                            </p>
                                            <Button
                                                onClick={() => setShowPaymentModal(true)}
                                                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 py-6"
                                            >
                                                <CreditCard className="w-5 h-5 mr-2" />
                                                Pay ₦{request.amount_in_naira?.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <MonnifyPayment
                                    amount={request.amount_in_naira}
                                    paymentType="tuition"
                                    relatedRequestId={request.id}
                                    userEmail={request.client_email}
                                    userName={request.client_name}
                                    onSuccess={() => {
                                        setShowPaymentModal(false);
                                        queryClient.invalidateQueries(['tuition-request', requestId]);
                                        toast.success('Payment successful! We will process your tuition payment shortly.');
                                        setTimeout(() => {
                                            navigate(createPageUrl('Home'));
                                        }, 2000);
                                    }}
                                    onClose={() => setShowPaymentModal(false)}
                                />
                            )}
                        </div>
                    )}

                    {request.status === 'processing' && (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-slate-800 mb-2">Payment Received!</h3>
                                <p className="text-slate-600">
                                    We are processing your tuition payment. You will receive confirmation via email shortly.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}