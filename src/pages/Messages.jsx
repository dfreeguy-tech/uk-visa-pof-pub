import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Plus, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import NewConversationModal from '../components/messages/NewConversationModal';

const statusColors = {
    open: 'bg-green-100 text-green-800',
    pending_user: 'bg-amber-100 text-amber-800',
    pending_admin: 'bg-blue-100 text-blue-800',
    resolved: 'bg-purple-100 text-purple-800',
    closed: 'bg-slate-100 text-slate-800'
};

export default function Messages() {
    const navigate = useNavigate();
    const [showNewModal, setShowNewModal] = useState(false);

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: conversations, isLoading } = useQuery({
        queryKey: ['conversations'],
        queryFn: async () => {
            if (!user?.email) return [];
            return await base44.entities.Conversation.filter({ user_email: user.email }, '-last_message_at');
        },
        enabled: !!user?.email
    });

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800 mb-2">Messages</h1>
                        <p className="text-slate-600">Communicate with our support team</p>
                    </div>
                    <Button
                        onClick={() => setShowNewModal(true)}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        New Message
                    </Button>
                </div>

                <div className="space-y-4">
                    {conversations && conversations.length > 0 ? (
                        conversations.map(conv => (
                            <Card
                                key={conv.id}
                                className="hover:shadow-lg transition-all cursor-pointer"
                                onClick={() => navigate(createPageUrl('ConversationView') + '?id=' + conv.id)}
                            >
                                <CardContent className="pt-6">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3 flex-1">
                                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                <MessageSquare className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-slate-800 mb-1">{conv.subject}</h3>
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <Badge className={statusColors[conv.status]}>
                                                        {conv.status.replace('_', ' ')}
                                                    </Badge>
                                                    <span>•</span>
                                                    <span className="capitalize">{conv.category}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right flex-shrink-0 ml-4">
                                            <p className="text-sm text-slate-500">
                                                {conv.last_message_at ? format(new Date(conv.last_message_at), 'MMM d, h:mm a') : 'No messages'}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <MessageSquare className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-slate-800 mb-2">No messages yet</h3>
                                <p className="text-slate-600 mb-4">Start a conversation with our support team</p>
                                <Button onClick={() => setShowNewModal(true)}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    New Message
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            <NewConversationModal
                open={showNewModal}
                onClose={() => setShowNewModal(false)}
                userEmail={user?.email}
                userName={user?.full_name}
            />
        </div>
    );
}