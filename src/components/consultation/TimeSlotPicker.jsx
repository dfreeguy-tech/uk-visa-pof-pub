import React from 'react';
import { Button } from "@/components/ui/button";
import { Clock } from 'lucide-react';

export default function TimeSlotPicker({ selectedDate, selectedTime, onTimeSelect, bookedSlots = [] }) {
    const timeSlots = [
        '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
        '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
    ];

    const isSlotBooked = (time) => {
        if (!selectedDate) return false;
        return bookedSlots.some(slot => 
            slot.preferred_date === selectedDate && 
            slot.preferred_time === time &&
            slot.status !== 'cancelled'
        );
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-slate-600">
                <Clock className="w-4 h-4" />
                <span>Available time slots</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
                {timeSlots.map((time) => {
                    const isBooked = isSlotBooked(time);
                    const isSelected = selectedTime === time;
                    
                    return (
                        <Button
                            key={time}
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            onClick={() => !isBooked && onTimeSelect(time)}
                            disabled={isBooked}
                            className={`${
                                isSelected 
                                    ? 'bg-purple-600 hover:bg-purple-700' 
                                    : isBooked 
                                    ? 'opacity-40 cursor-not-allowed' 
                                    : ''
                            }`}
                        >
                            {time}
                        </Button>
                    );
                })}
            </div>
            <p className="text-xs text-slate-500">
                Gray slots are already booked. Select an available time.
            </p>
        </div>
    );
}