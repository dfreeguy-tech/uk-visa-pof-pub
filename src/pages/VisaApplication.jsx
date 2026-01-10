import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, CheckCircle2, Globe } from "lucide-react";
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

export default function VisaApplication() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        client_name: '',
        client_email: '',
        client_phone: '',
        country: '',
        visa_purpose: 'study',
        qualification: '',
        proposed_course: '',
        budget_naira: ''
    });

    const createApplicationMutation = useMutation({
        mutationFn: (data) => base44.entities.VisaApplication.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['visa-applications']);
            toast.success('Application submitted successfully!');
            navigate(createPageUrl('Home'));
        },
        onError: () => {
            toast.error('Failed to submit application');
        }
    });

    const handleNext = () => {
        if (currentStep === 2 && formData.country === 'others') {
            // Redirect to consultation for "others" country
            navigate(createPageUrl('Consultation'));
        } else {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        setCurrentStep(currentStep - 1);
    };

    const handleSubmit = () => {
        createApplicationMutation.mutate(formData);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0
        }).format(amount);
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

                <Card className="border-2 border-slate-200">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-slate-800">
                                Visa Application - Step {currentStep} of 4
                            </CardTitle>
                            <div className="flex gap-1">
                                {Array.from({ length: 4 }).map((_, i) => (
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
                        {/* Step 1: Personal Information */}
                        {currentStep === 1 && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                        <Globe className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-slate-800">Personal Information</h3>
                                </div>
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
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="client_phone">Phone Number *</Label>
                                        <Input
                                            id="client_phone"
                                            value={formData.client_phone}
                                            onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                                            placeholder="+234 XXX XXX XXXX"
                                        />
                                    </div>
                                </div>

                                <Button
                                    onClick={handleNext}
                                    disabled={!formData.client_name || !formData.client_email || !formData.client_phone}
                                    className="w-full bg-blue-600 hover:bg-blue-700 py-6"
                                >
                                    Continue
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                            </div>
                        )}

                        {/* Step 2: Country Selection */}
                        {currentStep === 2 && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-slate-800 mb-4">Select Destination Country</h3>
                                <div className="grid grid-cols-1 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, country: 'united_kingdom' })}
                                        className={`p-6 rounded-lg border-2 text-left transition-all ${
                                            formData.country === 'united_kingdom'
                                                ? 'border-blue-600 bg-blue-50'
                                                : 'border-slate-200 hover:border-slate-300'
                                        }`}
                                    >
                                        <p className="font-semibold text-lg">United Kingdom</p>
                                        <p className="text-sm text-slate-600 mt-1">Apply for UK visa services</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, country: 'others' })}
                                        className={`p-6 rounded-lg border-2 text-left transition-all ${
                                            formData.country === 'others'
                                                ? 'border-blue-600 bg-blue-50'
                                                : 'border-slate-200 hover:border-slate-300'
                                        }`}
                                    >
                                        <p className="font-semibold text-lg">Other Countries</p>
                                        <p className="text-sm text-slate-600 mt-1">Book consultation for other destinations</p>
                                    </button>
                                </div>

                                <div className="flex gap-3">
                                    <Button onClick={handleBack} variant="outline" className="flex-1">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button
                                        onClick={handleNext}
                                        disabled={!formData.country}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                                    >
                                        {formData.country === 'others' ? 'Book Consultation' : 'Continue'}
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Visa Purpose (UK only) */}
                        {currentStep === 3 && formData.country === 'united_kingdom' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-slate-800 mb-4">Purpose of Visa</h3>
                                <div className="grid grid-cols-1 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, visa_purpose: 'study' })}
                                        className="p-6 rounded-lg border-2 border-blue-600 bg-blue-50 text-left"
                                    >
                                        <p className="font-semibold text-lg">Study</p>
                                        <p className="text-sm text-slate-600 mt-1">Apply for student visa</p>
                                    </button>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <p className="text-sm text-slate-700">
                                        Currently, we only process study visa applications for the UK. 
                                        Other visa types will be available soon.
                                    </p>
                                </div>

                                <div className="flex gap-3">
                                    <Button onClick={handleBack} variant="outline" className="flex-1">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button
                                        onClick={handleNext}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                                    >
                                        Continue
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Step 4: Study Details (UK Study only) */}
                        {currentStep === 4 && formData.country === 'united_kingdom' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-slate-800">Study Details</h3>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="qualification">Current Qualification *</Label>
                                        <Input
                                            id="qualification"
                                            value={formData.qualification}
                                            onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                                            placeholder="e.g., Bachelor's Degree in Computer Science"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="proposed_course">Proposed Course of Study *</Label>
                                        <Textarea
                                            id="proposed_course"
                                            value={formData.proposed_course}
                                            onChange={(e) => setFormData({ ...formData, proposed_course: e.target.value })}
                                            placeholder="e.g., Master's in Data Science at University of London"
                                            className="h-24"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="budget_naira">Budget (Naira) *</Label>
                                        <Input
                                            id="budget_naira"
                                            type="number"
                                            step="1000"
                                            value={formData.budget_naira}
                                            onChange={(e) => setFormData({ ...formData, budget_naira: e.target.value })}
                                            placeholder="Enter your budget in Naira"
                                            className="text-lg font-semibold"
                                        />
                                        {formData.budget_naira && (
                                            <p className="text-sm text-blue-600 font-medium">
                                                Budget: {formatCurrency(parseFloat(formData.budget_naira))}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <p className="text-sm text-slate-700">
                                        <strong>Note:</strong> Our team will review your application and provide 
                                        recommendations on suitable universities and courses based on your budget 
                                        and qualifications.
                                    </p>
                                </div>

                                <div className="flex gap-3">
                                    <Button onClick={handleBack} variant="outline" className="flex-1">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button
                                        onClick={handleSubmit}
                                        disabled={!formData.qualification || !formData.proposed_course || !formData.budget_naira || createApplicationMutation.isPending}
                                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                                    >
                                        <CheckCircle2 className="w-4 h-4 mr-2" />
                                        {createApplicationMutation.isPending ? 'Submitting...' : 'Submit Application'}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}