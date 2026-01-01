import React from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, Calendar, Banknote } from "lucide-react";
import { format } from "date-fns";

const statusConfig = {
    draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700 border-gray-300' },
    payment_pending: { label: 'Payment Pending', color: 'bg-amber-100 text-amber-700 border-amber-300' },
    payment_uploaded: { label: 'Payment Uploaded', color: 'bg-blue-100 text-blue-700 border-blue-300' },
    processing: { label: 'Processing', color: 'bg-purple-100 text-purple-700 border-purple-300' },
    completed: { label: 'Completed', color: 'bg-green-100 text-green-700 border-green-300' },
    rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700 border-red-300' }
};

export default function RequestCard({ request, onClick }) {
    const statusStyle = statusConfig[request.status] || statusConfig.draft;

    const formatCurrency = (amount, currency = 'NGN') => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 0
        }).format(amount);
    };

    return (
        <Card 
            className="hover:shadow-lg transition-all duration-300 cursor-pointer border-2 hover:border-blue-200"
            onClick={onClick}
        >
            <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-bold text-lg text-slate-800">{request.client_name}</h3>
                        <p className="text-sm text-slate-500">{request.client_email}</p>
                    </div>
                    <Badge className={`${statusStyle.color} border`}>
                        {statusStyle.label}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-slate-400 mt-0.5" />
                        <div>
                            <p className="text-xs text-slate-500">Visa Type</p>
                            <p className="text-sm font-semibold text-slate-700 capitalize">
                                {request.visa_type}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <Calendar className="w-4 h-4 text-slate-400 mt-0.5" />
                        <div>
                            <p className="text-xs text-slate-500">Created</p>
                            <p className="text-sm font-semibold text-slate-700">
                                {format(new Date(request.created_date), 'MMM d, yyyy')}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="pt-3 border-t">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Banknote className="w-5 h-5 text-blue-600" />
                            <div>
                                <p className="text-xs text-slate-500">POF Required</p>
                                <p className="text-lg font-bold text-blue-600">
                                    {formatCurrency(request.final_pof_naira)}
                                </p>
                            </div>
                        </div>
                        <Button variant="ghost" size="sm" className="text-blue-600">
                            View Details
                            <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}