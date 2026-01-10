import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle } from 'lucide-react';

export default function StudyDetailsStep({ formData, setFormData, formatCurrency }) {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="previous_study_info" className="flex items-center gap-2">
                    Previous Study Information *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Info className="w-4 h-4 text-slate-400" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Provide full details about your previous education, institutions attended, qualifications obtained</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Textarea
                    id="previous_study_info"
                    value={formData.previous_study_info || ''}
                    onChange={(e) => onChange({ previous_study_info: e.target.value })}
                    placeholder="List all previous education (secondary school, university, etc.) with institutions, dates, and qualifications"
                    className="h-32"
                    required
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="qualification" className="flex items-center gap-2">
                    Current/Highest Qualification *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Enter your highest completed educational qualification</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Input
                    id="qualification"
                    value={formData.qualification || ''}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    placeholder="e.g., Bachelor's Degree in Computer Science"
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="proposed_course" className="flex items-center gap-2">
                    Proposed Course of Study *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Specify the course and university you plan to attend</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Textarea
                    id="proposed_course"
                    value={formData.proposed_course || ''}
                    onChange={(e) => setFormData({ ...formData, proposed_course: e.target.value })}
                    placeholder="e.g., Master's in Data Science at University of London"
                    className="h-24"
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="budget_naira" className="flex items-center gap-2">
                    Budget (Naira) *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Your total available budget for tuition and living expenses</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Input
                    id="budget_naira"
                    type="number"
                    step="1000"
                    value={formData.budget_naira || ''}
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

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-slate-700">
                    <strong>Note:</strong> Our team will review your application and provide 
                    recommendations on suitable universities and courses based on your budget 
                    and qualifications.
                </p>
            </div>
        </div>
    );
}