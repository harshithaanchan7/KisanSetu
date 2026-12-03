import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, CheckCircle, TrendingUp, Leaf } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex flex-col gap-16 pb-12">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden bg-primary-700 text-white shadow-xl">
        <div className="absolute inset-0 opacity-20 bg-[url('/farmer_crop_hero.jpg')] bg-cover bg-center"></div>
        <div className="relative z-10 px-6 py-20 md:py-32 md:px-16 flex flex-col items-center text-center max-w-4xl mx-auto">
          <div className="animate-float mb-4">
             <Leaf className="h-16 w-16 text-secondary-500 drop-shadow-md animate-sway" />
          </div>
          <span className="bg-primary-600 text-primary-50 px-4 py-1 rounded-full text-sm font-semibold mb-6 shadow-sm border border-primary-500">Government of India Initiative</span>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Smart Procurement. <br/><span className="text-secondary-500">Less Waiting.</span> More Transparency.
          </h1>
          <p className="text-lg md:text-xl text-primary-100 mb-10 max-w-2xl">
            A digital platform connecting farmers with procurement centres through real-time schedules, digital tokens, queue tracking and transparent payment status.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link to="/login" className="bg-secondary-500 hover:bg-secondary-600 text-white px-8 py-4 rounded-full font-bold text-lg transition shadow-lg transform hover:-translate-y-1">
              Get Started
            </Link>
            <Link to="/centres" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-8 py-4 rounded-full font-bold text-lg transition border border-white/30">
              View Procurement Centres
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">How KisanSetu Works</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">Our transparent 4-step process ensures you spend less time waiting in queues and more time on your farm.</p>
        </div>

        <div className="grid md:grid-cols-4 gap-8">
          {[
            { icon: <MapPin className="h-8 w-8 text-primary-600" />, title: 'Find a Centre', desc: 'Locate nearby open procurement centres accepting your crop.' },
            { icon: <Clock className="h-8 w-8 text-secondary-500" />, title: 'Book a Token', desc: 'Get a digital token and check your real-time estimated wait time.' },
            { icon: <CheckCircle className="h-8 w-8 text-green-600" />, title: 'Transparent Process', desc: 'Quality checks and weighing done transparently.' },
            { icon: <TrendingUp className="h-8 w-8 text-blue-600" />, title: 'Track Payment', desc: 'Track your payment processing status in real-time.' },
          ].map((feature, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="bg-gray-50 h-16 w-16 rounded-full flex items-center justify-center mb-6">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
