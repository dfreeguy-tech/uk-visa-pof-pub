import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <Card className="border-2">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                        <CardTitle className="text-3xl">Privacy Policy</CardTitle>
                        <p className="text-slate-600 mt-2">Last updated: January 7, 2026</p>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-6">
                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">1. Introduction</h2>
                            <p className="text-slate-700 leading-relaxed">
                                Easy Route Travels ("we," "our," or "us") operates this UK Visa Proof of Funds application. 
                                This Privacy Policy explains how we collect, use, disclose, and safeguard your information 
                                when you use our service.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">2. Information We Collect</h2>
                            <h3 className="text-xl font-semibold text-slate-700">2.1 Personal Information</h3>
                            <p className="text-slate-700 leading-relaxed">We collect the following personal information:</p>
                            <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                                <li>Full name</li>
                                <li>Email address</li>
                                <li>Phone number</li>
                                <li>Visa application details (visa type, study location, course duration)</li>
                                <li>Financial information (tuition fees, deposits, maintenance fees)</li>
                                <li>Payment receipts</li>
                            </ul>
                            
                            <h3 className="text-xl font-semibold text-slate-700 mt-4">2.2 Automatically Collected Information</h3>
                            <p className="text-slate-700 leading-relaxed">
                                We may collect certain information automatically, including:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                                <li>Device information (device type, operating system)</li>
                                <li>Usage data (pages visited, time spent on pages)</li>
                                <li>IP address</li>
                            </ul>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">3. How We Use Your Information</h2>
                            <p className="text-slate-700 leading-relaxed">We use your information to:</p>
                            <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                                <li>Process your proof of funds applications</li>
                                <li>Calculate and provide accurate POF amounts</li>
                                <li>Communicate with you about your application status</li>
                                <li>Process payments and maintain financial records</li>
                                <li>Provide customer support</li>
                                <li>Improve our services and user experience</li>
                                <li>Comply with legal obligations</li>
                            </ul>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">4. Data Sharing and Disclosure</h2>
                            <p className="text-slate-700 leading-relaxed">
                                We do not sell, trade, or rent your personal information to third parties. 
                                We may share your information only in the following circumstances:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                                <li><strong>Service Providers:</strong> With trusted third-party service providers who assist us in operating our application</li>
                                <li><strong>Legal Requirements:</strong> When required by law, court order, or governmental regulation</li>
                                <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
                                <li><strong>With Your Consent:</strong> When you explicitly consent to share information</li>
                            </ul>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">5. Data Security</h2>
                            <p className="text-slate-700 leading-relaxed">
                                We implement appropriate technical and organizational security measures to protect your 
                                personal information against unauthorized access, alteration, disclosure, or destruction. 
                                However, no method of transmission over the internet or electronic storage is 100% secure, 
                                and we cannot guarantee absolute security.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">6. Data Retention</h2>
                            <p className="text-slate-700 leading-relaxed">
                                We retain your personal information for as long as necessary to fulfill the purposes outlined 
                                in this Privacy Policy, unless a longer retention period is required or permitted by law. 
                                When your information is no longer needed, we will securely delete or anonymize it.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">7. Your Rights</h2>
                            <p className="text-slate-700 leading-relaxed">You have the right to:</p>
                            <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                                <li>Access your personal information</li>
                                <li>Request correction of inaccurate information</li>
                                <li>Request deletion of your information</li>
                                <li>Object to processing of your information</li>
                                <li>Request transfer of your information</li>
                                <li>Withdraw consent at any time</li>
                            </ul>
                            <p className="text-slate-700 leading-relaxed mt-3">
                                To exercise these rights, please contact us at info@easyroutetravels.com
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">8. Children's Privacy</h2>
                            <p className="text-slate-700 leading-relaxed">
                                Our service is not intended for children under the age of 18. We do not knowingly collect 
                                personal information from children under 18. If you are a parent or guardian and believe 
                                your child has provided us with personal information, please contact us.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">9. Third-Party Services</h2>
                            <p className="text-slate-700 leading-relaxed">
                                Our application may contain links to third-party websites or services. We are not responsible 
                                for the privacy practices of these third parties. We encourage you to review their privacy 
                                policies before providing any personal information.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">10. International Data Transfers</h2>
                            <p className="text-slate-700 leading-relaxed">
                                Your information may be transferred to and processed in countries other than your country of 
                                residence. These countries may have different data protection laws. By using our service, 
                                you consent to such transfers.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">11. Changes to This Privacy Policy</h2>
                            <p className="text-slate-700 leading-relaxed">
                                We may update this Privacy Policy from time to time. We will notify you of any changes by 
                                posting the new Privacy Policy on this page and updating the "Last updated" date. You are 
                                advised to review this Privacy Policy periodically for any changes.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">12. Contact Us</h2>
                            <p className="text-slate-700 leading-relaxed">
                                If you have any questions about this Privacy Policy, please contact us:
                            </p>
                            <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                                <p className="text-slate-700"><strong>Email:</strong> info@easyroutetravels.com</p>
                                <p className="text-slate-700"><strong>Phone:</strong> +2348135142834; +447881829706</p>
                                <p className="text-slate-700"><strong>Hours:</strong> Monday-Friday, 9:00 AM - 6:00 PM</p>
                            </div>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-2xl font-semibold text-slate-800">13. Google Play Compliance</h2>
                            <p className="text-slate-700 leading-relaxed">
                                This application complies with Google Play's privacy and data handling requirements. 
                                We are transparent about our data collection, use, and sharing practices. We implement 
                                security measures to protect user data and respect user privacy rights.
                            </p>
                        </section>

                        <div className="bg-slate-100 rounded-lg p-6 mt-8">
                            <p className="text-slate-600 text-sm leading-relaxed">
                                By using Easy Route Travels' UK Visa Proof of Funds application, you acknowledge that you 
                                have read and understood this Privacy Policy and agree to its terms.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}