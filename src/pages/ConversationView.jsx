import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, Star, Loader2 } from 'lucide-react';
import { createPageUrl } from '../utils';
import { format } from 'date-fns';
import { toast } from 'sonner';
import RatingModal from '../components/messages/RatingModal';

export default function ConversationView() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const messagesEndRef = useRef(null);
    const [newMessage, setNewMessage] = useState('');
    const [showRatingModal, setShowRatingModal] = useState(false);
    const conversationId = new URLSearchParams(window.location.search).get('id');

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: conversation, isLoading: convLoading } = useQuery({
        queryKey: ['conversation', conversationId],
        queryFn: async () => {
            const convs = await base44.entities.Conversation.filter({ id: conversationId });
            return convs[0];
        },
        enabled: !!conversationId
    });

    const { data: messages, isLoading: messagesLoading } = useQuery({
        queryKey: ['messages', conversationId],
        queryFn: async () => {
            return await base44.entities.Message.filter({ conversation_id: conversationId }, 'created_date');
        },
        enabled: !!conversationId,
        refetchInterval: 5000 // Poll every 5 seconds for new messages
    });

    const sendMessageMutation = useMutation({
        mutationFn: async (content) => {
            const message = await base44.entities.Message.create({
                conversation_id: conversationId,
                sender_email: user.email,
                sender_name: user.full_name,
                sender_role: 'user',
                content
            });

            // Update conversation last_message_at
            await base44.entities.Conversation.update(conversationId, {
                last_message_at: new Date().toISOString(),
                status: 'pending_admin'
            });

            // Send email notification to admin
            await base44.integrations.Core.SendEmail({
                to: 'info@easyroutetravels.com',
                subject: `New message in: ${conversation.subject}`,
                body: `${user.full_name} sent a new message:\n\n"${content}"\n\nView conversation: ${window.location.origin}${createPageUrl('AdminMessages')}`
            });

            return message;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['messages', conversationId]);
            queryClient.invalidateQueries(['conversation', conversationId]);
            setNewMessage('');
        },
        onError: () => {
            toast.error('Failed to send message');
        }
    });

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        sendMessageMutation.mutate(newMessage);
    };

    const canRate = conversation?.status === 'resolved' && !conversation?.rating;

    if (convLoading || messagesLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(createPageUrl('Messages'))}
                    className="mb-6"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Messages
                </Button>

                <Card className="mb-4">
                    <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-800 mb-2">{conversation?.subject}</h1>
                                <p className="text-sm text-slate-600 capitalize">Category: {conversation?.category}</p>
                            </div>
                            {canRate && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowRatingModal(true)}
                                >
                                    <Star className="w-4 h-4 mr-2" />
                                    Rate Experience
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="mb-4">
                    <CardContent className="p-6">
                        <div className="space-y-4 max-h-[500px] overflow-y-auto">
                            {messages && messages.length > 0 ? (
                                messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`flex ${msg.sender_role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div
                                            className={`max-w-[70%] rounded-lg p-4 ${
                                                msg.sender_role === 'user'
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
                                ))
                            ) : (
                                <p className="text-center text-slate-500">No messages yet. Start the conversation!</p>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                    </CardContent>
                </Card>

                {conversation?.status !== 'closed' && (
                    <Card>
                        <CardContent className="pt-6">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <Textarea
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type your message..."
                                    className="min-h-[100px]"
                                    disabled={sendMessageMutation.isPending}
                                />
                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        disabled={!newMessage.trim() || sendMessageMutation.isPending}
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        <Send className="w-4 h-4 mr-2" />
                                        {sendMessageMutation.isPending ? 'Sending...' : 'Send Message'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}
            </div>

            <RatingModal
                open={showRatingModal}
                onClose={() => setShowRatingModal(false)}
                conversationId={conversationId}
            />
        </div>
    );
}