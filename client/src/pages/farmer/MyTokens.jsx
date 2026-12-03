import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Clock, MapPin, Leaf, CheckCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const API = `${import.meta.env.VITE_API_URL}/api`;
const getAuthHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const statusColors = {
  BOOKED: 'bg-blue-100 text-blue-700',
  WAITING: 'bg-yellow-100 text-yellow-700',
  CALLED: 'bg-orange-100 text-orange-700',
  IN_VERIFICATION: 'bg-purple-100 text-purple-700',
  IN_PROCUREMENT: 'bg-indigo-100 text-indigo-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  NO_SHOW: 'bg-gray-100 text-gray-700',
};

const MyTokens = () => {
  const { t } = useLanguage();
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/tokens/my`, { headers: getAuthHeader() })
      .then(r => setTokens(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-20 text-gray-400">{t('myTokens.loading')}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('myTokens.title')}</h1>
      <p className="text-gray-500 mb-8">{t('myTokens.subtitle')}</p>

      <div className="space-y-4">
        {tokens.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center">
            <p className="text-gray-400">{t('myTokens.empty')}</p>
          </div>
        )}
        {tokens.map(tokenItem => (
          <div key={tokenItem._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-2xl font-extrabold text-primary-700">{tokenItem.tokenNumber}</p>
                <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                  <MapPin className="h-3 w-3" /> {tokenItem.center?.name}
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColors[tokenItem.status] || 'bg-gray-100 text-gray-700'}`}>
                {t(`myTokens.statuses.${tokenItem.status}`) || tokenItem.status.replace('_', ' ')}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-gray-400 text-xs mb-1">{t('myTokens.crop')}</p>
                <p className="font-semibold text-gray-900 flex items-center gap-1"><Leaf className="h-3 w-3 text-primary-500" /> {tokenItem.crop?.name}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-gray-400 text-xs mb-1">{t('myTokens.queueHash')}</p>
                <p className="font-bold text-xl text-secondary-600">{tokenItem.queuePosition || '--'}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-gray-400 text-xs mb-1">{t('myTokens.wait')}</p>
                <p className="font-semibold text-gray-900">{tokenItem.estimatedWaitMinutes || '--'} {t('common.min')}</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {t('myTokens.bookedOn')} {new Date(tokenItem.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyTokens;
