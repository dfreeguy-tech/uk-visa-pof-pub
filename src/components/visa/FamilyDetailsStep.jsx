import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle } from 'lucide-react';

export default function FamilyDetailsStep({ formData, setFormData }) {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="relationship_to_sponsor" className="flex items-center gap-2">
                    Relationship to Sponsor *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Your relationship to the person sponsoring your visit</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Select
                    value={formData.relationship_to_sponsor || ''}
                    onValueChange={(value) => setFormData({ ...formData, relationship_to_sponsor: value })}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Select relationship" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="spouse">Spouse</SelectItem>
                        <SelectItem value="parent">Parent</SelectItem>
                        <SelectItem value="child">Child</SelectItem>
                        <SelectItem value="sibling">Sibling</SelectItem>
                        <SelectItem value="other">Other Family Member</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="sponsor_name" className="flex items-center gap-2">
                    Sponsor's Full Name *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Full legal name of your sponsor</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Input
                    id="sponsor_name"
                    value={formData.sponsor_name || ''}
                    onChange={(e) => setFormData({ ...formData, sponsor_name: e.target.value })}
                    placeholder="Enter sponsor's full name"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="sponsor_visa_type" className="flex items-center gap-2">
                    Sponsor's Visa Type *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Type of visa the sponsor currently holds (e.g., Work Visa, Student Visa, Permanent Resident, Citizen)</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Input
                    id="sponsor_visa_type"
                    value={formData.sponsor_visa_type || ''}
                    onChange={(e) => setFormData({ ...formData, sponsor_visa_type: e.target.value })}
                    placeholder="e.g., Work Visa, Student Visa, PR, Citizen"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="sponsor_visa_validity" className="flex items-center gap-2">
                    Sponsor's Visa Validity *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Validity period or expiry date of sponsor's visa/status</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Input
                    id="sponsor_visa_validity"
                    value={formData.sponsor_visa_validity || ''}
                    onChange={(e) => setFormData({ ...formData, sponsor_visa_validity: e.target.value })}
                    placeholder="e.g., Valid until Dec 2027"
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="sponsor_details" className="flex items-center gap-2">
                    Additional Sponsor Details
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Include sponsor's address, occupation, and immigration status</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Textarea
                    id="sponsor_details"
                    value={formData.sponsor_details || ''}
                    onChange={(e) => setFormData({ ...formData, sponsor_details: e.target.value })}
                    placeholder="Include sponsor's address, occupation, and immigration status in the destination country"
                    className="h-32"
                />
            </div>

            <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
                <p className="text-sm text-slate-700">
                    <strong>Note:</strong> You'll need to provide proof of relationship and sponsor's immigration documents.
                </p>
            </div>
        </div>
    );
}