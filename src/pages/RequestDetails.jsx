import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Upload, CheckCircle2, FileText, Loader2, ExternalLink, CreditCard } from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import MonnifyPayment from '../components/payment/MonnifyPayment';

const statusConfig = {
    draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700 border-gray-300' },
    payment_pending: { label: 'Payment Pending', color: 'bg-amber-100 text-amber-700 border-amber-300' },
    payment_uploaded: { label: 'Payment Uploaded', color: 'bg-blue-100 text-blue-700 border-blue-300' },
    processing: { label: 'Processing', color: 'bg-purple-100 text-purple-700 border-purple-300' },
    completed: { label: 'Completed', color: 'bg-green-100 text-green-700 border-green-300' },
    rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700 border-red-300' }
};

export default function RequestDetails() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const requestId = urlParams.get('id');
    const [uploadingReceipt, setUploadingReceipt] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: request, isLoading } = useQuery({
        queryKey: ['request', requestId],
        queryFn: async () => {
            const requests = await base44.entities.ProofOfFundsRequest.filter({ id: requestId });
            return requests[0];
        },
        enabled: !!requestId
    });

    const { data: accountBalance } = useQuery({
        queryKey: ['account-balance'],
        queryFn: async () => {
            const settings = await base44.entities.Settings.list();
            const balanceSettings = settings.find(s => s.setting_key === 'account_balance');
            return balanceSettings?.setting_value || 'Contact admin for account details';
        }
    });

    const updateRequestMutation = useMutation({
        mutationFn: async (data) => {
            return await base44.entities.ProofOfFundsRequest.update(requestId, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['request', requestId]);
            toast.success('Request updated successfully!');
        }
    });

    const handleUploadReceipt = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingReceipt(true);
        try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });
            await updateRequestMutation.mutateAsync({
                payment_receipt_url: file_url,
                status: 'payment_uploaded',
                payment_marked_at: new Date().toISOString()
            });
            toast.success('Payment receipt uploaded successfully!');
        } catch (error) {
            toast.error('Failed to upload receipt. Please try again.');
        } finally {
            setUploadingReceipt(false);
        }
    };

    const formatCurrency = (amount, currency = 'NGN') => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2
        }).format(amount);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Skeleton className="h-96" />
                </div>
            </div>
        );
    }

    if (!request) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <p className="text-slate-600">Request not found</p>
                    <Button onClick={() => navigate(createPageUrl('MyRequests'))} className="mt-4">
                        Back to Requests
                    </Button>
                </div>
            </div>
        );
    }

    const statusStyle = statusConfig[request.status];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(createPageUrl('MyRequests'))}
                    className="mb-6"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Requests
                </Button>

                <div className="grid gap-6">
                    {/* Status Card */}
                    <Card className="border-2">
                        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-2xl mb-2">{request.client_name}</CardTitle>
                                    <p className="text-sm text-slate-600">
                                        Created on {format(new Date(request.created_date), 'MMMM d, yyyy')}
                                    </p>
                                </div>
                                <Badge className={`${statusStyle.color} border text-base px-4 py-2`}>
                                    {statusStyle.label}
                                </Badge>
                            </div>
                        </CardHeader>
                    </Card>

                    {/* Financial Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="w-5 h-5 text-blue-600" />
                                Financial Breakdown
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="text-sm font-semibold text-slate-700 mb-4 uppercase tracking-wide">
                                        GBP Amounts
                                    </h4>
                                    <div className="space-y-3">
                                        {request.visa_type === 'student' && request.study_location && (
                                            <div className="flex justify-between py-2 border-b bg-blue-50 px-3 rounded">
                                                <span className="text-slate-600">Study Location</span>
                                                <span className="font-semibold capitalize">
                                                    {request.study_location === 'london' ? 'London' : 'Outside London'}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between py-2 border-b">
                                            <span className="text-slate-600">Total Tuition</span>
                                            <span className="font-semibold">£{request.tuition_fee_gbp?.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b">
                                            <span className="text-slate-600">Deposit Paid</span>
                                            <span className="font-semibold text-green-600">-£{request.deposit_paid_gbp?.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b">
                                            <span className="text-slate-600">Outstanding</span>
                                            <span className="font-semibold">£{request.outstanding_balance_gbp?.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b">
                                            <span className="text-slate-600">Maintenance Fee</span>
                                            <span className="font-semibold">£{request.maintenance_fee_gbp?.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between py-3 bg-blue-50 px-3 rounded-lg">
                                            <span className="font-bold text-slate-800">Total Required</span>
                                            <span className="font-bold text-blue-600">£{request.total_required_gbp?.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-semibold text-slate-700 mb-4 uppercase tracking-wide">
                                        Naira Conversion
                                    </h4>
                                    <div className="space-y-3">
                                        <div className="flex justify-between py-2 border-b">
                                            <span className="text-slate-600">Exchange Rate</span>
                                            <span className="font-semibold">₦{request.exchange_rate?.toFixed(2)}/£</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b">
                                            <span className="text-slate-600">Base Amount</span>
                                            <span className="font-semibold">{formatCurrency(request.total_naira)}</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b">
                                            <span className="text-slate-600">Fluctuation Buffer</span>
                                            <span className="font-semibold text-amber-600">+{formatCurrency(2000000)}</span>
                                        </div>
                                        <div className="flex justify-between py-3 bg-gradient-to-r from-blue-50 to-indigo-50 px-3 rounded-lg">
                                            <span className="font-bold text-slate-800">Final POF</span>
                                            <span className="font-bold text-blue-600 text-lg">
                                                {formatCurrency(request.final_pof_naira)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Payment Section */}
                    {request.status === 'payment_pending' && (
                        <Card className="border-2 border-blue-200 bg-blue-50/50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-blue-900">
                                    <Upload className="w-5 h-5" />
                                    Payment Instructions
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {!showPaymentModal ? (
                                    <>
                                        <Button
                                            onClick={() => setShowPaymentModal(true)}
                                            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 py-6 text-lg"
                                        >
                                            <CreditCard className="w-5 h-5 mr-2" />
                                            Pay Now with Monnify (₦{(request.final_pof_naira * 0.02).toLocaleString('en-NG')})
                                        </Button>

                                        <div className="relative">
                                            <div className="absolute inset-0 flex items-center">
                                                <div className="w-full border-t border-slate-300"></div>
                                            </div>
                                            <div className="relative flex justify-center text-sm">
                                                <span className="px-2 bg-blue-50/50 text-slate-500">Or pay via bank transfer</span>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <MonnifyPayment
                                        amount={request.final_pof_naira * 0.02}
                                        paymentType="pof"
                                        relatedRequestId={request.id}
                                        userEmail={user?.email}
                                        userName={user?.full_name}
                                        onSuccess={() => {
                                            setShowPaymentModal(false);
                                            queryClient.invalidateQueries(['request', requestId]);
                                        }}
                                        onClose={() => setShowPaymentModal(false)}
                                    />
                                )}

                                <div className="bg-white rounded-lg p-6 border-2 border-blue-200">
                                    <h4 className="font-semibold text-slate-800 mb-4">Bank Transfer Details</h4>
                                    <div className="bg-slate-50 p-4 rounded-lg space-y-2">
                                        <div className="flex justify-between py-2 border-b">
                                            <span className="text-slate-600 font-medium">Account Number:</span>
                                            <span className="font-mono font-bold text-slate-800">1000305006</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b">
                                            <span className="text-slate-600 font-medium">Account Name:</span>
                                            <span className="font-semibold text-slate-800">Ruthis Global Services Ltd</span>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <span className="text-slate-600 font-medium">Bank:</span>
                                            <span className="font-semibold text-slate-800">{accountBalance || 'Parallex Bank'}</span>
                                        </div>
                                    </div>
                                    <div className="mt-4 space-y-2">
                                        <div className="bg-blue-50 border border-blue-200 rounded p-3">
                                            <p className="text-xs text-slate-600 mb-1">Service Fee (2% of POF):</p>
                                            <p className="text-2xl font-bold text-blue-600">
                                                {formatCurrency(request.final_pof_naira * 0.02)}
                                            </p>
                                        </div>
                                        <p className="text-sm text-slate-600">
                                            Transfer the service fee amount above to the account (if paying via bank transfer)
                                        </p>
                                        </div>
                                        </div>

                                        <div className="space-y-3">
                                    <Label htmlFor="receipt" className="text-base font-semibold">
                                        Upload Payment Receipt
                                    </Label>
                                    <div className="flex items-center gap-4">
                                        <Input
                                            id="receipt"
                                            type="file"
                                            accept="image/*,.pdf"
                                            onChange={handleUploadReceipt}
                                            disabled={uploadingReceipt}
                                            className="flex-1"
                                        />
                                        {uploadingReceipt && (
                                            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-600">
                                        Accepted formats: JPG, PNG, PDF (Max 10MB)
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Receipt Uploaded */}
                    {request.payment_receipt_url && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-green-700">
                                    <CheckCircle2 className="w-5 h-5" />
                                    Payment Receipt
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between bg-green-50 p-4 rounded-lg border border-green-200">
                                    <div>
                                        <p className="font-semibold text-slate-800">Receipt uploaded successfully</p>
                                        <p className="text-sm text-slate-600">
                                            {request.payment_marked_at && 
                                                `Uploaded on ${format(new Date(request.payment_marked_at), 'MMM d, yyyy h:mm a')}`
                                            }
                                        </p>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => window.open(request.payment_receipt_url, '_blank')}
                                    >
                                        View Receipt
                                        <ExternalLink className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Admin Notes */}
                    {request.admin_notes && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Updates & Notes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-slate-700 whitespace-pre-wrap">{request.admin_notes}</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}