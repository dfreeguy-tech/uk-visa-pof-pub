import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Calendar, Plane, Banknote } from 'lucide-react';
import { createPageUrl } from '../utils';

export default function Home() {
  const navigate = useNavigate();

  const services = [
    {
      title: 'Visas',
      description: 'Apply for visa services to your destination',
      icon: Plane,
      color: 'from-blue-600 to-indigo-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      onClick: () => navigate(createPageUrl('VisaApplication'))
    },
    {
      title: 'Proof of Funds (POF)',
      description: 'Get professional POF service for your visa application',
      icon: FileText,
      color: 'from-green-600 to-emerald-600',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
      onClick: () => navigate(createPageUrl('POFHome'))
    },
    {
      title: 'Free Consultation',
      description: 'Book a free consultation with our experts',
      icon: Calendar,
      color: 'from-purple-600 to-pink-600',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
      onClick: () => navigate(createPageUrl('Consultation'))
    },
    {
      title: 'Tuition Fee Payment',
      description: 'Seamlessly pay tuition fees for UK & Canada. No hidden charges, best rates',
      icon: Banknote,
      color: 'from-emerald-600 to-teal-600',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      onClick: () => navigate(createPageUrl('TuitionPaymentService'))
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-center max-w-4xl mx-auto">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69567f14bfe524d24795c459/14e6b830a_EasyRouteTravelsLogo-Copy.jpg"
              alt="Easy Route Travels"
              className="h-20 w-auto mx-auto mb-6 brightness-0 invert object-contain"
            />
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Easy Route Travels
              <span className="block text-blue-300 mt-2 text-3xl lg:text-4xl">Your Gateway to Global Opportunities</span>
            </h1>
            <p className="text-xl text-blue-100 leading-relaxed">
              Professional visa, travel, and consultation services
            </p>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-slate-800">Our Services</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <Card
                key={index}
                onClick={service.onClick}
                className={`border-none shadow-xl transition-all duration-300 ${
                  service.onClick 
                    ? 'cursor-pointer hover:shadow-2xl hover:-translate-y-2' 
                    : 'opacity-60 cursor-not-allowed'
                }`}
              >
                <CardHeader>
                  <div className={`w-16 h-16 ${service.bgColor} rounded-2xl flex items-center justify-center mb-4`}>
                    <IconComponent className={`w-8 h-8 ${service.iconColor}`} />
                  </div>
                  <CardTitle className="text-xl">{service.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">
                    {service.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 lg:p-12 text-white">
          <h2 className="text-3xl font-bold text-center mb-8">Why Choose Easy Route Travels?</h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">100+</div>
              <p className="text-blue-100">Successful Applications</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <p className="text-blue-100">Customer Support</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">100%</div>
              <p className="text-blue-100">Trusted Service</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}