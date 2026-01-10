import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Plus, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import MessageThread from '../components/messaging/MessageThread';
import MessageInput from '../components/messaging/MessageInput';
import { format } from 'date-fns';

export default function Messages() {
    const queryClient = useQueryClient();
    const [selectedThreadId, setSelectedThreadId] = useState(null);

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    // Fetch all threads for this user
    const { data: allMessages, isLoading } = useQuery({
        queryKey: ['messages', user?.email],
        queryFn: async () => {
            if (!user?.email) return [];
            return await base44.entities.Message.filter(
                { sender_email: user.email },
                '-created_date'
            );
        },
        enabled: !!user?.email,
        refetchInterval: 5000 // Poll every 5 seconds for new messages
    });

    // Group messages by thread_id
    const threads = React.useMemo(() => {
        if (!allMessages) return [];
        const threadMap = new Map();
        
        allMessages.forEach(message => {
            if (!threadMap.has(message.thread_id)) {
                threadMap.set(message.thread_id, {
                    id: message.thread_id,
                    related_type: message.related_type,
                    related_id: message.related_id,
                    messages: [],
                    lastMessage: message,
                    unreadCount: 0
                });
            }
            const thread = threadMap.get(message.thread_id);
            thread.messages.push(message);
            if (!message.is_read && message.sender_email !== user?.email) {
                thread.unreadCount++;
            }
            // Update last message if newer
            if (new Date(message.created_date) > new Date(thread.lastMessage.created_date)) {
                thread.lastMessage = message;
            }
        });

        return Array.from(threadMap.values()).sort(
            (a, b) => new Date(b.lastMessage.created_date) - new Date(a.lastMessage.created_date)
        );
    }, [allMessages, user?.email]);

    const selectedThread = threads.find(t => t.id === selectedThreadId);

    const sendMessageMutation = useMutation({
        mutationFn: async (messageData) => {
            const newMessage = {
                thread_id: selectedThreadId,
                related_type: selectedThread.related_type,
                related_id: selectedThread.related_id,
                sender_email: user.email,
                sender_name: user.full_name || user.email,
                sender_role: user.role || 'user',
                ...messageData
            };
            return await base44.entities.Message.create(newMessage);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['messages']);
            toast.success('Message sent');
        },
        onError: () => {
            toast.error('Failed to send message');
        }
    });

    const createNewThreadMutation = useMutation({
        mutationFn: async () => {
            const threadId = `thread_${Date.now()}_${user.email}`;
            const newMessage = {
                thread_id: threadId,
                related_type: 'general',
                related_id: '',
                sender_email: user.email,
                sender_name: user.full_name || user.email,
                sender_role: user.role || 'user',
                content: 'Hello! I need assistance with my application.'
            };
            await base44.entities.Message.create(newMessage);
            return threadId;
        },
        onSuccess: (threadId) => {
            queryClient.invalidateQueries(['messages']);
            setSelectedThreadId(threadId);
            toast.success('New conversation started');
        }
    });

    const handleSendMessage = (messageData) => {
        sendMessageMutation.mutate(messageData);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
                <div className="max-w-6xl mx-auto px-4">
                    <Skeleton className="h-96" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">Messages</h1>
                        <p className="text-slate-600 mt-1">Communicate with our support team</p>
                    </div>
                    <Button
                        onClick={() => createNewThreadMutation.mutate()}
                        disabled={createNewThreadMutation.isPending}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        New Conversation
                    </Button>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Thread List */}
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle className="text-lg">Conversations</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {threads.length === 0 ? (
                                <div className="text-center py-12 px-4 text-slate-500">
                                    <MessageCircle className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                                    <p className="text-sm">No conversations yet</p>
                                </div>
                            ) : (
                                <div className="divide-y">
                                    {threads.map((thread) => (
                                        <button
                                            key={thread.id}
                                            onClick={() => setSelectedThreadId(thread.id)}
                                            className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${
                                                selectedThreadId === thread.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                                            }`}
                                        >
                                            <div className="flex items-start justify-between mb-1">
                                                <span className="font-medium text-slate-800 text-sm capitalize">
                                                    {thread.related_type.replace('_', ' ')}
                                                </span>
                                                {thread.unreadCount > 0 && (
                                                    <Badge className="bg-red-500 text-white text-xs">
                                                        {thread.unreadCount}
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-600 line-clamp-2">
                                                {thread.lastMessage.content}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                {format(new Date(thread.lastMessage.created_date), 'MMM d, h:mm a')}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Message Thread */}
                    <Card className="lg:col-span-2">
                        {selectedThread ? (
                            <>
                                <CardHeader className="border-b">
                                    <div className="flex items-center gap-3">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setSelectedThreadId(null)}
                                            className="lg:hidden"
                                        >
                                            <ArrowLeft className="w-4 h-4" />
                                        </Button>
                                        <div>
                                            <CardTitle className="text-lg capitalize">
                                                {selectedThread.related_type.replace('_', ' ')}
                                            </CardTitle>
                                            <p className="text-xs text-slate-500">
                                                Thread ID: {selectedThread.id.slice(0, 20)}...
                                            </p>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <MessageThread
                                        messages={selectedThread.messages}
                                        currentUserEmail={user?.email}
                                    />
                                    <MessageInput
                                        onSend={handleSendMessage}
                                        disabled={sendMessageMutation.isPending}
                                    />
                                </CardContent>
                            </>
                        ) : (
                            <div className="flex items-center justify-center h-full min-h-[500px]">
                                <div className="text-center text-slate-500">
                                    <MessageCircle className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                                    <p className="text-lg font-medium mb-2">Select a conversation</p>
                                    <p className="text-sm">Choose a conversation from the list or start a new one</p>
                                </div>
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}