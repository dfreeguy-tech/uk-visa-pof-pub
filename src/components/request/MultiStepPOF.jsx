import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { GraduationCap, Briefcase, Users, ArrowRight, ArrowLeft, CheckCircle2, Upload, Loader2 } from "lucide-react";
import { base44 } from '@/api/base44Client';

export default function MultiStepPOF({ exchangeRate, onComplete }) {
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        client_name: '',
        client_email: '',
        client_phone: '',
        visa_type: '',
        has_dependents: false,
        has_spouse: false,
        number_of_children: 0,
        study_location: '',
        course_duration_months: '',
        tuition_fee_gbp: '',
        deposit_paid_gbp: '',
        maintenance_fee_gbp: '',
        dependent_maintenance_fee_gbp: 0,
        custom_amount: ''
    });
    const [calculation, setCalculation] = useState(null);
    const [uploadingReceipt, setUploadingReceipt] = useState(false);
    const [receiptUrl, setReceiptUrl] = useState('');
    const [useCustomAmount, setUseCustomAmount] = useState(false);
    const [studentCustomAmount, setStudentCustomAmount] = useState('');

    // Auto-calculate maintenance fee
    useEffect(() => {
        if (formData.study_location && formData.course_duration_months && (formData.visa_type === 'student' || formData.visa_type === 'student_dependent')) {
            const monthlyRate = formData.study_location === 'london' ? 1529 : 1171;
            const durationMonths = parseFloat(formData.course_duration_months);
            const maxMonths = durationMonths > 9 ? 9 : durationMonths;
            const maintenanceFee = monthlyRate * maxMonths;
            
            // Calculate dependent maintenance if student_dependent
            let dependentMaintenance = 0;
            if (formData.visa_type === 'student_dependent') {
                const dependentRate = formData.study_location === 'london' ? 845 : 680;
                const spouseMaintenance = formData.has_spouse ? (dependentRate * maxMonths) : 0;
                const childrenMaintenance = (formData.number_of_children || 0) * (dependentRate * maxMonths);
                dependentMaintenance = spouseMaintenance + childrenMaintenance;
            }
            
            setFormData(prev => ({ 
                ...prev, 
                maintenance_fee_gbp: maintenanceFee.toString(),
                dependent_maintenance_fee_gbp: dependentMaintenance
            }));
        }
    }, [formData.study_location, formData.course_duration_months, formData.visa_type, formData.has_spouse, formData.number_of_children]);

    const calculatePOF = () => {
        const rate = parseFloat(exchangeRate) || 0;

        if (formData.visa_type === 'work') {
            const amount = parseFloat(formData.custom_amount) || 0;
            const finalPOF = amount + 2000000;
            
            return {
                outstanding_balance_gbp: 0,
                total_required_gbp: amount / rate,
                total_naira: amount,
                final_pof_naira: finalPOF,
                exchange_rate: rate
            };
        } else {
            const tuition = parseFloat(formData.tuition_fee_gbp) || 0;
            const deposit = parseFloat(formData.deposit_paid_gbp) || 0;
            const maintenance = parseFloat(formData.maintenance_fee_gbp) || 0;
            const dependentMaintenance = parseFloat(formData.dependent_maintenance_fee_gbp) || 0;
            const outstanding = tuition - deposit;
            const totalGBP = outstanding + maintenance + dependentMaintenance;
            const totalNaira = totalGBP * rate;
            const finalPOF = totalNaira + 2000000;

            return {
                outstanding_balance_gbp: outstanding,
                total_required_gbp: totalGBP,
                total_naira: totalNaira,
                final_pof_naira: finalPOF,
                exchange_rate: rate
            };
        }
    };

    const handleNext = () => {
        if (currentStep === 3 && (formData.visa_type === 'student' || formData.visa_type === 'student_dependent')) {
            setCurrentStep(4);
        } else if (currentStep === 3 && formData.visa_type === 'work') {
            const calc = calculatePOF();
            setCalculation(calc);
            setCurrentStep(6);
        } else if (currentStep === 4 && formData.visa_type === 'student_dependent') {
            setCurrentStep(5);
        } else if (currentStep === 4 && formData.visa_type === 'student') {
            const calc = calculatePOF();
            setCalculation(calc);
            setCurrentStep(6);
        } else if (currentStep === 5 && formData.visa_type === 'student_dependent') {
            const calc = calculatePOF();
            setCalculation(calc);
            setCurrentStep(6);
        } else {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep === 6 && formData.visa_type === 'work') {
            setCurrentStep(3);
        } else if (currentStep === 6 && formData.visa_type === 'student') {
            setCurrentStep(4);
        } else if (currentStep === 6 && formData.visa_type === 'student_dependent') {
            setCurrentStep(5);
        } else if (currentStep === 5 && formData.visa_type === 'student_dependent') {
            setCurrentStep(4);
        } else if (currentStep === 4 && (formData.visa_type === 'student' || formData.visa_type === 'student_dependent')) {
            setCurrentStep(3);
        } else {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleUploadReceipt = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingReceipt(true);
        try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });
            setReceiptUrl(file_url);
        } catch (error) {
            console.error('Upload failed', error);
        } finally {
            setUploadingReceipt(false);
        }
    };

    const handleSubmit = () => {
        onComplete({
            ...formData,
            ...calculation,
            payment_receipt_url: receiptUrl
        });
    };

    const formatCurrency = (amount, currency = 'NGN') => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2
        }).format(amount);
    };

    const totalSteps = formData.visa_type === 'work' ? 6 : (formData.visa_type === 'student_dependent' ? 8 : 7);

    return (
        <Card className="border-2 border-slate-200">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-slate-800">
                        Step {currentStep} of {totalSteps}
                    </CardTitle>
                    <div className="flex gap-1">
                        {Array.from({ length: totalSteps }).map((_, i) => (
                            <div
                                key={i}
                                className={`h-2 w-8 rounded-full transition-all ${
                                    i + 1 <= currentStep ? 'bg-blue-600' : 'bg-slate-200'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                {/* Step 1: Visa Type Selection + Exchange Rate */}
                {currentStep === 1 && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Select Visa Type</h3>
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                            <p className="text-sm text-slate-700">
                                <span className="font-semibold">Current Exchange Rate:</span> ₦{exchangeRate}/£
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, visa_type: 'student', has_dependents: false, has_spouse: false, number_of_children: 0 })}
                                className={`flex flex-col items-center gap-3 p-6 rounded-lg border-2 transition-all ${
                                    formData.visa_type === 'student'
                                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                                        : 'border-slate-200 hover:border-slate-300'
                                }`}
                            >
                                <GraduationCap className="w-12 h-12" />
                                <span className="font-semibold text-lg">Student Visa</span>
                                <span className="text-xs text-slate-600">Single applicant</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, visa_type: 'student_dependent', has_dependents: true })}
                                className={`flex flex-col items-center gap-3 p-6 rounded-lg border-2 transition-all ${
                                    formData.visa_type === 'student_dependent'
                                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                                        : 'border-slate-200 hover:border-slate-300'
                                }`}
                            >
                                <Users className="w-12 h-12" />
                                <span className="font-semibold text-lg">Student + Dependent</span>
                                <span className="text-xs text-slate-600">With spouse/children</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, visa_type: 'work', has_dependents: false, has_spouse: false, number_of_children: 0 })}
                                className={`flex flex-col items-center gap-3 p-6 rounded-lg border-2 transition-all ${
                                    formData.visa_type === 'work'
                                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                                        : 'border-slate-200 hover:border-slate-300'
                                }`}
                            >
                                <Briefcase className="w-12 h-12" />
                                <span className="font-semibold text-lg">Work Visa</span>
                                <span className="text-xs text-slate-600">Employment based</span>
                            </button>
                        </div>

                        <Button
                            onClick={handleNext}
                            disabled={!formData.visa_type}
                            className="w-full bg-blue-600 hover:bg-blue-700 py-6"
                        >
                            Continue
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                    </div>
                )}

                {/* Step 2: Personal Information */}
                {currentStep === 2 && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Personal Information</h3>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="client_name">Full Name *</Label>
                                <Input
                                    id="client_name"
                                    value={formData.client_name}
                                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                    placeholder="John Doe"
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
                                />
                                {formData.client_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.client_email) && (
                                    <p className="text-xs text-red-600">Please enter a valid email address</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="client_phone">Phone Number *</Label>
                                <Input
                                    id="client_phone"
                                    value={formData.client_phone}
                                    onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                                    placeholder="08135142834"
                                    maxLength="11"
                                />
                                {formData.client_phone && !/^0\d{10}$/.test(formData.client_phone) && (
                                    <p className="text-xs text-red-600">Phone must be 11 digits starting with 0</p>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button onClick={handleBack} variant="outline" className="flex-1">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                            <Button
                                onClick={handleNext}
                                disabled={
                                    !formData.client_name || 
                                    !formData.client_email || 
                                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.client_email) ||
                                    !formData.client_phone ||
                                    !/^0\d{10}$/.test(formData.client_phone)
                                }
                                className="flex-1 bg-blue-600 hover:bg-blue-700"
                            >
                                Continue
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 3: Study Location (Student/Student+Dependent) or Custom Amount (Work) */}
                {currentStep === 3 && (formData.visa_type === 'student' || formData.visa_type === 'student_dependent') && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-slate-800">Study Details</h3>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Study Location *</Label>
                                <div className="grid grid-cols-1 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, study_location: 'london' })}
                                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                                            formData.study_location === 'london'
                                                ? 'border-blue-600 bg-blue-50'
                                                : 'border-slate-200 hover:border-slate-300'
                                        }`}
                                    >
                                        <p className="font-semibold">London (Inner London Borough)</p>
                                        <p className="text-sm text-slate-600">£1,529/month maintenance</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, study_location: 'outside_london' })}
                                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                                            formData.study_location === 'outside_london'
                                                ? 'border-blue-600 bg-blue-50'
                                                : 'border-slate-200 hover:border-slate-300'
                                        }`}
                                    >
                                        <p className="font-semibold">Outside London</p>
                                        <p className="text-sm text-slate-600">£1,171/month maintenance</p>
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="course_duration">Course Duration (Months) *</Label>
                                <Input
                                    id="course_duration"
                                    type="number"
                                    min="1"
                                    max="36"
                                    value={formData.course_duration_months}
                                    onChange={(e) => setFormData({ ...formData, course_duration_months: e.target.value })}
                                    placeholder="e.g., 12"
                                />
                                <p className="text-xs text-slate-600">Max 9 months counted for maintenance</p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button onClick={handleBack} variant="outline" className="flex-1">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                            <Button
                                onClick={handleNext}
                                disabled={!formData.study_location || !formData.course_duration_months}
                                className="flex-1 bg-blue-600 hover:bg-blue-700"
                            >
                                Continue
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}

                {currentStep === 3 && formData.visa_type === 'work' && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-slate-800">Amount Needed</h3>
                        <div className="space-y-2">
                            <Label htmlFor="work_amount">Amount Required (Naira) *</Label>
                            <Input
                                id="work_amount"
                                type="number"
                                step="0.01"
                                value={formData.custom_amount}
                                onChange={(e) => setFormData({ ...formData, custom_amount: e.target.value })}
                                placeholder="Enter amount in Naira..."
                                className="text-lg font-semibold"
                            />
                            {formData.custom_amount && (
                                <p className="text-sm text-blue-600 font-medium">
                                    Amount: {formatCurrency(parseFloat(formData.custom_amount))}
                                </p>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <Button onClick={handleBack} variant="outline" className="flex-1">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                            <Button
                                onClick={handleNext}
                                disabled={!formData.custom_amount}
                                className="flex-1 bg-blue-600 hover:bg-blue-700"
                            >
                                Continue
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 4: Dependent Information (Student+Dependent Only) */}
                {currentStep === 4 && formData.visa_type === 'student_dependent' && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-slate-800">Dependent Information</h3>
                        <div className="space-y-4">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-sm text-slate-700 mb-2">
                                    <strong>Note:</strong> Dependent maintenance is £{formData.study_location === 'london' ? '845' : '680'}/month for each dependent (spouse or child)
                                </p>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="has_spouse"
                                        checked={formData.has_spouse}
                                        onChange={(e) => setFormData({ ...formData, has_spouse: e.target.checked })}
                                        className="w-5 h-5 text-blue-600 rounded"
                                    />
                                    <Label htmlFor="has_spouse" className="cursor-pointer text-base">
                                        Include spouse as dependent
                                    </Label>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="number_of_children">Number of Children</Label>
                                    <Input
                                        id="number_of_children"
                                        type="number"
                                        min="0"
                                        max="10"
                                        value={formData.number_of_children}
                                        onChange={(e) => setFormData({ ...formData, number_of_children: parseInt(e.target.value) || 0 })}
                                        placeholder="0"
                                    />
                                </div>

                                {(formData.has_spouse || formData.number_of_children > 0) && (
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                                        <p className="text-sm font-semibold text-slate-800 mb-2">Dependents Summary:</p>
                                        <div className="space-y-1 text-sm text-slate-700">
                                            {formData.has_spouse && <p>• Spouse: 1</p>}
                                            {formData.number_of_children > 0 && <p>• Children: {formData.number_of_children}</p>}
                                            <p className="font-semibold mt-2">
                                                Total Dependents: {(formData.has_spouse ? 1 : 0) + (formData.number_of_children || 0)}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button onClick={handleBack} variant="outline" className="flex-1">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                            <Button
                                onClick={handleNext}
                                disabled={!formData.has_spouse && formData.number_of_children === 0}
                                className="flex-1 bg-blue-600 hover:bg-blue-700"
                            >
                                Continue
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 5: Financial Details (Student Only) OR Step 4 for non-dependent */}
                {((currentStep === 5 && formData.visa_type === 'student_dependent') || (currentStep === 4 && formData.visa_type === 'student')) && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-slate-800">Financial Details</h3>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="tuition">Total Tuition Fee (GBP) *</Label>
                                <Input
                                    id="tuition"
                                    type="number"
                                    step="0.01"
                                    value={formData.tuition_fee_gbp}
                                    onChange={(e) => setFormData({ ...formData, tuition_fee_gbp: e.target.value })}
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="deposit">Deposit Paid (GBP) *</Label>
                                <Input
                                    id="deposit"
                                    type="number"
                                    step="0.01"
                                    value={formData.deposit_paid_gbp}
                                    onChange={(e) => setFormData({ ...formData, deposit_paid_gbp: e.target.value })}
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="maintenance">
                                    Maintenance Fee (GBP) *
                                    <span className="text-xs font-normal text-green-600 ml-2">(Auto-calculated)</span>
                                </Label>
                                <Input
                                    id="maintenance"
                                    type="number"
                                    step="0.01"
                                    value={formData.maintenance_fee_gbp}
                                    onChange={(e) => setFormData({ ...formData, maintenance_fee_gbp: e.target.value })}
                                    placeholder="0.00"
                                    disabled
                                />
                                {formData.study_location && (
                                    <p className="text-xs text-slate-600">
                                        {formData.study_location === 'london' ? '£1,529/month' : '£1,171/month'} × {Math.min(parseFloat(formData.course_duration_months) || 0, 9)} months
                                    </p>
                                )}
                            </div>
                            {formData.visa_type === 'student_dependent' && formData.dependent_maintenance_fee_gbp > 0 && (
                                <div className="space-y-2">
                                    <Label htmlFor="dependent_maintenance">
                                        Dependent Maintenance Fee (GBP) *
                                        <span className="text-xs font-normal text-green-600 ml-2">(Auto-calculated)</span>
                                    </Label>
                                    <Input
                                        id="dependent_maintenance"
                                        type="number"
                                        step="0.01"
                                        value={formData.dependent_maintenance_fee_gbp}
                                        placeholder="0.00"
                                        disabled
                                    />
                                    <p className="text-xs text-slate-600">
                                        £{formData.study_location === 'london' ? '845' : '680'}/month × {Math.min(parseFloat(formData.course_duration_months) || 0, 9)} months × {(formData.has_spouse ? 1 : 0) + (formData.number_of_children || 0)} dependents
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <Button onClick={handleBack} variant="outline" className="flex-1">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                            <Button
                                onClick={handleNext}
                                disabled={!formData.tuition_fee_gbp || !formData.deposit_paid_gbp || !formData.maintenance_fee_gbp}
                                className="flex-1 bg-blue-600 hover:bg-blue-700"
                            >
                                Continue
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 6: POF Calculation */}
                {currentStep === 6 && calculation && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-slate-800">POF Calculation Summary</h3>
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 space-y-3">
                            {(formData.visa_type === 'student' || formData.visa_type === 'student_dependent') && (
                                <>
                                    <div className="flex justify-between py-2">
                                        <span className="text-slate-600">Outstanding Balance</span>
                                        <span className="font-semibold">£{calculation.outstanding_balance_gbp.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between py-2">
                                        <span className="text-slate-600">Total Required (GBP)</span>
                                        <span className="font-semibold">£{calculation.total_required_gbp.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between py-2 border-t">
                                        <span className="text-slate-600">Exchange Rate</span>
                                        <span className="font-medium text-blue-600">₦{calculation.exchange_rate.toFixed(2)}/£</span>
                                    </div>
                                    <div className="flex justify-between py-2">
                                        <span className="text-slate-600">Amount in Naira</span>
                                        <span className="font-semibold">{formatCurrency(calculation.total_naira)}</span>
                                    </div>
                                    {formData.visa_type === 'student_dependent' && formData.dependent_maintenance_fee_gbp > 0 && (
                                        <div className="flex justify-between py-2 bg-purple-50 px-3 rounded">
                                            <span className="text-slate-600">Dependent Maintenance</span>
                                            <span className="font-semibold text-purple-700">
                                                £{formData.dependent_maintenance_fee_gbp.toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                </>
                            )}
                            {formData.visa_type === 'work' && (
                                <div className="flex justify-between py-2">
                                    <span className="text-slate-600">Base Amount</span>
                                    <span className="font-semibold">{formatCurrency(calculation.total_naira)}</span>
                                </div>
                            )}
                            <div className="flex justify-between py-2">
                                <span className="text-slate-600">Buffer (Fluctuation)</span>
                                <span className="font-medium text-amber-600">+{formatCurrency(2000000)}</span>
                            </div>
                            <div className="flex justify-between py-3 border-t-2 border-blue-200 bg-white rounded-lg px-4">
                                <span className="font-bold text-slate-800">Final POF Amount</span>
                                <span className="text-xl font-bold text-blue-600">
                                    {formatCurrency(useCustomAmount && studentCustomAmount ? parseFloat(studentCustomAmount) + 2000000 : calculation.final_pof_naira)}
                                </span>
                            </div>
                        </div>

                        {formData.visa_type === 'student' && (
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-3">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="custom-amount-toggle"
                                        checked={useCustomAmount}
                                        onChange={(e) => setUseCustomAmount(e.target.checked)}
                                        className="w-4 h-4 text-blue-600 rounded"
                                    />
                                    <Label htmlFor="custom-amount-toggle" className="cursor-pointer font-medium text-slate-700">
                                        Use custom POF amount
                                    </Label>
                                </div>
                                {useCustomAmount && (
                                    <div className="space-y-2">
                                        <Label htmlFor="student-custom-amount">Custom POF Amount (Naira)</Label>
                                        <Input
                                            id="student-custom-amount"
                                            type="number"
                                            step="0.01"
                                            value={studentCustomAmount}
                                            onChange={(e) => {
                                                setStudentCustomAmount(e.target.value);
                                                const amount = parseFloat(e.target.value) || 0;
                                                setCalculation({
                                                    ...calculation,
                                                    total_naira: amount,
                                                    final_pof_naira: amount + 2000000
                                                });
                                            }}
                                            placeholder="Enter custom amount..."
                                            className="text-lg font-semibold"
                                        />
                                        {studentCustomAmount && (
                                            <p className="text-sm text-blue-600 font-medium">
                                                Final POF: {formatCurrency(parseFloat(studentCustomAmount) + 2000000)}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex gap-3">
                            <Button onClick={handleBack} variant="outline" className="flex-1">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                            <Button onClick={handleNext} className="flex-1 bg-blue-600 hover:bg-blue-700">
                                Continue
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 7: Financial Breakdown */}
                {currentStep === 7 && calculation && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-slate-800">Detailed Breakdown</h3>
                        <div className="space-y-4">
                            <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                                <h4 className="font-semibold text-slate-700">Applicant Details</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Name:</span>
                                        <span className="font-medium">{formData.client_name}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Email:</span>
                                        <span className="font-medium">{formData.client_email}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Phone:</span>
                                        <span className="font-medium">{formData.client_phone}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Visa Type:</span>
                                        <span className="font-medium capitalize">{formData.visa_type}</span>
                                    </div>
                                </div>
                            </div>

                            {(formData.visa_type === 'student' || formData.visa_type === 'student_dependent') && (
                                <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                                    <h4 className="font-semibold text-slate-700">Study Information</h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-600">Location:</span>
                                            <span className="font-medium capitalize">{formData.study_location === 'london' ? 'London' : 'Outside London'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600">Course Duration:</span>
                                            <span className="font-medium">{formData.course_duration_months} months</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600">Tuition Fee:</span>
                                            <span className="font-medium">£{parseFloat(formData.tuition_fee_gbp).toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600">Deposit Paid:</span>
                                            <span className="font-medium text-green-600">-£{parseFloat(formData.deposit_paid_gbp).toFixed(2)}</span>
                                        </div>
                                        {formData.visa_type === 'student_dependent' && (
                                            <>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600">Dependents:</span>
                                                    <span className="font-medium">
                                                        {formData.has_spouse && 'Spouse'} 
                                                        {formData.has_spouse && formData.number_of_children > 0 && ', '}
                                                        {formData.number_of_children > 0 && `${formData.number_of_children} Child${formData.number_of_children > 1 ? 'ren' : ''}`}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600">Dependent Maintenance:</span>
                                                    <span className="font-medium">£{formData.dependent_maintenance_fee_gbp?.toFixed(2)}</span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-700 font-semibold">Service Fee (2%)</span>
                                    <span className="text-xl font-bold text-blue-600">
                                        {formatCurrency(calculation.final_pof_naira * 0.02)}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-600 mt-2">
                                    Transfer this amount to proceed with your application
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button onClick={handleBack} variant="outline" className="flex-1">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                            <Button onClick={handleNext} className="flex-1 bg-blue-600 hover:bg-blue-700">
                                Continue to Payment
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 8: Upload Receipt */}
                {currentStep === 8 && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-slate-800">Payment & Receipt Upload</h3>
                        
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-6 space-y-4">
                            <h4 className="font-semibold text-slate-800">Bank Account Details</h4>
                            <div className="bg-white rounded-lg p-4 space-y-2 text-sm">
                                <div className="flex justify-between py-2 border-b">
                                    <span className="text-slate-600 font-medium">Account Number:</span>
                                    <span className="font-mono font-bold">1000305006</span>
                                </div>
                                <div className="flex justify-between py-2 border-b">
                                    <span className="text-slate-600 font-medium">Account Name:</span>
                                    <span className="font-semibold">Ruthis Global Services Ltd</span>
                                </div>
                                <div className="flex justify-between py-2">
                                    <span className="text-slate-600 font-medium">Bank:</span>
                                    <span className="font-semibold">Parallex Bank</span>
                                </div>
                            </div>
                            <div className="bg-blue-100 border border-blue-300 rounded-lg p-4">
                                <p className="text-xs text-slate-600 mb-1">Amount to Transfer:</p>
                                <p className="text-2xl font-bold text-blue-700">
                                    {formatCurrency(calculation.final_pof_naira * 0.02)}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="receipt">Upload Payment Receipt *</Label>
                            <Input
                                id="receipt"
                                type="file"
                                accept="image/*,.pdf"
                                onChange={handleUploadReceipt}
                                disabled={uploadingReceipt}
                            />
                            {uploadingReceipt && (
                                <div className="flex items-center gap-2 text-blue-600">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="text-sm">Uploading...</span>
                                </div>
                            )}
                            {receiptUrl && (
                                <div className="flex items-center gap-2 text-green-600">
                                    <CheckCircle2 className="w-5 h-5" />
                                    <span className="text-sm font-medium">Receipt uploaded successfully</span>
                                </div>
                            )}
                            <p className="text-xs text-slate-600">
                                Accepted formats: JPG, PNG, PDF (Max 10MB)
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <Button onClick={handleBack} variant="outline" className="flex-1">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={!receiptUrl}
                                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                            >
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Submit Application
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}