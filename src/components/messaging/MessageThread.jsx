import React, { useEffect, useRef } from 'react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Download } from 'lucide-react';
import { format } from 'date-fns';

export default function MessageThread({ messages, currentUserEmail }) {
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    return (
        <div className="space-y-4 max-h-[500px] overflow-y-auto p-4">
            {messages.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                    <p>No messages yet. Start the conversation!</p>
                </div>
            ) : (
                messages.map((message) => {
                    const isCurrentUser = message.sender_email === currentUserEmail;
                    const isAdmin = message.sender_role === 'admin';

                    return (
                        <div
                            key={message.id}
                            className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[70%] ${isCurrentUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-slate-600">
                                        {message.sender_name}
                                    </span>
                                    {isAdmin && (
                                        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                            Support
                                        </Badge>
                                    )}
                                    <span className="text-xs text-slate-400">
                                        {format(new Date(message.created_date), 'MMM d, h:mm a')}
                                    </span>
                                </div>
                                <Card
                                    className={`p-3 ${
                                        isCurrentUser
                                            ? 'bg-blue-600 text-white border-blue-600'
                                            : isAdmin
                                            ? 'bg-green-50 text-slate-800 border-green-200'
                                            : 'bg-slate-100 text-slate-800 border-slate-200'
                                    }`}
                                >
                                    <p className="text-sm whitespace-pre-wrap break-words">
                                        {message.content}
                                    </p>
                                    {message.attachment_url && (
                                        <a
                                            href={message.attachment_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`flex items-center gap-2 mt-2 pt-2 border-t ${
                                                isCurrentUser ? 'border-blue-400' : 'border-slate-300'
                                            }`}
                                        >
                                            <FileText className="w-4 h-4" />
                                            <span className="text-xs underline flex-1 truncate">
                                                {message.attachment_name || 'Attachment'}
                                            </span>
                                            <Download className="w-4 h-4" />
                                        </a>
                                    )}
                                </Card>
                            </div>
                        </div>
                    );
                })
            )}
            <div ref={messagesEndRef} />
        </div>
    );
}