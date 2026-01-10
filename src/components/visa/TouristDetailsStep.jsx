import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle } from 'lucide-react';

export default function TouristDetailsStep({ formData, setFormData }) {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="travel_dates" className="flex items-center gap-2">
                    Intended Travel Dates *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Your planned arrival and departure dates</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Input
                    id="travel_dates"
                    value={formData.travel_dates || ''}
                    onChange={(e) => setFormData({ ...formData, travel_dates: e.target.value })}
                    placeholder="e.g., June 15 - July 15, 2026"
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="purpose_of_visit" className="flex items-center gap-2">
                    Purpose of Visit *
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">Describe your reason for visiting (tourism, sightseeing, etc.)</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </Label>
                <Textarea
                    id="purpose_of_visit"
                    value={formData.purpose_of_visit || ''}
                    onChange={(e) => setFormData({ ...formData, purpose_of_visit: e.target.value })}
                    placeholder="e.g., Sightseeing and cultural tourism in London and Edinburgh"
                    className="h-24"
                />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="budget_naira">Estimated Budget (Naira)</Label>
                <Input
                    id="budget_naira"
                    type="number"
                    step="1000"
                    value={formData.budget_naira || ''}
                    onChange={(e) => setFormData({ ...formData, budget_naira: e.target.value })}
                    placeholder="Total budget for your trip"
                />
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-sm text-slate-700">
                    <strong>Note:</strong> You'll need to provide proof of accommodation and return flight bookings.
                </p>
            </div>
        </div>
    );
}