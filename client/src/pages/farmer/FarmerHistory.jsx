import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { History, Leaf, MapPin, IndianRupee, Clock, CheckCircle, Search, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import dayjs from 'dayjs';

const API = `${import.meta.env.VITE_API_URL}/api`;
const getAuthHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const FarmerHistory = () => {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [historyRecords, setHistoryRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const [procurementsRes, paymentsRes, tokensRes] = await Promise.all([
          axios.get(`${API}/procurements`, { headers: getAuthHeader() }),
          axios.get(`${API}/payments/my`, { headers: getAuthHeader() }),
          axios.get(`${API}/tokens/my`, { headers: getAuthHeader() }),
        ]);

        // All procurements (including in-progress, completed, failed)
        const procurements = procurementsRes.data.map(proc => {
          const payment = paymentsRes.data.find(pay => pay.procurement === proc._id);
          return {
            _id: proc._id,
            isToken: false,
            crop: proc.crop,
            center: proc.center,
            acceptedQuantity: proc.acceptedQuantity,
            pricePerUnit: proc.pricePerUnit,
            totalAmount: proc.totalAmount,
            procurementStatus: proc.procurementStatus || 'IN_PROGRESS',
            createdAt: proc.createdAt,
            completedAt: proc.completedAt,
            payment,
          };
        });

        // Map tokens that don't have a procurement created yet (ongoing sales process)
        const procurementTokenIds = procurementsRes.data.map(p => p.token);
        const activeTokens = tokensRes.data
          .filter(t => !procurementTokenIds.includes(t._id) && t.status !== 'CANCELLED')
          .map(tok => ({
            _id: tok._id,
            isToken: true,
            crop: tok.crop,
            center: tok.center,
            acceptedQuantity: tok.quantity,
            pricePerUnit: null,
            totalAmount: null,
            procurementStatus: tok.status, // BOOKED, IN_VERIFICATION, IN_PROCUREMENT, etc.
            createdAt: tok.createdAt,
            tokenNumber: tok.tokenNumber,
            queuePosition: tok.queuePosition,
            payment: null,
          }));

        // Merge both active tokens and procurements
        const merged = [...procurements, ...activeTokens];

        // Sort by most recent
        merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setHistoryRecords(merged);
      } catch (err) {
        setError(t('common.error') || 'Failed to load history');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [t]);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': case 'PAID': return 'bg-green-100 text-green-700';
      case 'PENDING': case 'PROCESSING': case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-800';
      case 'BOOKED': case 'WAITING': case 'CALLED': case 'IN_VERIFICATION': case 'IN_PROCUREMENT': return 'bg-blue-100 text-blue-700';
      case 'FAILED': case 'REJECTED': case 'CANCELLED': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat(language === 'en' ? 'en-IN' : 'en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="text-gray-400 text-sm mt-3">{t('common.loading') || 'Loading...'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-primary-100 p-3 rounded-full text-primary-700">
          <History className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('history.title') || 'Sales History'}</h1>
          <p className="text-gray-500 text-sm">{t('history.subtitle') || 'Your previous procurement transactions'}</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200">
          {error}
        </div>
      )}

      {historyRecords.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-dashed border-gray-200 p-10 text-center flex flex-col items-center">
          <div className="bg-gray-50 p-4 rounded-full mb-4">
            <History className="h-10 w-10 text-gray-300" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-1">{t('history.empty') || 'No sales yet'}</h2>
          <p className="text-gray-500 mb-6">{t('history.emptyDesc') || 'You haven\'t completed any procurement transactions yet.'}</p>
          <Link to="/centres" className="bg-primary-700 hover:bg-primary-800 text-white px-6 py-3 rounded-full font-bold transition shadow-sm">
            {t('history.findCentreBtn') || 'Find a Procurement Centre'}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {historyRecords.map((record) => {
            const isExpanded = expandedId === record._id;
            return (
              <div key={record._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
                <div 
                  className="p-5 cursor-pointer flex flex-col md:flex-row gap-4 md:items-center justify-between"
                  onClick={() => toggleExpand(record._id)}
                >
                  <div className="flex gap-4 items-center">
                    <div className="bg-primary-50 p-3 rounded-xl border border-primary-100 flex-shrink-0">
                      <Leaf className="h-8 w-8 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{record.crop?.name || 'Unknown Crop'}</h3>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {dayjs(record.completedAt || record.createdAt).format('DD MMM YYYY')}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {record.center?.name || 'Unknown Centre'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:gap-8 border-t md:border-t-0 pt-3 md:pt-0 mt-3 md:mt-0">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">{t('history.acceptedQuantity') || 'Quantity'}</p>
                      <p className="font-semibold text-gray-900">{record.acceptedQuantity} {record.crop?.unit || 'kg'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">{t('history.totalAmount') || 'Amount'}</p>
                      <p className="font-bold text-lg text-secondary-600">{formatCurrency(record.totalAmount)}</p>
                    </div>
                    <div className="text-gray-400">
                      {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/50">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">{t('history.price') || 'Price'}</p>
                        <p className="font-medium text-gray-900">{formatCurrency(record.pricePerUnit)} / {record.crop?.unit || 'kg'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">{t('history.procurementStatus') || 'Procurement'}</p>
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${getStatusColor(record.procurementStatus)}`}>
                          {t(`status.${record.procurementStatus}`) || record.procurementStatus}
                        </span>
                      </div>
                      {record.payment && (
                        <>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">{t('history.paymentStatus') || 'Payment'}</p>
                            <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${getStatusColor(record.payment.status)}`}>
                              {t(`status.${record.payment.status}`) || record.payment.status}
                            </span>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">{t('history.expectedDate') || 'Payment Date'}</p>
                            <p className="font-medium text-gray-900">
                              {record.payment.paidAt ? dayjs(record.payment.paidAt).format('DD MMM YYYY') : dayjs(record.payment.expectedPaymentDate).format('DD MMM YYYY')}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                    
                    {record.payment?.transactionId && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 bg-white p-3 rounded-xl border border-gray-100">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>{t('history.transactionId') || 'Transaction ID'}: <strong>{record.payment.transactionId}</strong></span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FarmerHistory;
