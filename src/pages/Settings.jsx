import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AlertCircle, Save, Loader2, TrendingUp, Building2, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
    const queryClient = useQueryClient();
    const [exchangeRate, setExchangeRate] = useState('');
    const [tuitionExchangeRate, setTuitionExchangeRate] = useState('');
    const [accountBalance, setAccountBalance] = useState('');
    const [monnifyApiKey, setMonnifyApiKey] = useState('');
    const [monnifyContractCode, setMonnifyContractCode] = useState('');
    const [monnifyTestMode, setMonnifyTestMode] = useState('true');

    const { data: user } = useQuery({
        queryKey: ['user'],
        queryFn: () => base44.auth.me()
    });

    const { isLoading } = useQuery({
        queryKey: ['settings'],
        queryFn: async () => {
            const settings = await base44.entities.Settings.list();
            const rate = settings.find(s => s.setting_key === 'exchange_rate');
            const tuitionRate = settings.find(s => s.setting_key === 'tuition_exchange_rate');
            const balance = settings.find(s => s.setting_key === 'account_balance');
            const apiKey = settings.find(s => s.setting_key === 'monnify_api_key');
            const contractCode = settings.find(s => s.setting_key === 'monnify_contract_code');
            const testMode = settings.find(s => s.setting_key === 'monnify_test_mode');
            
            if (rate) setExchangeRate(rate.setting_value);
            if (tuitionRate) setTuitionExchangeRate(tuitionRate.setting_value);
            if (balance) {
                setAccountBalance(balance.setting_value);
            } else {
                setAccountBalance('Parallex Bank');
            }
            if (apiKey) setMonnifyApiKey(apiKey.setting_value);
            if (contractCode) setMonnifyContractCode(contractCode.setting_value);
            if (testMode) setMonnifyTestMode(testMode.setting_value);
            
            return settings;
        },
        enabled: user?.role === 'admin'
    });

    const saveSettingsMutation = useMutation({
        mutationFn: async () => {
            const settings = await base44.entities.Settings.list();
            
            const rateSettings = settings.find(s => s.setting_key === 'exchange_rate');
            const tuitionRateSettings = settings.find(s => s.setting_key === 'tuition_exchange_rate');
            const balanceSettings = settings.find(s => s.setting_key === 'account_balance');
            const apiKeySettings = settings.find(s => s.setting_key === 'monnify_api_key');
            const contractCodeSettings = settings.find(s => s.setting_key === 'monnify_contract_code');
            const testModeSettings = settings.find(s => s.setting_key === 'monnify_test_mode');
            
            if (rateSettings) {
                await base44.entities.Settings.update(rateSettings.id, {
                    setting_value: exchangeRate
                });
            } else {
                await base44.entities.Settings.create({
                    setting_key: 'exchange_rate',
                    setting_value: exchangeRate,
                    description: 'POF GBP to Naira exchange rate'
                });
            }
            
            if (tuitionRateSettings) {
                await base44.entities.Settings.update(tuitionRateSettings.id, {
                    setting_value: tuitionExchangeRate
                });
            } else {
                await base44.entities.Settings.create({
                    setting_key: 'tuition_exchange_rate',
                    setting_value: tuitionExchangeRate,
                    description: 'Tuition payment exchange rate'
                });
            }
            
            if (balanceSettings) {
                await base44.entities.Settings.update(balanceSettings.id, {
                    setting_value: accountBalance
                });
            } else {
                await base44.entities.Settings.create({
                    setting_key: 'account_balance',
                    setting_value: accountBalance,
                    description: 'Company account balance information'
                });
            }

            // Monnify settings
            if (apiKeySettings) {
                await base44.entities.Settings.update(apiKeySettings.id, {
                    setting_value: monnifyApiKey
                });
            } else {
                await base44.entities.Settings.create({
                    setting_key: 'monnify_api_key',
                    setting_value: monnifyApiKey,
                    description: 'Monnify API Key'
                });
            }

            if (contractCodeSettings) {
                await base44.entities.Settings.update(contractCodeSettings.id, {
                    setting_value: monnifyContractCode
                });
            } else {
                await base44.entities.Settings.create({
                    setting_key: 'monnify_contract_code',
                    setting_value: monnifyContractCode,
                    description: 'Monnify Contract Code'
                });
            }

            if (testModeSettings) {
                await base44.entities.Settings.update(testModeSettings.id, {
                    setting_value: monnifyTestMode
                });
            } else {
                await base44.entities.Settings.create({
                    setting_key: 'monnify_test_mode',
                    setting_value: monnifyTestMode,
                    description: 'Monnify Test Mode'
                });
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['settings']);
            toast.success('Settings saved successfully!');
        },
        onError: () => {
            toast.error('Failed to save settings. Please try again.');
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

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Settings</h1>
                    <p className="text-slate-600">Manage application settings and configurations</p>
                </div>

                <div className="space-y-6">
                    {/* Exchange Rate */}
                    <Card>
                        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-blue-600" />
                                Exchange Rate Configuration
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="exchange_rate">POF Exchange Rate (GBP to Naira)</Label>
                                    <Input
                                        id="exchange_rate"
                                        type="number"
                                        step="0.01"
                                        value={exchangeRate}
                                        onChange={(e) => setExchangeRate(e.target.value)}
                                        placeholder="e.g., 2100.00"
                                        className="mt-2"
                                    />
                                    <p className="text-sm text-slate-600 mt-2">
                                        Rate used for POF calculations only. Update this regularly.
                                    </p>
                                </div>
                                <div>
                                    <Label htmlFor="tuition_exchange_rate">Tuition Payment Exchange Rate (GBP/CAD to Naira)</Label>
                                    <Input
                                        id="tuition_exchange_rate"
                                        type="number"
                                        step="0.01"
                                        value={tuitionExchangeRate}
                                        onChange={(e) => setTuitionExchangeRate(e.target.value)}
                                        placeholder="e.g., 2150.00"
                                        className="mt-2"
                                    />
                                    <p className="text-sm text-slate-600 mt-2">
                                        Rate used for tuition fee conversions (works for both GBP and CAD).
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Account Balance */}
                    <Card>
                        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                            <CardTitle className="flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-green-600" />
                                Bank Name
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                    <h4 className="font-semibold text-slate-800 mb-3">Payment Account Details</h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-600">Account Number:</span>
                                            <span className="font-mono font-bold">1000305006</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600">Account Name:</span>
                                            <span className="font-semibold">Ruthis Global Services Ltd</span>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="account_balance">Bank Name</Label>
                                    <Input
                                        id="account_balance"
                                        value={accountBalance}
                                        onChange={(e) => setAccountBalance(e.target.value)}
                                        placeholder="e.g., Parallex Bank"
                                        className="mt-2"
                                    />
                                    <p className="text-sm text-slate-600 mt-2">
                                        Enter the bank name to be displayed with the account details above.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Monnify Payment Gateway */}
                    <Card>
                        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                            <CardTitle className="flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-purple-600" />
                                Monnify Payment Gateway
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                                    <p className="text-sm text-slate-700">
                                        <strong>Note:</strong> Get your Monnify API credentials from your Monnify dashboard. 
                                        Keep these credentials secure and never share them.
                                    </p>
                                </div>
                                <div>
                                    <Label htmlFor="monnify_api_key">Monnify API Key</Label>
                                    <Input
                                        id="monnify_api_key"
                                        type="password"
                                        value={monnifyApiKey}
                                        onChange={(e) => setMonnifyApiKey(e.target.value)}
                                        placeholder="e.g., MK_PROD_XXXXXXXXXX"
                                        className="mt-2"
                                    />
                                    <p className="text-sm text-slate-600 mt-2">
                                        Your Monnify API public key
                                    </p>
                                </div>
                                <div>
                                    <Label htmlFor="monnify_contract_code">Monnify Contract Code</Label>
                                    <Input
                                        id="monnify_contract_code"
                                        value={monnifyContractCode}
                                        onChange={(e) => setMonnifyContractCode(e.target.value)}
                                        placeholder="e.g., 1234567890"
                                        className="mt-2"
                                    />
                                    <p className="text-sm text-slate-600 mt-2">
                                        Your Monnify contract code
                                    </p>
                                </div>
                                <div>
                                    <Label htmlFor="monnify_test_mode">Test Mode</Label>
                                    <select
                                        id="monnify_test_mode"
                                        value={monnifyTestMode}
                                        onChange={(e) => setMonnifyTestMode(e.target.value)}
                                        className="mt-2 w-full h-9 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                                    >
                                        <option value="true">Enabled (Test Mode)</option>
                                        <option value="false">Disabled (Production Mode)</option>
                                    </select>
                                    <p className="text-sm text-slate-600 mt-2">
                                        Enable test mode for development. Disable for live payments.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <Button
                            onClick={() => saveSettingsMutation.mutate()}
                            disabled={saveSettingsMutation.isPending || isLoading}
                            size="lg"
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                        >
                            {saveSettingsMutation.isPending ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5 mr-2" />
                                    Save Settings
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}