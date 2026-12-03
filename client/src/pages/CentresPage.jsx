import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Clock, Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const CentresPage = () => {
  const { t } = useLanguage();
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCentres = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/centres`);
        setCentres(data);
      } catch (error) {
        console.error('Failed to fetch centres', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCentres();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-gray-500">{t('centres.loading')}</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('centres.title')}</h1>
        <p className="text-gray-600">{t('centres.subtitle')}</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {centres.map(center => (
          <div key={center._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
            <div className={`h-2 ${center.status === 'OPEN' ? 'bg-green-500' : center.status === 'BUSY' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{center.name}</h3>
                <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                  center.status === 'OPEN' ? 'bg-green-100 text-green-700' : 
                  center.status === 'BUSY' ? 'bg-yellow-100 text-yellow-700' : 
                  'bg-red-100 text-red-700'
                }`}>
                  {center.status === 'OPEN' ? t('common.open') : center.status === 'BUSY' ? t('common.busy') : center.status === 'FULL' ? t('common.full') : t('common.closed')}
                </span>
              </div>
              
              <div className="space-y-3 mb-6 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span className="truncate">{center.village}, {center.district}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-400" />
                  <span>{t('centres.queue')} <strong className="text-gray-900">{center.currentQueueLength} {t('centres.farmersWaiting')}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span>{t('centres.waitTime')} <strong className="text-gray-900">{center.currentQueueLength * center.averageProcessingTime} {t('common.mins')}</strong></span>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-xs text-gray-500 mb-2 uppercase font-semibold tracking-wider">{t('centres.acceptedCrops')}</p>
                <div className="flex flex-wrap gap-2">
                  {center.cropsAccepted?.map(crop => (
                    <span key={crop._id} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                      {crop.name}
                    </span>
                  ))}
                  {(!center.cropsAccepted || center.cropsAccepted.length === 0) && (
                    <span className="text-xs text-gray-400 italic">{t('centres.infoUnavailable')}</span>
                  )}
                </div>
              </div>

              <Link to={`/centres/${center._id}`} className="w-full bg-primary-50 hover:bg-primary-100 text-primary-700 font-medium py-3 rounded-xl flex items-center justify-center gap-2 transition">
                {t('centres.viewDetails')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
        {centres.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-gray-100">
            <p className="text-gray-500">{t('centres.empty')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CentresPage;
