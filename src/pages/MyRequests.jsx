import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import RequestCard from '../components/request/RequestCard';
import { Plus, FolderOpen } from 'lucide-react';
import { createPageUrl } from '../utils';

export default function MyRequests() {
    const navigate = useNavigate();

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: requests, isLoading } = useQuery({
        queryKey: ['my-requests', user?.email],
        queryFn: async () => {
            if (!user?.email) return [];
            return await base44.entities.ProofOfFundsRequest.filter(
                { client_email: user.email },
                '-created_date'
            );
        },
        enabled: !!user?.email
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">My POF Requests</h1>
                        <p className="text-slate-600 mt-2">Track and manage your proof of funds applications</p>
                    </div>
                    <Button
                        onClick={() => navigate(createPageUrl('Home'))}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        New Request
                    </Button>
                </div>

                {isLoading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array(6).fill(0).map((_, i) => (
                            <Skeleton key={i} className="h-64 rounded-lg" />
                        ))}
                    </div>
                ) : requests?.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FolderOpen className="w-12 h-12 text-slate-400" />
                        </div>
                        <h3 className="text-2xl font-semibold text-slate-800 mb-3">No requests yet</h3>
                        <p className="text-slate-600 mb-8">Start your first proof of funds application today</p>
                        <Button
                            onClick={() => navigate(createPageUrl('Home'))}
                            size="lg"
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                        >
                            <Plus className="w-5 h-5 mr-2" />
                            Create First Request
                        </Button>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {requests.map((request) => (
                            <RequestCard
                                key={request.id}
                                request={request}
                                onClick={() => navigate(createPageUrl(`RequestDetails?id=${request.id}`))}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}