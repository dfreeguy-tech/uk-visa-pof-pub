import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calculator, ArrowRight, Loader2 } from "lucide-react";

export default function POFCalculator({ onCalculate, exchangeRate, isLoading }) {
    const [formData, setFormData] = useState({
        client_name: '',
        client_email: '',
        client_phone: '',
        visa_type: '',
        tuition_fee_gbp: '',
        deposit_paid_gbp: '',
        maintenance_fee_gbp: ''
    });

    const [calculation, setCalculation] = useState(null);

    useEffect(() => {
        if (formData.tuition_fee_gbp && formData.deposit_paid_gbp && formData.maintenance_fee_gbp && exchangeRate) {
            calculatePOF();
        }
    }, [formData.tuition_fee_gbp, formData.deposit_paid_gbp, formData.maintenance_fee_gbp, exchangeRate]);

    const calculatePOF = () => {
        const tuition = parseFloat(formData.tuition_fee_gbp) || 0;
        const deposit = parseFloat(formData.deposit_paid_gbp) || 0;
        const maintenance = parseFloat(formData.maintenance_fee_gbp) || 0;
        const rate = parseFloat(exchangeRate) || 0;

        const outstanding = tuition - deposit;
        const totalGBP = outstanding + maintenance;
        const totalNaira = totalGBP * rate;
        const finalPOF = totalNaira + 2000000;

        setCalculation({
            outstanding_balance_gbp: outstanding,
            total_required_gbp: totalGBP,
            total_naira: totalNaira,
            final_pof_naira: finalPOF,
            exchange_rate: rate
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (calculation) {
            onCalculate({
                ...formData,
                ...calculation
            });
        }
    };

    const formatCurrency = (amount, currency = 'NGN') => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2
        }).format(amount);
    };

    return (
        <form onSubmit={handleSubmit}>
            <Card className="border-2 border-slate-200">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                    <CardTitle className="flex items-center gap-2 text-slate-800">
                        <Calculator className="w-5 h-5 text-blue-600" />
                        New POF Request
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                    {/* Personal Information */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                            Applicant Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                <Label htmlFor="visa_type">Visa Type *</Label>
                                <Select
                                    value={formData.visa_type}
                                    onValueChange={(value) => setFormData({ ...formData, visa_type: value })}
                                    required
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select visa type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="student">Student Visa</SelectItem>
                                        <SelectItem value="work">Work Visa</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    {/* Financial Information */}
                    <div className="space-y-4 pt-4 border-t">
                        <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                            Financial Details (GBP)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="tuition_fee_gbp">Total Tuition Fee *</Label>
                                <Input
                                    id="tuition_fee_gbp"
                                    type="number"
                                    step="0.01"
                                    value={formData.tuition_fee_gbp}
                                    onChange={(e) => setFormData({ ...formData, tuition_fee_gbp: e.target.value })}
                                    placeholder="0.00"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="deposit_paid_gbp">Deposit Paid *</Label>
                                <Input
                                    id="deposit_paid_gbp"
                                    type="number"
                                    step="0.01"
                                    value={formData.deposit_paid_gbp}
                                    onChange={(e) => setFormData({ ...formData, deposit_paid_gbp: e.target.value })}
                                    placeholder="0.00"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="maintenance_fee_gbp">Maintenance Fee *</Label>
                                <Input
                                    id="maintenance_fee_gbp"
                                    type="number"
                                    step="0.01"
                                    value={formData.maintenance_fee_gbp}
                                    onChange={(e) => setFormData({ ...formData, maintenance_fee_gbp: e.target.value })}
                                    placeholder="0.00"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Calculation Results */}
                    {calculation && (
                        <div className="space-y-4 pt-4 border-t bg-gradient-to-br from-blue-50 to-indigo-50 -mx-6 px-6 py-4">
                            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                                POF Calculation
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm text-slate-600">Outstanding Balance</span>
                                    <span className="font-semibold text-slate-800">
                                        £{calculation.outstanding_balance_gbp.toFixed(2)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm text-slate-600">Total Required (GBP)</span>
                                    <span className="font-semibold text-slate-800">
                                        £{calculation.total_required_gbp.toFixed(2)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-t">
                                    <span className="text-sm text-slate-600">Exchange Rate</span>
                                    <span className="font-medium text-blue-600">
                                        ₦{calculation.exchange_rate.toFixed(2)}/£
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm text-slate-600">Amount in Naira</span>
                                    <span className="font-semibold text-slate-800">
                                        {formatCurrency(calculation.total_naira)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm text-slate-600">Buffer (Fluctuation)</span>
                                    <span className="font-medium text-amber-600">
                                        +{formatCurrency(2000000)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-3 border-t-2 border-blue-200 bg-white rounded-lg px-4 mt-3">
                                    <span className="text-base font-bold text-slate-800">Final POF Required</span>
                                    <span className="text-xl font-bold text-blue-600">
                                        {formatCurrency(calculation.final_pof_naira)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    <Button
                        type="submit"
                        disabled={!calculation || isLoading}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-6 text-base"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Creating Request...
                            </>
                        ) : (
                            <>
                                Continue to Payment
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>
        </form>
    );
}