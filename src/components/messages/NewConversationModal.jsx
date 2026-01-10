import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function NewConversationModal({ open, onClose, userEmail, userName }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        subject: '',
        category: '',
        message: ''
    });

    const createConversationMutation = useMutation({
        mutationFn: async (data) => {
            const conversation = await base44.entities.Conversation.create({
                subject: data.subject,
                user_email: userEmail,
                user_name: userName,
                category: data.category,
                status: 'pending_admin',
                last_message_at: new Date().toISOString()
            });

            await base44.entities.Message.create({
                conversation_id: conversation.id,
                sender_email: userEmail,
                sender_name: userName,
                sender_role: 'user',
                content: data.message
            });

            // Notify admin
            await base44.integrations.Core.SendEmail({
                to: 'info@easyroutetravels.com',
                subject: `New message: ${data.subject}`,
                body: `${userName} started a new conversation:\n\nSubject: ${data.subject}\nCategory: ${data.category}\n\nMessage:\n${data.message}\n\nView conversation in admin panel.`
            });

            return conversation;
        },
        onSuccess: (conversation) => {
            queryClient.invalidateQueries(['conversations']);
            toast.success('Conversation started!');
            onClose();
            navigate(createPageUrl('ConversationView') + '?id=' + conversation.id);
        },
        onError: () => {
            toast.error('Failed to start conversation');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        createConversationMutation.mutate(formData);
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Start New Conversation</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="subject">Subject *</Label>
                        <Input
                            id="subject"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            placeholder="What do you need help with?"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="category">Category *</Label>
                        <Select
                            value={formData.category}
                            onValueChange={(value) => setFormData({ ...formData, category: value })}
                            required
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="visa">Visa</SelectItem>
                                <SelectItem value="pof">Proof of Funds</SelectItem>
                                <SelectItem value="tuition">Tuition Payment</SelectItem>
                                <SelectItem value="consultation">Consultation</SelectItem>
                                <SelectItem value="general">General</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="message">Message *</Label>
                        <Textarea
                            id="message"
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            placeholder="Describe your question or issue..."
                            className="min-h-[120px]"
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={createConversationMutation.isPending}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {createConversationMutation.isPending ? 'Starting...' : 'Start Conversation'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}