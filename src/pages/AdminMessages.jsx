import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import MessageThread from '../components/messaging/MessageThread';
import MessageInput from '../components/messaging/MessageInput';
import { format } from 'date-fns';

export default function AdminMessages() {
    const queryClient = useQueryClient();
    const [selectedThreadId, setSelectedThreadId] = useState(null);
    const [filterType, setFilterType] = useState('all');

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: allMessages, isLoading } = useQuery({
        queryKey: ['all-messages'],
        queryFn: () => base44.entities.Message.list('-created_date'),
        enabled: user?.role === 'admin',
        refetchInterval: 5000
    });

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
                    unreadCount: 0,
                    userEmail: message.sender_role === 'user' ? message.sender_email : null,
                    userName: message.sender_role === 'user' ? message.sender_name : null
                });
            }
            const thread = threadMap.get(message.thread_id);
            thread.messages.push(message);
            if (!message.is_read && message.sender_role === 'user') {
                thread.unreadCount++;
            }
            if (message.sender_role === 'user') {
                thread.userEmail = message.sender_email;
                thread.userName = message.sender_name;
            }
            if (new Date(message.created_date) > new Date(thread.lastMessage.created_date)) {
                thread.lastMessage = message;
            }
        });

        let threadsArray = Array.from(threadMap.values());
        
        if (filterType !== 'all') {
            threadsArray = threadsArray.filter(t => t.related_type === filterType);
        }

        return threadsArray.sort(
            (a, b) => new Date(b.lastMessage.created_date) - new Date(a.lastMessage.created_date)
        );
    }, [allMessages, filterType]);

    const selectedThread = threads.find(t => t.id === selectedThreadId);

    const sendMessageMutation = useMutation({
        mutationFn: async (messageData) => {
            const newMessage = {
                thread_id: selectedThreadId,
                related_type: selectedThread.related_type,
                related_id: selectedThread.related_id,
                sender_email: user.email,
                sender_name: user.full_name || user.email,
                sender_role: 'admin',
                ...messageData
            };
            return await base44.entities.Message.create(newMessage);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['all-messages']);
            toast.success('Message sent');
        },
        onError: () => {
            toast.error('Failed to send message');
        }
    });

    if (user?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <Card className="max-w-md">
                    <CardContent className="pt-6 text-center">
                        <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-slate-800 mb-2">Access Denied</h2>
                        <p className="text-slate-600">You need admin privileges to access this page.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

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
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-slate-800">Support Messages</h1>
                    <p className="text-slate-600 mt-1">Manage all user conversations</p>
                </div>

                <Tabs value={filterType} onValueChange={setFilterType} className="mb-6">
                    <TabsList>
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="visa_application">Visa</TabsTrigger>
                        <TabsTrigger value="tuition_payment">Tuition</TabsTrigger>
                        <TabsTrigger value="pof_request">POF</TabsTrigger>
                        <TabsTrigger value="consultation">Consultation</TabsTrigger>
                        <TabsTrigger value="general">General</TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="grid lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle className="text-lg">Conversations ({threads.length})</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {threads.length === 0 ? (
                                <div className="text-center py-12 px-4 text-slate-500">
                                    <MessageCircle className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                                    <p className="text-sm">No conversations</p>
                                </div>
                            ) : (
                                <div className="divide-y max-h-[600px] overflow-y-auto">
                                    {threads.map((thread) => (
                                        <button
                                            key={thread.id}
                                            onClick={() => setSelectedThreadId(thread.id)}
                                            className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${
                                                selectedThreadId === thread.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                                            }`}
                                        >
                                            <div className="flex items-start justify-between mb-1">
                                                <div>
                                                    <span className="font-medium text-slate-800 text-sm">
                                                        {thread.userName || 'Unknown User'}
                                                    </span>
                                                    <p className="text-xs text-slate-500">{thread.userEmail}</p>
                                                </div>
                                                {thread.unreadCount > 0 && (
                                                    <Badge className="bg-red-500 text-white text-xs">
                                                        {thread.unreadCount}
                                                    </Badge>
                                                )}
                                            </div>
                                            <Badge variant="outline" className="text-xs mb-1 capitalize">
                                                {thread.related_type.replace('_', ' ')}
                                            </Badge>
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

                    <Card className="lg:col-span-2">
                        {selectedThread ? (
                            <>
                                <CardHeader className="border-b">
                                    <div>
                                        <CardTitle className="text-lg">
                                            {selectedThread.userName || 'Unknown User'}
                                        </CardTitle>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {selectedThread.userEmail} • {selectedThread.related_type.replace('_', ' ')}
                                        </p>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <MessageThread
                                        messages={selectedThread.messages}
                                        currentUserEmail={user?.email}
                                    />
                                    <MessageInput
                                        onSend={(data) => sendMessageMutation.mutate(data)}
                                        disabled={sendMessageMutation.isPending}
                                    />
                                </CardContent>
                            </>
                        ) : (
                            <div className="flex items-center justify-center h-full min-h-[500px]">
                                <div className="text-center text-slate-500">
                                    <MessageCircle className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                                    <p className="text-lg font-medium mb-2">Select a conversation</p>
                                    <p className="text-sm">Choose a conversation to view and respond</p>
                                </div>
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}