import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calculator, ArrowRight, Loader2, GraduationCap, Briefcase } from "lucide-react";

export default function POFCalculator({ onCalculate, exchangeRate, isLoading }) {
    const [formData, setFormData] = useState({
        client_name: '',
        client_email: '',
        client_phone: '',
        visa_type: '',
        study_location: '',
        course_duration_months: '',
        tuition_fee_gbp: '',
        deposit_paid_gbp: '',
        maintenance_fee_gbp: ''
    });

    const [calculation, setCalculation] = useState(null);
    const [useCustomAmount, setUseCustomAmount] = useState(false);
    const [customAmount, setCustomAmount] = useState('');

    // Auto-calculate maintenance fee based on location and duration
    useEffect(() => {
        if (formData.study_location && formData.course_duration_months) {
            const monthlyRate = formData.study_location === 'london' ? 1529 : 1171;
            const durationMonths = parseFloat(formData.course_duration_months);
            const maxMonths = durationMonths > 9 ? 9 : durationMonths; // UK visa max is 9 months
            const maintenanceFee = monthlyRate * maxMonths;
            setFormData(prev => ({ ...prev, maintenance_fee_gbp: maintenanceFee.toString() }));
        }
    }, [formData.study_location, formData.course_duration_months]);

    useEffect(() => {
        if (formData.visa_type === 'work' && customAmount && exchangeRate) {
            // For work visa, use custom amount directly
            const rate = parseFloat(exchangeRate) || 0;
            const amount = parseFloat(customAmount) || 0;
            const finalPOF = amount + 2000000;
            
            setCalculation({
                outstanding_balance_gbp: 0,
                total_required_gbp: amount / rate,
                total_naira: amount,
                final_pof_naira: finalPOF,
                exchange_rate: rate
            });
        } else if (formData.visa_type === 'student' && formData.tuition_fee_gbp && formData.deposit_paid_gbp && formData.maintenance_fee_gbp && exchangeRate) {
            calculatePOF();
        }
    }, [formData.tuition_fee_gbp, formData.deposit_paid_gbp, formData.maintenance_fee_gbp, formData.visa_type, customAmount, exchangeRate]);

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
            const finalAmount = (formData.visa_type === 'student' && useCustomAmount && customAmount) 
                ? parseFloat(customAmount) 
                : calculation.final_pof_naira;
            
            onCalculate({
                ...formData,
                ...calculation,
                final_pof_naira: finalAmount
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
                        
                        <div className="space-y-3 pt-4 border-t">
                            <Label>Visa Type *</Label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFormData({ ...formData, visa_type: 'student' });
                                        setCustomAmount('');
                                        setCalculation(null);
                                    }}
                                    className={`flex flex-col items-center gap-3 p-4 rounded-lg border-2 transition-all ${
                                        formData.visa_type === 'student'
                                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                                            : 'border-slate-200 hover:border-slate-300'
                                    }`}
                                >
                                    <GraduationCap className="w-8 h-8" />
                                    <span className="font-semibold">Student Visa</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFormData({ 
                                            ...formData, 
                                            visa_type: 'work',
                                            tuition_fee_gbp: '',
                                            deposit_paid_gbp: '',
                                            maintenance_fee_gbp: '',
                                            study_location: '',
                                            course_duration_months: ''
                                        });
                                        setCustomAmount('');
                                        setCalculation(null);
                                    }}
                                    className={`flex flex-col items-center gap-3 p-4 rounded-lg border-2 transition-all ${
                                        formData.visa_type === 'work'
                                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                                            : 'border-slate-200 hover:border-slate-300'
                                    }`}
                                >
                                    <Briefcase className="w-8 h-8" />
                                    <span className="font-semibold">Work Visa</span>
                                </button>
                            </div>
                        </div>
                        
                        {formData.visa_type === 'student' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                                <div className="space-y-2">
                                    <Label htmlFor="study_location">Study Location *</Label>
                                    <Select
                                        value={formData.study_location}
                                        onValueChange={(value) => setFormData({ ...formData, study_location: value })}
                                        required
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select location" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="london">London (Inner London Borough)</SelectItem>
                                            <SelectItem value="outside_london">Outside London</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <p className="text-xs text-slate-600">
                                        This affects your maintenance fund calculation
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="course_duration_months">Course Duration (Months) *</Label>
                                    <Input
                                        id="course_duration_months"
                                        type="number"
                                        min="1"
                                        max="36"
                                        value={formData.course_duration_months}
                                        onChange={(e) => setFormData({ ...formData, course_duration_months: e.target.value })}
                                        placeholder="e.g., 12"
                                        required
                                    />
                                    <p className="text-xs text-slate-600">
                                        Max 9 months counted for maintenance
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Financial Information */}
                    {formData.visa_type === 'student' && (
                        <div className="space-y-4 pt-4 border-t">
                            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                                Financial Details (GBP)
                            </h3>
                            <div className="grid grid-cols-1 gap-4">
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
                                    <Label htmlFor="maintenance_fee_gbp">
                                        Maintenance Fee *
                                        {formData.study_location && (
                                            <span className="text-xs font-normal text-green-600 ml-2">
                                                (Auto-calculated)
                                            </span>
                                        )}
                                    </Label>
                                    <Input
                                        id="maintenance_fee_gbp"
                                        type="number"
                                        step="0.01"
                                        value={formData.maintenance_fee_gbp}
                                        onChange={(e) => setFormData({ ...formData, maintenance_fee_gbp: e.target.value })}
                                        placeholder="0.00"
                                        required
                                        disabled={!formData.study_location}
                                    />
                                    {formData.study_location && (
                                        <p className="text-xs text-slate-600">
                                            {formData.study_location === 'london' ? '£1,529/month' : '£1,171/month'} × {Math.min(parseFloat(formData.course_duration_months) || 0, 9)} months
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {formData.visa_type === 'work' && (
                        <div className="space-y-4 pt-4 border-t">
                            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                                Amount Needed
                            </h3>
                            <div className="space-y-2">
                                <Label htmlFor="work_amount">Amount Required (Naira) *</Label>
                                <Input
                                    id="work_amount"
                                    type="number"
                                    step="0.01"
                                    value={customAmount}
                                    onChange={(e) => setCustomAmount(e.target.value)}
                                    placeholder="Enter amount in Naira..."
                                    className="text-lg font-semibold"
                                    required
                                />
                                {customAmount && (
                                    <p className="text-sm text-blue-600 font-medium">
                                        Amount: {formatCurrency(parseFloat(customAmount))}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Calculation Results */}
                    {calculation && (
                        <div className="space-y-4 pt-4 border-t bg-gradient-to-br from-blue-50 to-indigo-50 -mx-6 px-6 py-4">
                            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                                POF Calculation
                            </h3>
                            <div className="space-y-3">
                                {formData.visa_type === 'student' && (
                                    <>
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
                                    </>
                                )}
                                {formData.visa_type === 'work' && (
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-sm text-slate-600">Base Amount</span>
                                        <span className="font-semibold text-slate-800">
                                            {formatCurrency(calculation.total_naira)}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm text-slate-600">Buffer (Fluctuation)</span>
                                    <span className="font-medium text-amber-600">
                                        +{formatCurrency(2000000)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-3 border-t-2 border-blue-200 bg-white rounded-lg px-4 mt-3">
                                    <span className="text-base font-bold text-slate-800">Final POF Amount</span>
                                    <span className="text-xl font-bold text-blue-600">
                                        {formatCurrency(calculation.final_pof_naira)}
                                    </span>
                                </div>
                            </div>

                            {/* Custom Amount Option for Students */}
                            {formData.visa_type === 'student' && (
                                <div className="space-y-3 pt-4 border-t">
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="checkbox"
                                            id="useCustom"
                                            checked={useCustomAmount}
                                            onChange={(e) => {
                                                setUseCustomAmount(e.target.checked);
                                                if (!e.target.checked) setCustomAmount('');
                                            }}
                                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <Label htmlFor="useCustom" className="text-sm font-medium cursor-pointer">
                                            Use custom amount instead
                                        </Label>
                                    </div>
                                    
                                    {useCustomAmount && (
                                        <div className="space-y-2">
                                            <Label htmlFor="custom_amount">Custom POF Amount (Naira) *</Label>
                                            <Input
                                                id="custom_amount"
                                                type="number"
                                                step="0.01"
                                                value={customAmount}
                                                onChange={(e) => setCustomAmount(e.target.value)}
                                                placeholder="Enter custom amount..."
                                                className="text-lg font-semibold"
                                                required
                                            />
                                            {customAmount && (
                                                <p className="text-sm text-green-600 font-medium">
                                                    Final Amount: {formatCurrency(parseFloat(customAmount))}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    <Button
                        type="submit"
                        disabled={!calculation || isLoading || (formData.visa_type === 'student' && useCustomAmount && !customAmount)}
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