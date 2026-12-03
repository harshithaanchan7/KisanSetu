import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Clock, Users, Phone, CheckCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const CenterDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [center, setCenter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/centres/${id}`);
        setCenter(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) return <div className="text-center py-20 text-gray-500">{t('centres.detailsTitle')}</div>;
  if (!center) return <div className="text-center py-20 text-red-500">{t('centres.notFound')}</div>;

  const statusColors = {
    OPEN: 'bg-green-100 text-green-700',
    BUSY: 'bg-yellow-100 text-yellow-700',
    FULL: 'bg-orange-100 text-orange-700',
    CLOSED: 'bg-red-100 text-red-700',
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className={`h-2 ${center.status === 'OPEN' ? 'bg-green-500' : center.status === 'BUSY' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{center.name}</h1>
              <p className="text-gray-500 text-sm">{t('centres.code')} {center.code}</p>
            </div>
            <span className={`px-3 py-1.5 rounded-lg text-sm font-bold ${statusColors[center.status] || 'bg-gray-100 text-gray-700'}`}>
              {center.status === 'OPEN' ? t('common.open') : center.status === 'BUSY' ? t('common.busy') : center.status === 'FULL' ? t('common.full') : t('common.closed')}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold mb-1">{t('centres.location')}</p>
                  <p className="text-gray-700">{center.address}, {center.village}</p>
                  <p className="text-gray-700">{center.district}, {center.state}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold mb-1">{t('centres.timings')}</p>
                  <p className="text-gray-700">{center.openingTime} – {center.closingTime}</p>
                </div>
              </div>
              {center.contactPhone && (
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-semibold mb-1">{t('centres.contact')}</p>
                    <p className="text-gray-700">{center.contactPhone}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold mb-1">{t('centres.queueStatus')}</p>
                  <p className="text-gray-700"><strong>{center.currentQueueLength}</strong> {t('centres.farmersInQueue')}</p>
                  <p className="text-gray-500 text-sm">{t('centres.estWaitPrefix')} {center.currentQueueLength * center.averageProcessingTime} {t('common.mins')}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold mb-2">{t('centres.acceptedCrops')}</p>
                <div className="flex flex-wrap gap-2">
                  {center.cropsAccepted?.map(crop => (
                    <span key={crop._id} className="bg-primary-50 text-primary-700 border border-primary-200 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" /> {crop.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {user ? (
            <Link to={`/farmer/book-token?center=${center._id}`} className="w-full bg-primary-700 hover:bg-primary-800 text-white py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition">
              {t('centres.bookTokenHere')} <ArrowRight className="h-5 w-5" />
            </Link>
          ) : (
            <Link to="/login" className="w-full bg-primary-700 hover:bg-primary-800 text-white py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition">
              {t('centres.loginToBook')} <ArrowRight className="h-5 w-5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default CenterDetailPage;
