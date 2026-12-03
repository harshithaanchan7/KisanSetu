
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Leaf, Phone, ShieldCheck } from 'lucide-react';

const LoginPage = () => {
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const getRoleRoute = (role) => {
    if (role === 'FARMER') return '/farmer/dashboard';
    if (role === 'CENTRE_STAFF') return '/staff/dashboard';
    if (role === 'ADMIN') return '/admin/dashboard';
    return '/';
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/send-otp`,
        { phone }
      );

      setMessage(data.message);
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(phone, otp);
      navigate(getRoleRoute(user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setError('');
    setLoading(true);

    try {
      const user = await demoLogin(role);
      navigate(getRoleRoute(user.role));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Demo login failed. Please run the seed script first.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center relative overflow-hidden rounded-3xl bg-primary-50/50">

      {/* Decorative animated elements */}
      <div className="absolute top-10 left-10 text-primary-200 animate-float hidden md:block">
        <Leaf className="h-32 w-32 opacity-30" />
      </div>

      <div className="absolute bottom-10 right-10 text-secondary-200 animate-sway hidden md:block">
        <Leaf className="h-40 w-40 opacity-20" />
      </div>

      <div className="w-full max-w-md relative z-10">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Leaf className="h-8 w-8 text-primary-600" />
            <span className="text-3xl font-extrabold text-primary-700">
              KisanSetu
            </span>
          </div>

          <p className="text-gray-500">
            Sign in to your farmer account
          </p>
        </div>

        {/* OTP Login Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-4">

          {step === 'phone' ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Mobile Number
                </label>

                <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500">
                  <span className="px-4 py-3 bg-gray-50 border-r border-gray-300 text-gray-600 font-medium">
                    +91
                  </span>

                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter 10-digit number"
                    maxLength={10}
                    required
                    className="flex-1 px-4 py-3 outline-none text-gray-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary-700 hover:bg-primary-800 text-white py-3 rounded-xl font-bold text-base transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <Phone className="h-4 w-4" />
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">

              {message && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  {message}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Enter OTP
                </label>

                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 4-digit OTP"
                  maxLength={4}
                  required
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-center text-2xl tracking-widest font-bold"
                />

                <p className="text-xs text-gray-500 mt-2 text-center">
                  In development mode, the OTP is <strong>1234</strong>
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary-700 hover:bg-primary-800 text-white py-3 rounded-xl font-bold text-base transition disabled:opacity-60"
              >
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>

              <button
                type="button"
                onClick={() => setStep('phone')}
                className="w-full text-gray-500 hover:text-gray-700 text-sm py-2 transition"
              >
                ← Change number
              </button>
            </form>
          )}

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Demo Login */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider text-center mb-4">
            Quick Demo Access
          </p>

          <div className="grid grid-cols-3 gap-3">
            {[
              {
                label: '👨‍🌾 Farmer',
                role: 'FARMER',
                color: 'bg-green-50 hover:bg-green-100 text-green-800 border-green-200'
              },
              {
                label: '🏢 Staff',
                role: 'CENTRE_STAFF',
                color: 'bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200'
              },
              {
                label: '⚙️ Admin',
                role: 'ADMIN',
                color: 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200'
              },
            ].map((item) => (
              <button
                key={item.role}
                onClick={() => handleDemoLogin(item.role)}
                disabled={loading}
                className={`${item.color} border rounded-xl py-3 px-2 text-xs font-bold transition disabled:opacity-60`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-gray-400 text-center mt-3">
            Demo accounts use seeded data
          </p>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
