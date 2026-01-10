import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Clock, Loader2 } from 'lucide-react';

export default function TimeSlotPicker({ selectedDate, selectedTime, onTimeSelect }) {
    const { data: availableSlots, isLoading } = useQuery({
        queryKey: ['available-slots', selectedDate],
        queryFn: async () => {
            const slots = await base44.entities.AvailableTimeSlot.filter({ date: selectedDate });
            return slots.filter(slot => (slot.booked_count || 0) < slot.capacity);
        },
        enabled: !!selectedDate
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!availableSlots || availableSlots.length === 0) {
        return (
            <div className="space-y-2">
                <Label className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Available Time Slots *
                </Label>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p className="text-sm text-slate-700">
                        No available time slots for this date. Please select another date or contact us.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <Label className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Available Time Slots *
            </Label>
            <div className="grid grid-cols-3 gap-2">
                {availableSlots.map((slot) => {
                    const isSelected = selectedTime === slot.time;
                    const slotsLeft = slot.capacity - (slot.booked_count || 0);
                    
                    return (
                        <Button
                            key={slot.id}
                            type="button"
                            variant={isSelected ? 'default' : 'outline'}
                            onClick={() => onTimeSelect(slot.time)}
                            className={`${isSelected ? 'bg-purple-600 hover:bg-purple-700' : ''} relative`}
                        >
                            <span>{slot.time}</span>
                            {slotsLeft <= 2 && slotsLeft > 0 && (
                                <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                    {slotsLeft}
                                </span>
                            )}
                        </Button>
                    );
                })}
            </div>
            <p className="text-xs text-slate-600">
                Numbers show remaining slots available
            </p>
        </div>
    );
}