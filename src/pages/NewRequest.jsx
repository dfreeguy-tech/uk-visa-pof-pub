import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import MultiStepPOF from '../components/request/MultiStepPOF';
import { TrendingUp, CheckCircle2, ArrowLeft } from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

export default function NewRequest() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [exchangeRate, setExchangeRate] = useState('');
    const [showCalculator, setShowCalculator] = useState(false);
    const rateInputRef = React.useRef(null);

    const { data: settings, isLoading: loadingSettings } = useQuery({
        queryKey: ['settings'],
        queryFn: async () => {
            const data = await base44.entities.Settings.list();
            const rateSettings = data.find((s) => s.setting_key === 'exchange_rate');
            if (rateSettings) {
                setExchangeRate(rateSettings.setting_value);
            }
            return data;
        }
    });

    const createRequestMutation = useMutation({
        mutationFn: async (requestData) => {
            return await base44.entities.ProofOfFundsRequest.create({
                ...requestData,
                status: 'payment_pending'
            });
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries(['requests']);
            toast.success('Request created successfully!');
            navigate(createPageUrl(`RequestDetails?id=${data.id}`));
        },
        onError: () => {
            toast.error('Failed to create request. Please try again.');
        }
    });

    const handleComplete = (data) => {
        createRequestMutation.mutate(data);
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

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">
                        Start Your POF Application
                    </h1>
                    <p className="text-slate-600">
                        Complete the steps below to submit your proof of funds request
                    </p>
                </div>

                <Card className="bg-amber-50 border-amber-200 mb-6">
                    <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                                <TrendingUp className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-slate-800 mb-2">
                                    Current Exchange Rate
                                </h3>
                                <div className="flex items-center gap-4">
                                    <div className="flex-1">
                                        <Label htmlFor="rate" className="text-sm text-slate-600">
                                            GBP to Naira Rate
                                        </Label>
                                        <Input
                                            ref={rateInputRef}
                                            id="rate"
                                            type="number"
                                            step="0.01"
                                            value={exchangeRate}
                                            onChange={(e) => setExchangeRate(e.target.value)}
                                            placeholder="Enter current rate (e.g., 2100)"
                                            className="mt-1"
                                        />
                                    </div>
                                    {exchangeRate && (
                                        <div className="flex items-center gap-2 text-green-600 mt-6">
                                            <CheckCircle2 className="w-5 h-5" />
                                            <span className="text-sm font-medium">Rate set</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {exchangeRate && (
                    <MultiStepPOF
                        onComplete={handleComplete}
                        exchangeRate={exchangeRate}
                    />
                )}
            </div>
        </div>
    );
}