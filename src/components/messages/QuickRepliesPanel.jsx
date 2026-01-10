import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Zap, Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from 'sonner';

export default function QuickRepliesPanel({ category, onSelectReply }) {
    const queryClient = useQueryClient();
    const [showAddModal, setShowAddModal] = useState(false);
    const [newReply, setNewReply] = useState({ title: '', content: '' });

    const { data: quickReplies } = useQuery({
        queryKey: ['quick-replies', category],
        queryFn: async () => {
            return await base44.entities.QuickReply.filter({ category, is_active: true });
        },
        enabled: !!category
    });

    const createReplyMutation = useMutation({
        mutationFn: async (data) => {
            return await base44.entities.QuickReply.create({
                ...data,
                category
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['quick-replies']);
            setShowAddModal(false);
            setNewReply({ title: '', content: '' });
            toast.success('Quick reply added');
        }
    });

    const deleteReplyMutation = useMutation({
        mutationFn: async (id) => {
            await base44.entities.QuickReply.delete(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['quick-replies']);
            toast.success('Quick reply deleted');
        }
    });

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-amber-600" />
                        Quick Replies
                    </CardTitle>
                    <Button size="sm" variant="outline" onClick={() => setShowAddModal(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                        {quickReplies?.map(reply => (
                            <div key={reply.id} className="relative group">
                                <Button
                                    variant="outline"
                                    className="w-full justify-start text-left"
                                    onClick={() => onSelectReply(reply.content)}
                                >
                                    <Zap className="w-4 h-4 mr-2 flex-shrink-0" />
                                    <span className="truncate">{reply.title}</span>
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 h-6 w-6 p-0"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteReplyMutation.mutate(reply.id);
                                    }}
                                >
                                    <Trash2 className="w-3 h-3 text-red-500" />
                                </Button>
                            </div>
                        ))}
                    </div>
                    {(!quickReplies || quickReplies.length === 0) && (
                        <p className="text-sm text-slate-500 text-center py-4">No quick replies for this category</p>
                    )}
                </CardContent>
            </Card>

            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Quick Reply</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            createReplyMutation.mutate(newReply);
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-2">
                            <Label>Title *</Label>
                            <Input
                                value={newReply.title}
                                onChange={(e) => setNewReply({ ...newReply, title: e.target.value })}
                                placeholder="e.g., 'Document Upload Instructions'"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Message Content *</Label>
                            <Textarea
                                value={newReply.content}
                                onChange={(e) => setNewReply({ ...newReply, content: e.target.value })}
                                placeholder="The message that will be sent..."
                                className="min-h-[120px]"
                                required
                            />
                        </div>
                        <div className="flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={createReplyMutation.isPending}>
                                {createReplyMutation.isPending ? 'Adding...' : 'Add Reply'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}