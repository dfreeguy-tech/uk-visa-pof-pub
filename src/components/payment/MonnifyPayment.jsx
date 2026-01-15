import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CreditCard, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function MonnifyPayment({ 
    amount, 
    paymentType, 
    relatedRequestId, 
    userEmail, 
    userName,
    onSuccess,
    onClose 
}) {
    const [loading, setLoading] = useState(false);
    const [paymentReference, setPaymentReference] = useState(null);

    const initializePayment = async () => {
        setLoading(true);
        try {
            // Generate unique reference
            const reference = `${paymentType.toUpperCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            // Create payment record
            const payment = await base44.entities.Payment.create({
                reference,
                payment_type: paymentType,
                related_request_id: relatedRequestId,
                user_email: userEmail,
                user_name: userName,
                amount: amount,
                payment_status: 'pending'
            });

            setPaymentReference(reference);

            // Initialize Monnify payment
            // Note: This requires Monnify SDK to be loaded
            if (window.MonnifySDK) {
                window.MonnifySDK.initialize({
                    amount: amount,
                    currency: "NGN",
                    reference: reference,
                    customerName: userName,
                    customerEmail: userEmail,
                    apiKey: process.env.MONNIFY_API_KEY || "MK_TEST_SAF7HR5F3F", // This should come from backend
                    contractCode: process.env.MONNIFY_CONTRACT_CODE || "4934121686", // This should come from backend
                    paymentDescription: `${paymentType === 'pof' ? 'Proof of Funds' : 'Tuition Fee'} Payment`,
                    isTestMode: true, // Set to false for production
                    metadata: {
                        payment_type: paymentType,
                        request_id: relatedRequestId
                    },
                    onComplete: function(response) {
                        handlePaymentCallback(response, payment.id);
                    },
                    onClose: function() {
                        setLoading(false);
                        if (onClose) onClose();
                    }
                });
            } else {
                toast.error('Payment system not available. Please try again later.');
                setLoading(false);
            }
        } catch (error) {
            console.error('Payment initialization error:', error);
            toast.error('Failed to initialize payment');
            setLoading(false);
        }
    };

    const handlePaymentCallback = async (response, paymentId) => {
        try {
            if (response.status === 'SUCCESS') {
                // Update payment record
                await base44.entities.Payment.update(paymentId, {
                    payment_status: 'paid',
                    monnify_reference: response.transactionReference,
                    payment_method: response.paymentMethod,
                    paid_at: new Date().toISOString(),
                    metadata: JSON.stringify(response)
                });

                // Update related request status and create notification
                if (paymentType === 'pof') {
                    await base44.entities.ProofOfFundsRequest.update(relatedRequestId, {
                        status: 'payment_uploaded',
                        payment_marked_at: new Date().toISOString()
                    });
                    
                    // Create notification
                    await base44.entities.Notification.create({
                        user_email: userEmail,
                        title: 'Payment Received',
                        message: 'Your payment has been received successfully. We will process your POF request shortly.',
                        type: 'payment_received',
                        related_request_id: relatedRequestId,
                        is_read: false
                    });
                    
                    // Send email
                    await base44.integrations.Core.SendEmail({
                        to: userEmail,
                        subject: 'Payment Received - POF Request',
                        body: `
                            <h2>Hello ${userName},</h2>
                            <p>We have successfully received your payment of ₦${amount.toLocaleString()}.</p>
                            <p>Your POF request is now being processed. We'll notify you of any updates.</p>
                            <p>Best regards,<br/>Easy Route Travels Team</p>
                        `
                    });
                } else if (paymentType === 'tuition') {
                    await base44.entities.TuitionPaymentRequest.update(relatedRequestId, {
                        status: 'processing'
                    });
                }

                toast.success('Payment successful!');
                if (onSuccess) onSuccess(response);
            } else {
                // Update payment as failed
                await base44.entities.Payment.update(paymentId, {
                    payment_status: 'failed',
                    metadata: JSON.stringify(response)
                });
                toast.error('Payment failed. Please try again.');
            }
        } catch (error) {
            console.error('Payment callback error:', error);
            toast.error('Error processing payment. Please contact support.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-green-600" />
                    Secure Payment
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
                <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600">Amount to Pay:</span>
                                <span className="text-2xl font-bold text-slate-800">
                                    ₦{amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-600">Payment Type:</span>
                                <span className="font-medium">{paymentType === 'pof' ? 'Proof of Funds' : 'Tuition Fee'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <p className="text-sm text-slate-600">
                            • Your payment is secured by Monnify
                        </p>
                        <p className="text-sm text-slate-600">
                            • You can pay via Card, Bank Transfer, or USSD
                        </p>
                        <p className="text-sm text-slate-600">
                            • Payment confirmation is instant
                        </p>
                    </div>

                    <Button
                        onClick={initializePayment}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 py-6"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <CreditCard className="w-5 h-5 mr-2" />
                                Proceed to Payment
                            </>
                        )}
                    </Button>

                    <p className="text-xs text-center text-slate-500">
                        By proceeding, you agree to our terms and conditions
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}