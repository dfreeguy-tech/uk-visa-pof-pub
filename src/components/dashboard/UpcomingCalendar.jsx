import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format, parseISO, isAfter, isBefore, addDays } from 'date-fns';

export default function UpcomingCalendar({ consultations }) {
    const today = new Date();
    const nextMonth = addDays(today, 30);

    const upcomingConsultations = consultations
        .filter(c => {
            if (c.status !== 'confirmed') return false;
            try {
                const date = parseISO(c.preferred_date);
                return isAfter(date, today) && isBefore(date, nextMonth);
            } catch {
                return false;
            }
        })
        .sort((a, b) => new Date(a.preferred_date) - new Date(b.preferred_date))
        .slice(0, 5);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-purple-600" />
                    Upcoming Appointments
                </CardTitle>
            </CardHeader>
            <CardContent>
                {upcomingConsultations.length > 0 ? (
                    <div className="space-y-3">
                        {upcomingConsultations.map(consultation => {
                            const date = parseISO(consultation.preferred_date);
                            const daysUntil = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
                            
                            return (
                                <div key={consultation.id} className="border-l-4 border-purple-600 bg-purple-50 p-3 rounded-r-lg">
                                    <div className="flex items-start justify-between mb-2">
                                        <p className="font-semibold text-slate-800 text-sm">
                                            {consultation.consultation_type.replace('_', ' ').toUpperCase()}
                                        </p>
                                        {daysUntil <= 3 && (
                                            <Badge variant="destructive" className="text-xs">
                                                Soon
                                            </Badge>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <CalendarIcon className="w-4 h-4" />
                                        <span>{format(date, 'MMM d, yyyy')}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-slate-600 mt-1">
                                        <Clock className="w-4 h-4" />
                                        <span>{consultation.preferred_time}</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-2">
                                        {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-8 text-slate-500">
                        <CalendarIcon className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                        <p className="text-sm">No upcoming appointments</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}