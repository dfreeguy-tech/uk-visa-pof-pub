import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import POFCalculator from '../components/request/POFCalculator';
import { Shield, TrendingUp, FileCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

export default function Home() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [exchangeRate, setExchangeRate] = useState('');
    const [showCalculator, setShowCalculator] = useState(false);
    const rateInputRef = React.useRef(null);

    const { data: settings, isLoading: loadingSettings } = useQuery({
        queryKey: ['settings'],
        queryFn: async () => {
            const data = await base44.entities.Settings.list();
            const rateSettings = data.find(s => s.setting_key === 'exchange_rate');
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

    const handleCalculate = (data) => {
        createRequestMutation.mutate(data);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
                            <Shield className="w-4 h-4" />
                            <span className="text-sm font-medium">Trusted by thousands of visa applicants</span>
                        </div>
                        <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
                            UK Visa Proof of Funds
                            <span className="block text-blue-300 mt-2">By Easy Route Travels</span>
                        </h1>
                        <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                            Professional proof of funds service for UK student and work visa applications
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button
                                size="lg"
                                onClick={() => {
                                    setShowCalculator(true);
                                    setTimeout(() => {
                                        rateInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        rateInputRef.current?.focus();
                                    }, 100);
                                }}
                                className="bg-white text-blue-900 hover:bg-blue-50 text-lg px-8 py-6"
                            >
                                Start Your Application
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => navigate(createPageUrl('MyRequests'))}
                                className="border-white text-white hover:bg-white/10 text-lg px-8 py-6"
                            >
                                Track My Application
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid md:grid-cols-3 gap-8 mb-16">
                    <Card className="border-none shadow-xl">
                        <CardHeader>
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                                <TrendingUp className="w-6 h-6 text-blue-600" />
                            </div>
                            <CardTitle className="text-xl">Real-Time Calculations</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-600">
                                Instant POF calculations with current exchange rates and automatic buffer addition
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl">
                        <CardHeader>
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                                <Shield className="w-6 h-6 text-green-600" />
                            </div>
                            <CardTitle className="text-xl">Secure & Reliable</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-600">
                                Your financial information is protected with industry-standard security measures
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl">
                        <CardHeader>
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                                <FileCheck className="w-6 h-6 text-purple-600" />
                            </div>
                            <CardTitle className="text-xl">Fast Processing</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-600">
                                Quick turnaround time to ensure you meet your visa application deadlines
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Calculator Section */}
                {showCalculator && (
                    <div className="mb-16">
                        <div className="max-w-3xl mx-auto mb-8">
                            <Card className="bg-amber-50 border-amber-200">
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
                        </div>

                        {exchangeRate && (
                            <div className="max-w-3xl mx-auto">
                                <POFCalculator
                                    onCalculate={handleCalculate}
                                    exchangeRate={exchangeRate}
                                    isLoading={createRequestMutation.isPending}
                                />
                            </div>
                        )}
                    </div>
                )}

                {/* How It Works */}
                <div className="mt-16 max-w-4xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-12 text-slate-800">
                        How It Works
                    </h2>
                    <div className="space-y-6">
                        {[
                            { step: 1, title: 'Submit Your Details', desc: 'Enter your tuition fees, deposit paid, and maintenance requirements' },
                            { step: 2, title: 'Get Instant Calculation', desc: 'View your POF amount in Naira with exchange rate and buffer applied' },
                            { step: 3, title: 'Upload Payment Receipt', desc: 'Make payment and upload your receipt for verification' },
                            { step: 4, title: 'Track Your Application', desc: 'Monitor your request status in real-time until completion' }
                        ].map((item) => (
                            <div key={item.step} className="flex gap-6 items-start">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0">
                                    {item.step}
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-slate-800 mb-2">{item.title}</h3>
                                    <p className="text-slate-600">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}