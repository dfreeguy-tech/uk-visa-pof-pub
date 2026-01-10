import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Paperclip, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function MessageInput({ onSend, disabled }) {
    const [content, setContent] = useState('');
    const [uploading, setUploading] = useState(false);
    const [attachment, setAttachment] = useState(null);

    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) {
            toast.error('File size must be less than 10MB');
            return;
        }

        setUploading(true);
        try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });
            setAttachment({
                url: file_url,
                name: file.name
            });
            toast.success('File attached');
        } catch (error) {
            toast.error('Failed to upload file');
        } finally {
            setUploading(false);
        }
    };

    const handleSend = () => {
        if (!content.trim() && !attachment) return;

        onSend({
            content: content.trim(),
            attachment_url: attachment?.url || '',
            attachment_name: attachment?.name || ''
        });

        setContent('');
        setAttachment(null);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="border-t border-slate-200 p-4 bg-slate-50">
            {attachment && (
                <div className="flex items-center gap-2 mb-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
                    <Paperclip className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-slate-700 flex-1 truncate">{attachment.name}</span>
                    <button
                        type="button"
                        onClick={() => setAttachment(null)}
                        className="text-slate-500 hover:text-slate-700"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
            <div className="flex gap-2">
                <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
                    className="min-h-[80px] resize-none"
                    disabled={disabled}
                />
                <div className="flex flex-col gap-2">
                    <input
                        type="file"
                        onChange={handleFileSelect}
                        disabled={uploading || disabled}
                        className="hidden"
                        id="message-attachment"
                    />
                    <label htmlFor="message-attachment">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={uploading || disabled}
                            asChild
                        >
                            <span className="cursor-pointer">
                                {uploading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Paperclip className="w-4 h-4" />
                                )}
                            </span>
                        </Button>
                    </label>
                    <Button
                        onClick={handleSend}
                        disabled={(!content.trim() && !attachment) || disabled}
                        size="icon"
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}