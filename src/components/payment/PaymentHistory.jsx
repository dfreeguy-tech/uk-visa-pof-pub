import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Receipt, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

const statusColors = {
    pending: 'bg-amber-100 text-amber-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    expired: 'bg-slate-100 text-slate-800'
};

export default function PaymentHistory({ userEmail }) {
    const { data: payments, isLoading } = useQuery({
        queryKey: ['payments', userEmail],
        queryFn: async () => {
            return await base44.entities.Payment.filter({ user_email: userEmail }, '-created_date');
        },
        enabled: !!userEmail
    });

    if (isLoading) {
        return (
            <Card>
                <CardContent className="py-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-purple-600" />
                    Payment History
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
                {payments && payments.length > 0 ? (
                    <div className="space-y-3">
                        {payments.map(payment => (
                            <div
                                key={payment.id}
                                className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                            >
                                <div>
                                    <p className="font-semibold text-slate-800">
                                        {payment.payment_type === 'pof' ? 'Proof of Funds' : 'Tuition Payment'}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                        ₦{payment.amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {format(new Date(payment.created_date), 'MMM d, yyyy h:mm a')}
                                    </p>
                                </div>
                                <Badge className={statusColors[payment.payment_status]}>
                                    {payment.payment_status}
                                </Badge>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-slate-500 py-8">No payment history yet</p>
                )}
            </CardContent>
        </Card>
    );
}