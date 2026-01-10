import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Send, Star, Loader2, Zap } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import QuickRepliesPanel from '../components/messages/QuickRepliesPanel';

const statusColors = {
    open: 'bg-green-100 text-green-800',
    pending_user: 'bg-amber-100 text-amber-800',
    pending_admin: 'bg-blue-100 text-blue-800',
    resolved: 'bg-purple-100 text-purple-800',
    closed: 'bg-slate-100 text-slate-800'
};

export default function AdminMessages() {
    const queryClient = useQueryClient();
    const [selectedConvId, setSelectedConvId] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: conversations, isLoading: convsLoading } = useQuery({
        queryKey: ['admin-conversations', statusFilter],
        queryFn: async () => {
            if (statusFilter === 'all') {
                return await base44.entities.Conversation.list('-last_message_at');
            }
            return await base44.entities.Conversation.filter({ status: statusFilter }, '-last_message_at');
        },
        enabled: user?.role === 'admin'
    });

    const { data: messages, isLoading: messagesLoading } = useQuery({
        queryKey: ['admin-messages', selectedConvId],
        queryFn: async () => {
            return await base44.entities.Message.filter({ conversation_id: selectedConvId }, 'created_date');
        },
        enabled: !!selectedConvId,
        refetchInterval: 5000
    });

    const selectedConv = conversations?.find(c => c.id === selectedConvId);

    const sendMessageMutation = useMutation({
        mutationFn: async (content) => {
            const message = await base44.entities.Message.create({
                conversation_id: selectedConvId,
                sender_email: user.email,
                sender_name: user.full_name,
                sender_role: 'admin',
                content
            });

            await base44.entities.Conversation.update(selectedConvId, {
                last_message_at: new Date().toISOString(),
                status: 'pending_user'
            });

            // Send email to user
            await base44.integrations.Core.SendEmail({
                to: selectedConv.user_email,
                subject: `New reply to: ${selectedConv.subject}`,
                body: `Hello ${selectedConv.user_name},\n\nYou have a new message from Easy Route Travels support:\n\n"${content}"\n\nView and reply at: ${window.location.origin}${'/messages'}`
            });

            return message;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-messages', selectedConvId]);
            queryClient.invalidateQueries(['admin-conversations']);
            setNewMessage('');
            toast.success('Message sent');
        }
    });

    const updateStatusMutation = useMutation({
        mutationFn: async (status) => {
            await base44.entities.Conversation.update(selectedConvId, { status });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['admin-conversations']);
            toast.success('Status updated');
        }
    });

    if (user?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-2xl font-bold text-slate-800">Access Denied</h1>
                </div>
            </div>
        );
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        sendMessageMutation.mutate(newMessage);
    };

    const useQuickReply = (content) => {
        setNewMessage(content);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-slate-800 mb-8">Support Messages</h1>

                <div className="grid lg:grid-cols-12 gap-6">
                    {/* Conversations List */}
                    <div className="lg:col-span-4">
                        <Card>
                            <CardContent className="p-4">
                                <div className="mb-4">
                                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Conversations</SelectItem>
                                            <SelectItem value="open">Open</SelectItem>
                                            <SelectItem value="pending_admin">Pending Admin</SelectItem>
                                            <SelectItem value="pending_user">Pending User</SelectItem>
                                            <SelectItem value="resolved">Resolved</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                                    {conversations?.map(conv => (
                                        <div
                                            key={conv.id}
                                            onClick={() => setSelectedConvId(conv.id)}
                                            className={`p-3 rounded-lg cursor-pointer transition-all ${
                                                selectedConvId === conv.id
                                                    ? 'bg-blue-100 border-2 border-blue-400'
                                                    : 'bg-slate-50 hover:bg-slate-100'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between mb-1">
                                                <p className="font-semibold text-sm text-slate-800">{conv.subject}</p>
                                                {conv.rating && (
                                                    <div className="flex items-center gap-1">
                                                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                                        <span className="text-xs text-slate-600">{conv.rating}</span>
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-600 mb-2">{conv.user_name}</p>
                                            <div className="flex items-center justify-between">
                                                <Badge className={`${statusColors[conv.status]} text-xs`}>
                                                    {conv.status.replace('_', ' ')}
                                                </Badge>
                                                <span className="text-xs text-slate-500">
                                                    {conv.last_message_at && format(new Date(conv.last_message_at), 'MMM d')}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Messages & Quick Replies */}
                    <div className="lg:col-span-8">
                        {selectedConvId ? (
                            <div className="space-y-4">
                                {/* Header */}
                                <Card>
                                    <CardContent className="pt-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h2 className="text-xl font-bold text-slate-800">{selectedConv?.subject}</h2>
                                                <p className="text-sm text-slate-600">{selectedConv?.user_name} ({selectedConv?.user_email})</p>
                                            </div>
                                            <Select
                                                value={selectedConv?.status}
                                                onValueChange={(value) => updateStatusMutation.mutate(value)}
                                            >
                                                <SelectTrigger className="w-40">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="open">Open</SelectItem>
                                                    <SelectItem value="pending_admin">Pending Admin</SelectItem>
                                                    <SelectItem value="pending_user">Pending User</SelectItem>
                                                    <SelectItem value="resolved">Resolved</SelectItem>
                                                    <SelectItem value="closed">Closed</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Messages */}
                                <Card>
                                    <CardContent className="p-6">
                                        <div className="space-y-4 max-h-[400px] overflow-y-auto mb-4">
                                            {messages?.map(msg => (
                                                <div
                                                    key={msg.id}
                                                    className={`flex ${msg.sender_role === 'admin' ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-[70%] rounded-lg p-4 ${
                                                            msg.sender_role === 'admin'
                                                                ? 'bg-blue-600 text-white'
                                                                : 'bg-slate-100 text-slate-800'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <p className="font-semibold text-sm">{msg.sender_name}</p>
                                                            <span className="text-xs opacity-70">
                                                                {format(new Date(msg.created_date), 'MMM d, h:mm a')}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <form onSubmit={handleSubmit} className="space-y-3">
                                            <Textarea
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                placeholder="Type your reply..."
                                                className="min-h-[100px]"
                                            />
                                            <div className="flex justify-end">
                                                <Button type="submit" disabled={sendMessageMutation.isPending}>
                                                    <Send className="w-4 h-4 mr-2" />
                                                    Send
                                                </Button>
                                            </div>
                                        </form>
                                    </CardContent>
                                </Card>

                                {/* Quick Replies */}
                                <QuickRepliesPanel
                                    category={selectedConv?.category}
                                    onSelectReply={useQuickReply}
                                />
                            </div>
                        ) : (
                            <Card>
                                <CardContent className="py-20 text-center">
                                    <MessageSquare className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                    <p className="text-slate-600">Select a conversation to view messages</p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}