import React from 'react';
import { Progress } from "@/components/ui/progress";

const statusConfigs = {
    pof: {
        draft: { progress: 20, label: 'Draft', color: 'bg-slate-500' },
        payment_pending: { progress: 40, label: 'Payment Pending', color: 'bg-amber-500' },
        payment_uploaded: { progress: 60, label: 'Payment Uploaded', color: 'bg-blue-500' },
        processing: { progress: 80, label: 'Processing', color: 'bg-indigo-500' },
        completed: { progress: 100, label: 'Completed', color: 'bg-green-500' },
        rejected: { progress: 0, label: 'Rejected', color: 'bg-red-500' }
    },
    visa: {
        pending: { progress: 25, label: 'Pending Review', color: 'bg-slate-500' },
        under_review: { progress: 50, label: 'Under Review', color: 'bg-blue-500' },
        documents_needed: { progress: 40, label: 'Documents Needed', color: 'bg-amber-500' },
        completed: { progress: 100, label: 'Completed', color: 'bg-green-500' },
        consultation_needed: { progress: 30, label: 'Consultation Needed', color: 'bg-purple-500' }
    },
    tuition: {
        pending: { progress: 33, label: 'Pending', color: 'bg-slate-500' },
        processing: { progress: 66, label: 'Processing', color: 'bg-blue-500' },
        completed: { progress: 100, label: 'Completed', color: 'bg-green-500' },
        refunded: { progress: 100, label: 'Refunded', color: 'bg-indigo-500' }
    }
};

export default function StatusProgress({ type, status }) {
    const config = statusConfigs[type]?.[status] || { progress: 0, label: status, color: 'bg-slate-500' };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Progress</span>
                <span className="font-semibold text-slate-800">{config.progress}%</span>
            </div>
            <Progress value={config.progress} className="h-2" />
            <p className="text-xs text-slate-500">{config.label}</p>
        </div>
    );
}