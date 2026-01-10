import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, CheckCircle2, Globe, Briefcase, Plane, Users } from "lucide-react";
import { createPageUrl } from '../utils';
import { toast } from 'sonner';
import DocumentUploader from '../components/visa/DocumentUploader';
import StudyDetailsStep from '../components/visa/StudyDetailsStep';
import WorkDetailsStep from '../components/visa/WorkDetailsStep';
import TouristDetailsStep from '../components/visa/TouristDetailsStep';
import FamilyDetailsStep from '../components/visa/FamilyDetailsStep';

const countryOptions = [
    { value: 'united_kingdom', label: 'United Kingdom', flag: '🇬🇧' },
    { value: 'united_states', label: 'United States', flag: '🇺🇸' },
    { value: 'canada', label: 'Canada', flag: '🇨🇦' },
    { value: 'australia', label: 'Australia', flag: '🇦🇺' },
    { value: 'schengen', label: 'Schengen Area (Europe)', flag: '🇪🇺' },
    { value: 'others', label: 'Other Countries', flag: '🌍' }
];

const visaTypeOptions = [
    { value: 'study', label: 'Study Visa', icon: Globe, color: 'blue' },
    { value: 'work', label: 'Work Visa', icon: Briefcase, color: 'green' },
    { value: 'tourist', label: 'Tourist Visa', icon: Plane, color: 'purple' },
    { value: 'family', label: 'Family Visa', icon: Users, color: 'pink' }
];

const stepNames = {
    1: 'Personal Info',
    2: 'Process Overview',
    3: 'Destination',
    4: 'Visa Type',
    5: 'Specific Details',
    6: 'Documents'
};

export default function VisaApplication() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        client_name: '',
        client_email: '',
        client_phone: '',
        country: '',
        visa_purpose: '',
        qualification: '',
        proposed_course: '',
        budget_naira: '',
        employer_name: '',
        job_title: '',
        employment_duration: '',
        travel_dates: '',
        purpose_of_visit: '',
        relationship_to_sponsor: '',
        sponsor_name: '',
        sponsor_details: '',
        passport_url: '',
        bank_statement_url: '',
        employment_letter_url: '',
        academic_documents_url: '',
        additional_documents_url: ''
    });

    const createApplicationMutation = useMutation({
        mutationFn: (data) => base44.entities.VisaApplication.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['visa-applications']);
            toast.success('Application submitted successfully! Our team will contact you shortly.');
            navigate(createPageUrl('Home'));
        },
        onError: () => {
            toast.error('Failed to submit application');
        }
    });

    const getTotalSteps = () => {
        if (formData.country === 'others') return 3;
        return 6;
    };

    const handleNext = () => {
        if (currentStep === 3 && formData.country === 'others') {
            navigate(createPageUrl('Consultation'));
            return;
        }
        setCurrentStep(currentStep + 1);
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

    const canProceedFromStep = (step) => {
        switch (step) {
            case 1:
                return formData.client_name && formData.client_email && formData.client_phone;
            case 2:
                return true;
            case 3:
                return formData.country;
            case 4:
                return formData.visa_purpose;
            case 5:
                if (formData.visa_purpose === 'study') {
                    return formData.qualification && formData.proposed_course && formData.budget_naira;
                } else if (formData.visa_purpose === 'work') {
                    return formData.employer_name && formData.job_title;
                } else if (formData.visa_purpose === 'tourist') {
                    return formData.travel_dates && formData.purpose_of_visit;
                } else if (formData.visa_purpose === 'family') {
                    return formData.relationship_to_sponsor && formData.sponsor_name && formData.sponsor_details;
                }
                return true;
            case 6:
                return formData.passport_url && formData.bank_statement_url;
            default:
                return true;
        }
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
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-slate-800">
                                    Visa Application - Step {currentStep} of {getTotalSteps()}
                                </CardTitle>
                            </div>
                            <div className="flex justify-between items-center">
                                {Array.from({ length: getTotalSteps() }).map((_, i) => (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                        <div
                                            className={`h-2 w-full rounded-full transition-all ${
                                                i + 1 <= currentStep ? 'bg-blue-600' : 'bg-slate-200'
                                            }`}
                                        />
                                        <span className={`text-xs ${i + 1 <= currentStep ? 'text-blue-600 font-medium' : 'text-slate-400'}`}>
                                            {stepNames[i + 1]}
                                        </span>
                                    </div>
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
                                    disabled={!canProceedFromStep(1)}
                                    className="w-full bg-blue-600 hover:bg-blue-700 py-6"
                                >
                                    Continue
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                            </div>
                        )}

                        {/* Step 2: Process Overview */}
                        {currentStep === 2 && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-slate-800 mb-4">How Our Visa Application Process Works</h3>
                                <div className="space-y-4">
                                    <div className="flex gap-4 p-4 bg-blue-50 rounded-lg">
                                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">1</div>
                                        <div>
                                            <h4 className="font-semibold text-slate-800">Initial Assessment</h4>
                                            <p className="text-sm text-slate-600">We gather your information and understand your visa requirements</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 p-4 bg-green-50 rounded-lg">
                                        <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">2</div>
                                        <div>
                                            <h4 className="font-semibold text-slate-800">Expert Consultation</h4>
                                            <p className="text-sm text-slate-600">Our specialists review your case and provide personalized guidance</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 p-4 bg-purple-50 rounded-lg">
                                        <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">3</div>
                                        <div>
                                            <h4 className="font-semibold text-slate-800">Document Preparation</h4>
                                            <p className="text-sm text-slate-600">We help you prepare all required documents accurately</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 p-4 bg-amber-50 rounded-lg">
                                        <div className="w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">4</div>
                                        <div>
                                            <h4 className="font-semibold text-slate-800">Application & Follow-up</h4>
                                            <p className="text-sm text-slate-600">We submit your application and track progress until completion</p>
                                        </div>
                                    </div>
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

                        {/* Step 3: Country Selection */}
                        {currentStep === 3 && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-slate-800 mb-4">Select Destination Country</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {countryOptions.map((country) => (
                                        <button
                                            key={country.value}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, country: country.value })}
                                            className={`p-4 rounded-lg border-2 text-left transition-all ${
                                                formData.country === country.value
                                                    ? 'border-blue-600 bg-blue-50'
                                                    : 'border-slate-200 hover:border-slate-300'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-3xl">{country.flag}</span>
                                                <p className="font-semibold">{country.label}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                {formData.country === 'others' && (
                                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                                        <p className="text-sm text-slate-700">
                                            For other countries, we'll book a consultation to discuss your specific needs.
                                        </p>
                                    </div>
                                )}

                                <div className="flex gap-3">
                                    <Button onClick={handleBack} variant="outline" className="flex-1">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button
                                        onClick={handleNext}
                                        disabled={!canProceedFromStep(3)}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                                    >
                                        {formData.country === 'others' ? 'Book Consultation' : 'Continue'}
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Step 4: Visa Type */}
                        {currentStep === 4 && formData.country !== 'others' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-slate-800 mb-4">Select Visa Type</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {visaTypeOptions.map((type) => {
                                        const Icon = type.icon;
                                        return (
                                            <button
                                                key={type.value}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, visa_purpose: type.value })}
                                                className={`p-6 rounded-lg border-2 text-left transition-all ${
                                                    formData.visa_purpose === type.value
                                                        ? `border-${type.color}-600 bg-${type.color}-50`
                                                        : 'border-slate-200 hover:border-slate-300'
                                                }`}
                                            >
                                                <Icon className={`w-8 h-8 mb-3 ${formData.visa_purpose === type.value ? `text-${type.color}-600` : 'text-slate-400'}`} />
                                                <p className="font-semibold text-lg">{type.label}</p>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="flex gap-3">
                                    <Button onClick={handleBack} variant="outline" className="flex-1">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button
                                        onClick={handleNext}
                                        disabled={!canProceedFromStep(4)}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                                    >
                                        Continue
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Step 5: Specific Details */}
                        {currentStep === 5 && formData.country !== 'others' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-slate-800 mb-4">
                                    {formData.visa_purpose === 'study' && 'Study Details'}
                                    {formData.visa_purpose === 'work' && 'Work Details'}
                                    {formData.visa_purpose === 'tourist' && 'Travel Details'}
                                    {formData.visa_purpose === 'family' && 'Family Details'}
                                </h3>

                                {formData.visa_purpose === 'study' && (
                                    <StudyDetailsStep 
                                        formData={formData} 
                                        setFormData={setFormData}
                                        formatCurrency={formatCurrency}
                                    />
                                )}
                                {formData.visa_purpose === 'work' && (
                                    <WorkDetailsStep 
                                        formData={formData} 
                                        setFormData={setFormData}
                                    />
                                )}
                                {formData.visa_purpose === 'tourist' && (
                                    <TouristDetailsStep 
                                        formData={formData} 
                                        setFormData={setFormData}
                                    />
                                )}
                                {formData.visa_purpose === 'family' && (
                                    <FamilyDetailsStep 
                                        formData={formData} 
                                        setFormData={setFormData}
                                    />
                                )}

                                <div className="flex gap-3">
                                    <Button onClick={handleBack} variant="outline" className="flex-1">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button
                                        onClick={handleNext}
                                        disabled={!canProceedFromStep(5)}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                                    >
                                        Continue
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Step 6: Document Upload */}
                        {currentStep === 6 && formData.country !== 'others' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-slate-800 mb-4">Upload Required Documents</h3>
                                
                                <DocumentUploader
                                    label="Passport (Bio-data Page)"
                                    description="Clear scan or photo of your passport bio-data page"
                                    value={formData.passport_url}
                                    onChange={(url) => setFormData({ ...formData, passport_url: url })}
                                    required
                                />

                                <DocumentUploader
                                    label="Bank Statement"
                                    description="Recent bank statement (last 6 months)"
                                    value={formData.bank_statement_url}
                                    onChange={(url) => setFormData({ ...formData, bank_statement_url: url })}
                                    required
                                />

                                {formData.visa_purpose === 'work' && (
                                    <DocumentUploader
                                        label="Employment Letter"
                                        description="Official job offer or employment contract"
                                        value={formData.employment_letter_url}
                                        onChange={(url) => setFormData({ ...formData, employment_letter_url: url })}
                                    />
                                )}

                                {formData.visa_purpose === 'study' && (
                                    <DocumentUploader
                                        label="Academic Documents"
                                        description="Certificates, transcripts, and acceptance letter"
                                        value={formData.academic_documents_url}
                                        onChange={(url) => setFormData({ ...formData, academic_documents_url: url })}
                                    />
                                )}

                                <DocumentUploader
                                    label="Additional Documents (Optional)"
                                    description="Any other supporting documents"
                                    value={formData.additional_documents_url}
                                    onChange={(url) => setFormData({ ...formData, additional_documents_url: url })}
                                />

                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <p className="text-sm text-slate-700">
                                        <strong>Note:</strong> All documents should be in PDF, JPG, or PNG format, maximum 10MB per file.
                                    </p>
                                </div>

                                <div className="flex gap-3">
                                    <Button onClick={handleBack} variant="outline" className="flex-1">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button
                                        onClick={handleSubmit}
                                        disabled={!canProceedFromStep(6) || createApplicationMutation.isPending}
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