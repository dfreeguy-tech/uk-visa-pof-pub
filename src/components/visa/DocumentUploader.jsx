import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, FileCheck, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentUploader({ label, description, value, onChange, required = false }) {
    const [uploading, setUploading] = useState(false);

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file size (10MB max)
        if (file.size > 10 * 1024 * 1024) {
            toast.error('File size must be less than 10MB');
            return;
        }

        setUploading(true);
        try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });
            onChange(file_url);
            toast.success('File uploaded successfully');
        } catch (error) {
            toast.error('Failed to upload file');
        } finally {
            setUploading(false);
        }
    };

    const handleRemove = () => {
        onChange('');
    };

    return (
        <div className="space-y-2">
            <Label>
                {label} {required && <span className="text-red-500">*</span>}
            </Label>
            {description && (
                <p className="text-sm text-slate-600">{description}</p>
            )}
            
            {value ? (
                <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <FileCheck className="w-5 h-5 text-green-600" />
                    <div className="flex-1">
                        <p className="text-sm font-medium text-green-700">File uploaded</p>
                        <a 
                            href={value} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-green-600 hover:underline"
                        >
                            View file
                        </a>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemove}
                    >
                        <X className="w-4 h-4" />
                    </Button>
                </div>
            ) : (
                <div className="relative">
                    <input
                        type="file"
                        onChange={handleFileUpload}
                        disabled={uploading}
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        id={`file-${label}`}
                    />
                    <label
                        htmlFor={`file-${label}`}
                        className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer"
                    >
                        {uploading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                                <span className="text-sm text-slate-600">Uploading...</span>
                            </>
                        ) : (
                            <>
                                <Upload className="w-5 h-5 text-slate-400" />
                                <span className="text-sm text-slate-600">Click to upload (PDF, JPG, PNG - Max 10MB)</span>
                            </>
                        )}
                    </label>
                </div>
            )}
        </div>
    );
}