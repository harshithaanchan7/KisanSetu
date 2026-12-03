import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, ChevronRight, Leaf } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const API = `${import.meta.env.VITE_API_URL}/api`;
const getAuthHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const BookToken = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [crops, setCrops] = useState([]);
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [bookedToken, setBookedToken] = useState(null);

  const steps = [
    t('bookToken.stepNames.0'),
    t('bookToken.stepNames.1'),
    t('bookToken.stepNames.2'),
    t('bookToken.stepNames.3'),
  ];

  const [form, setForm] = useState({
    crop: null,
    center: null,
    scheduledDate: '',
    scheduledTime: '09:00',
    quantity: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [cropsRes, centresRes] = await Promise.all([
          axios.get(`${API}/crops`),
          axios.get(`${API}/centres`),
        ]);
        setCrops(cropsRes.data);
        const available = centresRes.data.filter(c => c.status !== 'CLOSED');
        setCentres(available);

        // Pre-select center if passed in URL
        const centerId = searchParams.get('center');
        if (centerId) {
          const c = available.find(x => x._id === centerId);
          if (c) {
            setForm(f => ({ ...f, center: c }));
            setCurrentStep(2); // jump to date step
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleBook = async () => {
    setBooking(true);
    try {
      const { data } = await axios.post(`${API}/tokens`, {
        center: form.center._id,
        crop: form.crop._id,
        quantity: Number(form.quantity),
        scheduledDate: form.scheduledDate,
        scheduledTime: form.scheduledTime,
      }, { headers: getAuthHeader() });
      setBookedToken(data);
    } catch (err) {
      alert(err.response?.data?.message || t('bookToken.bookingFailed'));
    } finally {
      setBooking(false);
    }
  };

  if (bookedToken) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('bookToken.successTitle')}</h1>
          <p className="text-gray-500 mb-6">{t('bookToken.successSubtitle')}</p>
          <div className="bg-primary-50 rounded-xl p-6 mb-6">
            <p className="text-xs text-primary-600 uppercase font-bold tracking-wider mb-2">{t('bookToken.tokenNumber')}</p>
            <p className="text-4xl font-extrabold text-primary-700">{bookedToken.tokenNumber}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm text-left mb-8">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-400 text-xs mb-1">{t('bookToken.queuePosition')}</p>
              <p className="font-bold text-xl text-gray-900">#{bookedToken.queuePosition}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-400 text-xs mb-1">{t('bookToken.estWait')}</p>
              <p className="font-bold text-xl text-gray-900">{bookedToken.estimatedWaitMinutes} {t('common.min')}</p>
            </div>
          </div>
          <button onClick={() => navigate('/farmer/dashboard')} className="w-full bg-primary-700 hover:bg-primary-800 text-white py-3 rounded-xl font-bold transition">
            {t('bookToken.goToDashboard')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('bookToken.title')}</h1>
      <p className="text-gray-500 mb-8">{t('bookToken.subtitle')}</p>

      {/* Step Progress */}
      <div className="flex items-center gap-2 mb-8">
        {steps.map((s, idx) => (
          <React.Fragment key={idx}>
            <div className={`flex items-center gap-2 ${idx === currentStep ? 'text-primary-700' : idx < currentStep ? 'text-primary-500' : 'text-gray-300'}`}>
              <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${idx < currentStep ? 'bg-primary-600 border-primary-600 text-white' : idx === currentStep ? 'border-primary-600 text-primary-700' : 'border-gray-200'}`}>
                {idx < currentStep ? <CheckCircle className="h-4 w-4" /> : idx + 1}
              </div>
              <span className="text-xs font-medium hidden sm:block">{s}</span>
            </div>
            {idx < steps.length - 1 && <ChevronRight className="h-4 w-4 text-gray-300 flex-shrink-0" />}
          </React.Fragment>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {/* Step 0: Select Crop */}
        {currentStep === 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">{t('bookToken.step0Title')}</h2>
            {loading ? <p>{t('common.loading')}</p> : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {crops.filter(c => c.active).map(crop => (
                  <button
                    key={crop._id}
                    onClick={() => { setForm(f => ({ ...f, crop })); setCurrentStep(1); }}
                    className={`p-4 rounded-xl border-2 text-left transition ${form.crop?._id === crop._id ? 'border-primary-600 bg-primary-50' : 'border-gray-100 hover:border-primary-200'}`}
                  >
                    <Leaf className="h-5 w-5 text-primary-500 mb-2" />
                    <p className="font-semibold text-gray-900">{crop.name}</p>
                    {crop.localName && <p className="text-xs text-gray-400">{crop.localName}</p>}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 1: Select Centre */}
        {currentStep === 1 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">{t('bookToken.step1Title')}</h2>
            <div className="space-y-3">
              {centres.map(c => (
                <button key={c._id} onClick={() => { setForm(f => ({ ...f, center: c })); setCurrentStep(2); }}
                  className={`w-full p-4 rounded-xl border-2 text-left transition ${form.center?._id === c._id ? 'border-primary-600 bg-primary-50' : 'border-gray-100 hover:border-primary-200'}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-900">{c.name}</p>
                      <p className="text-sm text-gray-500">{c.village}, {c.district}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded font-bold ${c.status === 'OPEN' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {c.status === 'OPEN' ? t('common.open') : c.status === 'BUSY' ? t('common.busy') : c.status === 'FULL' ? t('common.full') : t('common.closed')}
                    </span>
                  </div>
                  <div className="flex gap-4 mt-2 text-xs text-gray-500">
                    <span>{t('bookToken.queueLabel')}: {c.currentQueueLength}</span>
                    <span>{t('bookToken.waitLabel')}: ~{c.currentQueueLength * c.averageProcessingTime} {t('common.min')}</span>
                  </div>
                </button>
              ))}
            </div>
            <button onClick={() => setCurrentStep(0)} className="mt-4 text-sm text-gray-500 hover:text-gray-700">{t('common.back')}</button>
          </div>
        )}

        {/* Step 2: Date & Quantity */}
        {currentStep === 2 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">{t('bookToken.step2Title')}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('bookToken.scheduledDate')}</label>
                <input type="date" value={form.scheduledDate} min={new Date().toISOString().split('T')[0]}
                  onChange={e => setForm(f => ({ ...f, scheduledDate: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('bookToken.preferredTime')}</label>
                <input type="time" value={form.scheduledTime}
                  onChange={e => setForm(f => ({ ...f, scheduledTime: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('bookToken.expectedQuantity')}</label>
                <input type="number" value={form.quantity} placeholder={t('bookToken.quantityPlaceholder')}
                  onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setCurrentStep(1)} className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl font-semibold">{t('common.back')}</button>
              <button onClick={() => setCurrentStep(3)} disabled={!form.scheduledDate || !form.quantity}
                className="flex-1 bg-primary-700 hover:bg-primary-800 text-white py-3 rounded-xl font-bold disabled:opacity-50">{t('bookToken.reviewBtn')}</button>
            </div>
          </div>
        )}

        {/* Step 3: Confirm */}
        {currentStep === 3 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-6">{t('bookToken.step3Title')}</h2>
            <div className="space-y-3 mb-8">
              {[
                { label: t('bookToken.summaryCrop'), value: form.crop?.name },
                { label: t('bookToken.summaryCentre'), value: form.center?.name },
                { label: t('bookToken.summaryDate'), value: form.scheduledDate },
                { label: t('bookToken.summaryTime'), value: form.scheduledTime },
                { label: t('bookToken.summaryQuantity'), value: `${form.quantity} ${t('common.kg')}` },
                { label: t('bookToken.summaryQueue'), value: `~${form.center?.currentQueueLength + 1} ${t('bookToken.positionSuffix')}` },
              ].map(r => (
                <div key={r.label} className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-500 text-sm">{r.label}</span>
                  <span className="font-semibold text-gray-900 text-sm">{r.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setCurrentStep(2)} className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl font-semibold">{t('common.back')}</button>
              <button onClick={handleBook} disabled={booking}
                className="flex-1 bg-primary-700 hover:bg-primary-800 text-white py-3 rounded-xl font-bold disabled:opacity-60">
                {booking ? t('bookToken.bookingBtn') : t('bookToken.confirmBtn')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookToken;
