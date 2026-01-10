import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Calendar, Clock, Users } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AdminTimeSlots() {
    const queryClient = useQueryClient();
    const [newSlot, setNewSlot] = useState({
        date: '',
        time: '',
        capacity: 1
    });

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: timeSlots, isLoading } = useQuery({
        queryKey: ['time-slots'],
        queryFn: () => base44.entities.AvailableTimeSlot.list('-date')
    });

    const createSlotMutation = useMutation({
        mutationFn: (data) => base44.entities.AvailableTimeSlot.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['time-slots']);
            setNewSlot({ date: '', time: '', capacity: 1 });
            toast.success('Time slot created');
        },
        onError: () => {
            toast.error('Failed to create time slot');
        }
    });

    const deleteSlotMutation = useMutation({
        mutationFn: (id) => base44.entities.AvailableTimeSlot.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['time-slots']);
            toast.success('Time slot deleted');
        },
        onError: () => {
            toast.error('Failed to delete time slot');
        }
    });

    const handleCreateSlot = (e) => {
        e.preventDefault();
        createSlotMutation.mutate(newSlot);
    };

    if (user?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <p className="text-center text-slate-600">Access denied. Admin only.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-800">Manage Time Slots</h1>
                    <p className="text-slate-600 mt-2">Set available booking times and capacity</p>
                </div>

                {/* Create New Slot */}
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Plus className="w-5 h-5" />
                            Add New Time Slot
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreateSlot} className="space-y-4">
                            <div className="grid md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="date">Date *</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={newSlot.date}
                                        onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })}
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="time">Time *</Label>
                                    <Input
                                        id="time"
                                        type="time"
                                        value={newSlot.time}
                                        onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="capacity">Capacity *</Label>
                                    <Input
                                        id="capacity"
                                        type="number"
                                        min="1"
                                        value={newSlot.capacity}
                                        onChange={(e) => setNewSlot({ ...newSlot, capacity: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                            </div>
                            <Button
                                type="submit"
                                disabled={createSlotMutation.isPending}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                {createSlotMutation.isPending ? 'Creating...' : 'Add Time Slot'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Time Slots List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Available Time Slots</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="space-y-3">
                                {Array(5).fill(0).map((_, i) => (
                                    <Skeleton key={i} className="h-20 w-full" />
                                ))}
                            </div>
                        ) : timeSlots?.length === 0 ? (
                            <div className="text-center py-12">
                                <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                <p className="text-slate-600">No time slots created yet</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {timeSlots?.map((slot) => (
                                    <div
                                        key={slot.id}
                                        className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2 text-slate-700">
                                                <Calendar className="w-4 h-4 text-blue-600" />
                                                <span className="font-medium">
                                                    {format(new Date(slot.date), 'MMM d, yyyy')}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-slate-700">
                                                <Clock className="w-4 h-4 text-green-600" />
                                                <span>{slot.time}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Users className="w-4 h-4 text-purple-600" />
                                                <span className="text-sm text-slate-600">
                                                    {slot.booked_count || 0} / {slot.capacity}
                                                </span>
                                            </div>
                                            {(slot.booked_count || 0) >= slot.capacity && (
                                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                                                    Full
                                                </span>
                                            )}
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => deleteSlotMutation.mutate(slot.id)}
                                            disabled={deleteSlotMutation.isPending}
                                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}