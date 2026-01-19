import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Banknote, CheckCircle2, Shield, TrendingDown, DollarSign } from "lucide-react";
import { createPageUrl } from '../utils';
import { toast } from 'sonner';
import DocumentUploader from '../components/visa/DocumentUploader';

const ukSchools = [
  'University of Oxford',
  'University of Cambridge',
  'Imperial College London',
  'University College London (UCL)',
  'London School of Economics (LSE)',
  'University of Edinburgh',
  'King\'s College London',
  'University of Manchester',
  'University of Warwick',
  'University of Bristol',
  'Other (Enter Manually)'
];

const canadaSchools = [
  'University of Toronto',
  'University of British Columbia',
  'McGill University',
  'McMaster University',
  'University of Montreal',
  'University of Alberta',
  'University of Waterloo',
  'Western University',
  'Queen\'s University',
  'University of Calgary',
  'Other (Enter Manually)'
];

export default function TuitionPaymentService() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [exchangeRate, setExchangeRate] = useState(0);
    
    const { data: settings } = useQuery({
        queryKey: ['tuition-settings'],
        queryFn: async () => {
            const settings = await base44.entities.Settings.filter({ setting_key: 'tuition_exchange_rate' });
            return settings;
        }
    });

    useEffect(() => {
        if (settings && settings.length > 0) {
            setExchangeRate(parseFloat(settings[0].setting_value) || 0);
        }
    }, [settings]);
    
    const [formData, setFormData] = useState({
        client_name: '',
        client_email: '',
        client_phone: '',
        country: '',
        school_name: '',
        custom_school: '',
        tuition_amount_gbp: '',
        tuition_amount_cad: '',
        passport_url: '',
        offer_letter_url: ''
    });

    const createRequestMutation = useMutation({
        mutationFn: async (data) => {
            const tuitionAmount = data.country === 'united_kingdom' ? data.tuition_amount_gbp : data.tuition_amount_cad;
            const amountInNaira = tuitionAmount * exchangeRate;
            
            const requestData = {
                ...data,
                school_name: data.school_name === 'Other (Enter Manually)' ? data.custom_school : data.school_name,
                exchange_rate: exchangeRate,
                amount_in_naira: amountInNaira
            };
            delete requestData.custom_school;
            return await base44.entities.TuitionPaymentRequest.create(requestData);
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries(['tuition-payments']);
            toast.success('Request submitted successfully!');
            navigate(createPageUrl('TuitionPaymentConfirmation') + '?id=' + data.id);
        },
        onError: () => {
            toast.error('Failed to submit request');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        createRequestMutation.mutate(formData);
    };

    const schoolList = formData.country === 'united_kingdom' ? ukSchools : 
                       formData.country === 'canada' ? canadaSchools : [];

    const canSubmit = formData.client_name && 
                      formData.client_email && 
                      formData.client_phone &&
                      formData.country && 
                      (formData.school_name !== 'Other (Enter Manually)' ? formData.school_name : formData.custom_school) &&
                      ((formData.country === 'united_kingdom' && formData.tuition_amount_gbp) || 
                       (formData.country === 'canada' && formData.tuition_amount_cad)) &&
                      formData.passport_url && 
                      formData.offer_letter_url;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(createPageUrl('Home'))}
                    className="mb-6"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Home
                </Button>

                {/* Hero Section */}
                <div className="mb-8 text-center">
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Banknote className="w-10 h-10 text-emerald-600" />
                    </div>
                    <h1 className="text-4xl font-bold text-slate-800 mb-4">Tuition Fee Payment Service</h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Pay your tuition fees securely for UK and Canadian universities. 
                        No hidden charges, best exchange rates, and full refund support.
                    </p>
                </div>

                {/* Benefits Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <Card className="border-2 border-emerald-200 bg-white">
                        <CardContent className="pt-6 text-center">
                            <Shield className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
                            <h3 className="font-semibold text-slate-800 mb-2">No Fear of Foreign Currencies</h3>
                            <p className="text-sm text-slate-600">We handle all currency conversions seamlessly</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2 border-teal-200 bg-white">
                        <CardContent className="pt-6 text-center">
                            <DollarSign className="w-10 h-10 text-teal-600 mx-auto mb-3" />
                            <h3 className="font-semibold text-slate-800 mb-2">Refund Protection</h3>
                            <p className="text-sm text-slate-600">We receive refunds on your behalf - hassle-free</p>
                        </CardContent>
                    </Card>
                    <Card className="border-2 border-cyan-200 bg-white">
                        <CardContent className="pt-6 text-center">
                            <TrendingDown className="w-10 h-10 text-cyan-600 mx-auto mb-3" />
                            <h3 className="font-semibold text-slate-800 mb-2">Best Rates, No Service Charge</h3>
                            <p className="text-sm text-slate-600">Competitive exchange rates with zero hidden fees</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Form */}
                <Card className="border-2 border-slate-200">
                    <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
                        <CardTitle className="text-slate-800">Submit Payment Request</CardTitle>
                        <p className="text-sm text-slate-600 mt-1">Fill in the details below to get started</p>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Personal Information */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-slate-800 border-b pb-2">Personal Information</h3>
                                <div className="grid md:grid-cols-2 gap-4">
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
                            </div>

                            {/* Study Details */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-slate-800 border-b pb-2">Study Details</h3>
                                <div className="space-y-2">
                                    <Label htmlFor="country">Study Destination *</Label>
                                    <Select
                                        value={formData.country}
                                        onValueChange={(value) => setFormData({ ...formData, country: value, school_name: '', custom_school: '' })}
                                        required
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select country" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="united_kingdom">🇬🇧 United Kingdom</SelectItem>
                                            <SelectItem value="canada">🇨🇦 Canada</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {formData.country && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="school_name">University/Institution *</Label>
                                            <Select
                                                value={formData.school_name}
                                                onValueChange={(value) => setFormData({ ...formData, school_name: value })}
                                                required
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select university" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {schoolList.map((school) => (
                                                        <SelectItem key={school} value={school}>{school}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {formData.school_name === 'Other (Enter Manually)' && (
                                            <div className="space-y-2">
                                                <Label htmlFor="custom_school">Enter University Name *</Label>
                                                <Input
                                                    id="custom_school"
                                                    value={formData.custom_school}
                                                    onChange={(e) => setFormData({ ...formData, custom_school: e.target.value })}
                                                    placeholder="Enter university name"
                                                    required
                                                />
                                            </div>
                                        )}

                                        <div className="space-y-2">
                                            <Label htmlFor="tuition_amount">
                                                Tuition Deposit Amount ({formData.country === 'united_kingdom' ? 'GBP £' : 'CAD $'}) *
                                            </Label>
                                            <Input
                                                id="tuition_amount"
                                                type="number"
                                                step="0.01"
                                                value={formData.country === 'united_kingdom' ? formData.tuition_amount_gbp : formData.tuition_amount_cad}
                                                onChange={(e) => {
                                                    if (formData.country === 'united_kingdom') {
                                                        setFormData({ ...formData, tuition_amount_gbp: e.target.value });
                                                    } else {
                                                        setFormData({ ...formData, tuition_amount_cad: e.target.value });
                                                    }
                                                }}
                                                placeholder={`Enter the amount of deposit you want to pay in ${formData.country === 'united_kingdom' ? 'GBP' : 'CAD'}`}
                                                required
                                            />
                                            {exchangeRate > 0 && (formData.tuition_amount_gbp || formData.tuition_amount_cad) && (
                                                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mt-2">
                                                    <p className="text-sm text-slate-700">
                                                        <strong>Amount in Naira:</strong> ₦{((formData.country === 'united_kingdom' ? formData.tuition_amount_gbp : formData.tuition_amount_cad) * exchangeRate).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </p>
                                                    <p className="text-xs text-slate-600 mt-1">Exchange rate: {exchangeRate}</p>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Document Uploads */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-slate-800 border-b pb-2">Required Documents</h3>
                                <DocumentUploader
                                    label="Passport (Bio-data Page)"
                                    description="Clear scan or photo of your passport bio-data page"
                                    value={formData.passport_url}
                                    onChange={(url) => setFormData({ ...formData, passport_url: url })}
                                    required
                                />
                                <DocumentUploader
                                    label="Offer Letter / CAS"
                                    description="Upload your university offer letter or CAS document"
                                    value={formData.offer_letter_url}
                                    onChange={(url) => setFormData({ ...formData, offer_letter_url: url })}
                                    required
                                />
                            </div>

                            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                                <p className="text-sm text-slate-700">
                                    <strong>Important:</strong> Our team will review your request and provide payment 
                                    instructions within 24 hours. All payments are processed securely with full transparency.
                                </p>
                            </div>

                            <Button
                                type="submit"
                                disabled={!canSubmit || createRequestMutation.isPending}
                                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 py-6 text-lg"
                            >
                                <CheckCircle2 className="w-5 h-5 mr-2" />
                                {createRequestMutation.isPending ? 'Submitting...' : 'Submit Payment Request'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Additional Info */}
                <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
                    <h3 className="font-semibold text-slate-800 mb-4">Why Choose Our Service?</h3>
                    <ul className="space-y-3 text-sm text-slate-600">
                        <li className="flex items-start gap-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span><strong>Secure Transactions:</strong> All payments are processed through verified channels</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span><strong>Refund Management:</strong> We handle all refund processes on your behalf</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span><strong>Best Exchange Rates:</strong> Competitive rates without hidden charges</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span><strong>Expert Support:</strong> Dedicated team to guide you through the process</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}