import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle } from 'lucide-react';

export default function WorkDetailsStep({ formData, setFormData }) {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="employer_name" className="flex items-center gap-2">
                    Employer Name *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Name of the company offering you employment</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Input
                    id="employer_name"
                    value={formData.employer_name || ''}
                    onChange={(e) => setFormData({ ...formData, employer_name: e.target.value })}
                    placeholder="e.g., Tech Solutions Ltd"
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="job_title" className="flex items-center gap-2">
                    Job Title/Position *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Your role or position in the company</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Input
                    id="job_title"
                    value={formData.job_title || ''}
                    onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                    placeholder="e.g., Senior Software Engineer"
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="employment_duration">Expected Employment Duration</Label>
                <Input
                    id="employment_duration"
                    value={formData.employment_duration || ''}
                    onChange={(e) => setFormData({ ...formData, employment_duration: e.target.value })}
                    placeholder="e.g., 2 years"
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="qualification">Relevant Qualifications</Label>
                <Textarea
                    id="qualification"
                    value={formData.qualification || ''}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    placeholder="List your relevant qualifications and experience"
                    className="h-24"
                />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-slate-700">
                    <strong>Note:</strong> You'll need to provide an employment offer letter in the document upload section.
                </p>
            </div>
        </div>
    );
}