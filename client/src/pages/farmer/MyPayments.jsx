import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { CreditCard, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const API = `${import.meta.env.VITE_API_URL}/api`;
const getAuthHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const MyPayments = () => {
  const { t } = useLanguage();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/payments/my`, { headers: getAuthHeader() })
      .then(r => setPayments(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getStatusInfo = (status) => {
    switch (status) {
      case 'PENDING':
        return { label: t('myPayments.statuses.PENDING'), color: 'bg-gray-100 text-gray-700', icon: <Clock className="h-4 w-4" /> };
      case 'PROCESSING':
        return { label: t('myPayments.statuses.PROCESSING'), color: 'bg-blue-100 text-blue-700', icon: <AlertCircle className="h-4 w-4" /> };
      case 'PAID':
        return { label: t('myPayments.statuses.PAID'), color: 'bg-green-100 text-green-700', icon: <CheckCircle className="h-4 w-4" /> };
      case 'FAILED':
        return { label: t('myPayments.statuses.FAILED'), color: 'bg-red-100 text-red-700', icon: <AlertCircle className="h-4 w-4" /> };
      default:
        return { label: status, color: 'bg-gray-100 text-gray-700', icon: <Clock className="h-4 w-4" /> };
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-400">{t('myPayments.loading')}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('myPayments.title')}</h1>
      <p className="text-gray-500 mb-8">{t('myPayments.subtitle')}</p>

      <div className="space-y-4">
        {payments.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center">
            <CreditCard className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">{t('myPayments.empty')}</p>
          </div>
        )}
        {payments.map(p => {
          const s = getStatusInfo(p.status);
          return (
            <div key={p._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-3xl font-extrabold text-gray-900">
                    ₹{p.amount?.toLocaleString('en-IN')}
                  </p>
                  {p.transactionId && <p className="text-sm text-gray-400 mt-1">{t('myPayments.txn')} {p.transactionId}</p>}
                </div>
                <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold ${s.color}`}>
                  {s.icon} {s.label}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {p.expectedPaymentDate && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-gray-400 text-xs mb-1">{t('myPayments.expectedBy')}</p>
                    <p className="font-semibold text-gray-900">
                      {new Date(p.expectedPaymentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                )}
                {p.paidAt && (
                  <div className="bg-green-50 rounded-lg p-3">
                    <p className="text-gray-400 text-xs mb-1">{t('myPayments.paidOn')}</p>
                    <p className="font-semibold text-green-800">
                      {new Date(p.paidAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                )}
              </div>
              {p.remarks && <p className="text-xs text-gray-400 mt-3 italic">"{p.remarks}"</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyPayments;
