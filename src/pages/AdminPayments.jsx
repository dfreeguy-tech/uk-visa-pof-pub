import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, Search, Loader2, Receipt } from 'lucide-react';
import { format } from 'date-fns';

const statusColors = {
    pending: 'bg-amber-100 text-amber-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    expired: 'bg-slate-100 text-slate-800'
};

export default function AdminPayments() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { data: payments, isLoading } = useQuery({
        queryKey: ['admin-payments'],
        queryFn: async () => {
            return await base44.entities.Payment.list('-created_date');
        },
        enabled: user?.role === 'admin'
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

    const filteredPayments = payments?.filter(payment => {
        const matchesSearch = payment.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            payment.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            payment.reference.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || payment.payment_status === statusFilter;
        return matchesSearch && matchesStatus;
    }) || [];

    const stats = {
        total: payments?.length || 0,
        paid: payments?.filter(p => p.payment_status === 'paid').length || 0,
        pending: payments?.filter(p => p.payment_status === 'pending').length || 0,
        failed: payments?.filter(p => p.payment_status === 'failed').length || 0,
        totalAmount: payments?.filter(p => p.payment_status === 'paid').reduce((sum, p) => sum + p.amount, 0) || 0
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Payment Management</h1>
                    <p className="text-slate-600">Monitor and manage all payment transactions</p>
                </div>

                {/* Stats */}
                <div className="grid md:grid-cols-5 gap-4 mb-8">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <p className="text-sm text-slate-600 mb-1">Total Payments</p>
                                <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <p className="text-sm text-slate-600 mb-1">Paid</p>
                                <p className="text-2xl font-bold text-green-600">{stats.paid}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <p className="text-sm text-slate-600 mb-1">Pending</p>
                                <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <p className="text-sm text-slate-600 mb-1">Failed</p>
                                <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <p className="text-sm text-slate-600 mb-1">Total Amount</p>
                                <p className="text-xl font-bold text-blue-600">
                                    ₦{stats.totalAmount.toLocaleString('en-NG')}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                                <Input
                                    placeholder="Search by name, email, or reference..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="failed">Failed</SelectItem>
                                    <SelectItem value="expired">Expired</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Payments Table */}
                <Card>
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                        <CardTitle className="flex items-center gap-2">
                            <Receipt className="w-5 h-5 text-purple-600" />
                            Payment Transactions
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        {isLoading ? (
                            <div className="text-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
                            </div>
                        ) : filteredPayments.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Reference</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">User</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Type</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Amount</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Date</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Method</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredPayments.map(payment => (
                                            <tr key={payment.id} className="border-b hover:bg-slate-50">
                                                <td className="py-3 px-4">
                                                    <p className="text-sm font-mono text-slate-800">{payment.reference}</p>
                                                    {payment.monnify_reference && (
                                                        <p className="text-xs text-slate-500">Monnify: {payment.monnify_reference}</p>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <p className="text-sm font-medium text-slate-800">{payment.user_name}</p>
                                                    <p className="text-xs text-slate-500">{payment.user_email}</p>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <Badge variant="outline" className="capitalize">
                                                        {payment.payment_type}
                                                    </Badge>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        ₦{payment.amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                                                    </p>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <Badge className={statusColors[payment.payment_status]}>
                                                        {payment.payment_status}
                                                    </Badge>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <p className="text-sm text-slate-600">
                                                        {format(new Date(payment.created_date), 'MMM d, yyyy')}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {format(new Date(payment.created_date), 'h:mm a')}
                                                    </p>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <p className="text-sm text-slate-600 capitalize">
                                                        {payment.payment_method || '-'}
                                                    </p>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                <p className="text-slate-600">No payments found</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}