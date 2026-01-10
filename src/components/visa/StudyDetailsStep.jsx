import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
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
                    onChange={(e) => setFormData({ ...formData, previous_study_info: e.target.value })}
                    placeholder="List all previous education (secondary school, university, etc.) with institutions, dates, and qualifications"
                    className="h-32"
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

            <div className="space-y-4">
                <Label className="text-base font-semibold">Documents You Have</Label>
                <p className="text-sm text-slate-600">Tick the documents you currently possess</p>
                
                <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="has_valid_passport"
                            checked={formData.has_valid_passport || false}
                            onCheckedChange={(checked) => setFormData({ ...formData, has_valid_passport: checked })}
                        />
                        <label htmlFor="has_valid_passport" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                            Valid Passport
                        </label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="has_academic_certificate"
                            checked={formData.has_academic_certificate || false}
                            onCheckedChange={(checked) => setFormData({ ...formData, has_academic_certificate: checked })}
                        />
                        <label htmlFor="has_academic_certificate" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                            Academic Certificate
                        </label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="has_academic_transcript"
                            checked={formData.has_academic_transcript || false}
                            onCheckedChange={(checked) => setFormData({ ...formData, has_academic_transcript: checked })}
                        />
                        <label htmlFor="has_academic_transcript" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                            Academic Transcript
                        </label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="has_notification_of_result"
                            checked={formData.has_notification_of_result || false}
                            onCheckedChange={(checked) => setFormData({ ...formData, has_notification_of_result: checked })}
                        />
                        <label htmlFor="has_notification_of_result" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                            Notification of Result
                        </label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="has_language_proficiency"
                            checked={formData.has_language_proficiency || false}
                            onCheckedChange={(checked) => setFormData({ ...formData, has_language_proficiency: checked })}
                        />
                        <label htmlFor="has_language_proficiency" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                            Language Proficiency Certificate/Letters (IELTS, TOEFL, etc.)
                        </label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="has_reference_letters"
                            checked={formData.has_reference_letters || false}
                            onCheckedChange={(checked) => setFormData({ ...formData, has_reference_letters: checked })}
                        />
                        <label htmlFor="has_reference_letters" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                            Reference Letters
                        </label>
                    </div>
                </div>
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