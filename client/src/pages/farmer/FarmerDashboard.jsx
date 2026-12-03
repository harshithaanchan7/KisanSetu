import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Leaf, TrendingUp, Clock, Users, CreditCard,
  CheckCircle, AlertTriangle, XCircle, ArrowRight,
  MapPin, Ticket, Edit3, Save, X, Map, Droplets, Mountain, ShieldCheck, History
} from 'lucide-react';

const API = `${import.meta.env.VITE_API_URL}/api`;
const getAuthHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const RecommendationBadge = ({ rec, t }) => {
  if (rec === 'GO') return (
    <div className="flex items-center gap-2 bg-green-100 text-green-700 border border-green-300 px-4 py-2 rounded-full font-bold text-sm">
      <CheckCircle className="h-4 w-4" /> {t('dashboard.recGo')}
    </div>
  );
  if (rec === 'WAIT') return (
    <div className="flex items-center gap-2 bg-yellow-100 text-yellow-700 border border-yellow-300 px-4 py-2 rounded-full font-bold text-sm">
      <AlertTriangle className="h-4 w-4" /> {t('dashboard.recWait')}
    </div>
  );
  return (
    <div className="flex items-center gap-2 bg-red-100 text-red-700 border border-red-300 px-4 py-2 rounded-full font-bold text-sm">
      <XCircle className="h-4 w-4" /> {t('dashboard.recAvoid')}
    </div>
  );
};

const TokenStatusStep = ({ label, active, done }) => (
  <div className={`flex flex-col items-center gap-1 ${done ? 'text-primary-600' : active ? 'text-secondary-600' : 'text-gray-300'}`}>
    <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center ${done ? 'bg-primary-600 border-primary-600 text-white' : active ? 'border-secondary-500' : 'border-gray-200'}`}>
      {done && <CheckCircle className="h-4 w-4" />}
    </div>
    <span className="text-xs font-medium text-center leading-tight">{label}</span>
  </div>
);

const FarmerDashboard = () => {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();
  const [centres, setCentres] = useState([]);
  const [activeToken, setActiveToken] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);

  // Land Details State
  const [isEditingLand, setIsEditingLand] = useState(false);
  const [landSaving, setLandSaving] = useState(false);
  const [landSuccess, setLandSuccess] = useState('');
  const [landError, setLandError] = useState('');

  const [landForm, setLandForm] = useState({
    landArea: '',
    landAreaUnit: 'Acres',
    surveyNumber: '',
    village: '',
    taluk: '',
    district: '',
    state: '',
    landOwnership: 'Owned',
    irrigationType: 'Borewell/Tube Well',
    soilType: 'Red',
    landAddress: '',
  });

  useEffect(() => {
    if (user) {
      setLandForm({
        landArea: user.landDetails?.landArea ?? '',
        landAreaUnit: user.landDetails?.landAreaUnit || 'Acres',
        surveyNumber: user.landDetails?.surveyNumber || '',
        village: user.landDetails?.village || user.village || '',
        taluk: user.landDetails?.taluk || '',
        district: user.landDetails?.district || user.district || '',
        state: user.landDetails?.state || user.state || '',
        landOwnership: user.landDetails?.landOwnership || 'Owned',
        irrigationType: user.landDetails?.irrigationType || 'Borewell/Tube Well',
        soilType: user.landDetails?.soilType || 'Red',
        landAddress: user.landDetails?.landAddress || '',
      });
    }
  }, [user]);

  const handleSaveLandDetails = async (e) => {
    e.preventDefault();
    setLandError('');
    setLandSuccess('');

    if (!landForm.landArea || Number(landForm.landArea) <= 0) {
      setLandError('Please enter a valid positive land area');
      return;
    }
    if (!landForm.surveyNumber.trim()) {
      setLandError('Survey number is required');
      return;
    }

    setLandSaving(true);
    try {
      const payload = {
        landArea: Number(landForm.landArea),
        landAreaUnit: landForm.landAreaUnit,
        surveyNumber: landForm.surveyNumber.trim(),
        village: landForm.village.trim(),
        taluk: landForm.taluk.trim(),
        district: landForm.district.trim(),
        state: landForm.state.trim(),
        landOwnership: landForm.landOwnership,
        irrigationType: landForm.irrigationType,
        soilType: landForm.soilType,
        landAddress: landForm.landAddress.trim(),
      };

      const { data } = await axios.put(`${API}/auth/me`, { landDetails: payload }, { headers: getAuthHeader() });
      if (updateUser) {
        updateUser(data);
      }
      setLandSuccess(t('landDetails.successMsg') || 'Land details successfully updated!');
      setIsEditingLand(false);
      setTimeout(() => setLandSuccess(''), 5000);
    } catch (err) {
      console.error(err);
      setLandError(err.response?.data?.message || t('landDetails.errorMsg') || 'Failed to update land details');
    } finally {
      setLandSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setLandError('');
    if (user) {
      setLandForm({
        landArea: user.landDetails?.landArea ?? '',
        landAreaUnit: user.landDetails?.landAreaUnit || 'Acres',
        surveyNumber: user.landDetails?.surveyNumber || '',
        village: user.landDetails?.village || user.village || '',
        taluk: user.landDetails?.taluk || '',
        district: user.landDetails?.district || user.district || '',
        state: user.landDetails?.state || user.state || '',
        landOwnership: user.landDetails?.landOwnership || 'Owned',
        irrigationType: user.landDetails?.irrigationType || 'Borewell/Tube Well',
        soilType: user.landDetails?.soilType || 'Red',
        landAddress: user.landDetails?.landAddress || '',
      });
    }
    setIsEditingLand(false);
  };

  const hasLandDetails = !!(user?.landDetails && (user.landDetails.landArea || user.landDetails.surveyNumber));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [centresRes, tokensRes] = await Promise.all([
          axios.get(`${API}/centres`),
          axios.get(`${API}/tokens/my`, { headers: getAuthHeader() }),
        ]);
        setCentres(centresRes.data.slice(0, 3));

        const active = tokensRes.data.find(t =>
          ['BOOKED', 'WAITING', 'CALLED', 'IN_VERIFICATION', 'IN_PROCUREMENT'].includes(t.status)
        );
        setActiveToken(active || null);

        // Fetch recommendation for first open centre
        const openCentre = centresRes.data.find(c => c.status === 'OPEN');
        if (openCentre && openCentre.cropsAccepted?.length > 0) {
          const recRes = await axios.get(
            `${API}/tokens/recommendation?centerId=${openCentre._id}&cropId=${openCentre.cropsAccepted[0]._id}`
          );
          setRecommendation({ ...recRes.data, centreName: openCentre.name });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const tokenSteps = ['BOOKED', 'WAITING', 'IN_VERIFICATION', 'IN_PROCUREMENT', 'COMPLETED'];

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      <p className="text-gray-400 text-sm mt-3">{t('common.loading')}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            <span className="text-primary-600">{t('dashboard.greeting')}</span> 🌾
          </h1>
          <p className="text-gray-600 mt-1">{t('dashboard.welcomeBack')} <strong>{user?.name}</strong></p>
        </div>
        <Link to="/farmer/book-token" className="bg-primary-700 hover:bg-primary-800 text-white px-5 py-2.5 rounded-full font-bold text-sm transition flex items-center gap-2 shadow-sm">
          <Ticket className="h-4 w-4" /> {t('dashboard.bookToken')}
        </Link>
      </div>

      {/* Smart Recommendation Card */}
      {recommendation && (
        <div className={`rounded-2xl p-6 border ${recommendation.recommendation === 'GO' ? 'bg-green-50 border-green-200' : recommendation.recommendation === 'WAIT' ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-100'}`}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">{t('dashboard.smartRecommendation')}</p>
              <h2 className="text-xl font-bold text-gray-900">{recommendation.centreName}</h2>
            </div>
            <RecommendationBadge rec={recommendation.recommendation} t={t} />
          </div>
          <div className="mb-4">
            <div className="bg-white rounded-xl p-3 shadow-sm">
              <p className="text-xs text-gray-400 mb-1">{t('dashboard.estWaitTime')}</p>
              <p className="text-2xl font-bold text-gray-900">{recommendation.estimatedWaitMinutes} <span className="text-sm font-normal text-gray-500">{t('common.mins')}</span></p>
            </div>
          </div>
          <div className="space-y-1">
            {recommendation.reasons?.map((r, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                <CheckCircle className="h-4 w-4 text-primary-600 shrink-0" />
                <span>{r}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Token */}
      {activeToken ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">{t('dashboard.activeToken')}</h2>
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-3xl font-extrabold text-primary-700">{activeToken.tokenNumber}</p>
              <p className="text-gray-500 mt-1">{activeToken.center?.name}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 mb-1">{t('dashboard.queuePosition')}</p>
              <p className="text-4xl font-extrabold text-secondary-500"># {activeToken.queuePosition}</p>
              <p className="text-xs text-gray-500 mt-1">~{activeToken.estimatedWaitMinutes} {t('common.mins')}</p>
            </div>
          </div>

          {/* Status Steps */}
          <div className="relative flex justify-between mb-2">
            <div className="absolute top-3 left-0 right-0 h-0.5 bg-gray-200 z-0"></div>
            {tokenSteps.map((step, idx) => (
              <TokenStatusStep
                key={step}
                label={t(`dashboard.steps.${step}`) || step.replace('_', ' ')}
                done={tokenSteps.indexOf(activeToken.status) > idx}
                active={activeToken.status === step}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-dashed border-gray-200 p-8 text-center">
          <Ticket className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">{t('dashboard.noActiveToken')}</p>
          <p className="text-sm text-gray-400 mb-4">{t('dashboard.noActiveTokenDesc')}</p>
          <Link to="/farmer/book-token" className="inline-flex items-center gap-2 bg-primary-700 text-white px-6 py-2.5 rounded-full font-semibold text-sm transition hover:bg-primary-800">
            {t('dashboard.bookToken')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Farmer Land Details Card */}
      <div id="land-details" className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 scroll-mt-20">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <Map className="h-5 w-5 text-primary-600" />
              <h2 className="text-lg font-bold text-gray-900">{t('landDetails.title')}</h2>
              {hasLandDetails && (
                <span className="bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" /> {user?.landDetails?.landOwnership || 'Owned'}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-0.5">{t('landDetails.subtitle')}</p>
          </div>
          {!isEditingLand && (
            <button
              onClick={() => setIsEditingLand(true)}
              className="bg-primary-50 hover:bg-primary-100 text-primary-700 px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5"
            >
              <Edit3 className="h-4 w-4" /> {t('landDetails.editBtn')}
            </button>
          )}
        </div>

        {landSuccess && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{landSuccess}</span>
          </div>
        )}

        {landError && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{landError}</span>
          </div>
        )}

        {!isEditingLand ? (
          hasLandDetails ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                  <p className="text-xs text-gray-400 font-medium mb-1">{t('landDetails.landArea')}</p>
                  <p className="text-lg font-bold text-gray-900">
                    {user?.landDetails?.landArea} <span className="text-xs font-normal text-gray-500">{t(`landDetails.unitOptions.${user?.landDetails?.landAreaUnit}`) || user?.landDetails?.landAreaUnit}</span>
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                  <p className="text-xs text-gray-400 font-medium mb-1">{t('landDetails.surveyNumber')}</p>
                  <p className="text-lg font-bold text-primary-700">{user?.landDetails?.surveyNumber || t('landDetails.notSpecified')}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                  <p className="text-xs text-gray-400 font-medium mb-1">{t('landDetails.irrigationType')}</p>
                  <p className="text-sm font-semibold text-gray-800 flex items-center gap-1 mt-0.5">
                    <Droplets className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                    {t(`landDetails.irrigationOptions.${user?.landDetails?.irrigationType}`) || user?.landDetails?.irrigationType || t('landDetails.notSpecified')}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                  <p className="text-xs text-gray-400 font-medium mb-1">{t('landDetails.soilType')}</p>
                  <p className="text-sm font-semibold text-gray-800 flex items-center gap-1 mt-0.5">
                    <Mountain className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    {t(`landDetails.soilOptions.${user?.landDetails?.soilType}`) || user?.landDetails?.soilType || t('landDetails.notSpecified')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm pt-1">
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                  <span>
                    <strong>{t('landDetails.village')}:</strong> {user?.landDetails?.village || user?.village || '—'},{' '}
                    <strong>{t('landDetails.taluk')}:</strong> {user?.landDetails?.taluk || '—'},{' '}
                    <strong>{t('landDetails.district')}:</strong> {user?.landDetails?.district || user?.district || '—'}
                  </span>
                </div>
                {user?.landDetails?.landAddress && (
                  <div className="text-gray-500 text-xs md:text-right">
                    <span>{user?.landDetails?.landAddress}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-6 border border-dashed border-gray-200 rounded-xl p-6 bg-gray-50/50">
              <Map className="h-8 w-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-600 font-medium mb-1">{t('landDetails.noLandDetails')}</p>
              <button
                onClick={() => setIsEditingLand(true)}
                className="mt-2 bg-primary-700 hover:bg-primary-800 text-white px-5 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5"
              >
                <Edit3 className="h-3.5 w-3.5" /> {t('landDetails.editBtn')}
              </button>
            </div>
          )
        ) : (
          /* Edit Mode Form */
          <form onSubmit={handleSaveLandDetails} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.landArea')} *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={landForm.landArea}
                  onChange={e => setLandForm(f => ({ ...f, landArea: e.target.value }))}
                  placeholder="e.g. 4.5"
                  required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.landAreaUnit')}</label>
                <select
                  value={landForm.landAreaUnit}
                  onChange={e => setLandForm(f => ({ ...f, landAreaUnit: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                >
                  <option value="Acres">{t('landDetails.unitOptions.Acres')}</option>
                  <option value="Guntas">{t('landDetails.unitOptions.Guntas')}</option>
                  <option value="Hectares">{t('landDetails.unitOptions.Hectares')}</option>
                  <option value="Bigha">{t('landDetails.unitOptions.Bigha')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.surveyNumber')} *</label>
                <input
                  type="text"
                  value={landForm.surveyNumber}
                  onChange={e => setLandForm(f => ({ ...f, surveyNumber: e.target.value }))}
                  placeholder="e.g. 142/2A"
                  required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.village')}</label>
                <input
                  type="text"
                  value={landForm.village}
                  onChange={e => setLandForm(f => ({ ...f, village: e.target.value }))}
                  placeholder="e.g. Doddaballapur"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.taluk')}</label>
                <input
                  type="text"
                  value={landForm.taluk}
                  onChange={e => setLandForm(f => ({ ...f, taluk: e.target.value }))}
                  placeholder="e.g. Doddaballapur"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.district')}</label>
                <input
                  type="text"
                  value={landForm.district}
                  onChange={e => setLandForm(f => ({ ...f, district: e.target.value }))}
                  placeholder="e.g. Bengaluru Rural"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.ownership')}</label>
                <select
                  value={landForm.landOwnership}
                  onChange={e => setLandForm(f => ({ ...f, landOwnership: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                >
                  <option value="Owned">{t('landDetails.ownershipOptions.Owned')}</option>
                  <option value="Leased">{t('landDetails.ownershipOptions.Leased')}</option>
                  <option value="Shared">{t('landDetails.ownershipOptions.Shared')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.irrigationType')}</label>
                <select
                  value={landForm.irrigationType}
                  onChange={e => setLandForm(f => ({ ...f, irrigationType: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                >
                  <option value="Borewell/Tube Well">{t('landDetails.irrigationOptions.Borewell/Tube Well')}</option>
                  <option value="Canal">{t('landDetails.irrigationOptions.Canal')}</option>
                  <option value="Rainfed">{t('landDetails.irrigationOptions.Rainfed')}</option>
                  <option value="Drip/Sprinkler">{t('landDetails.irrigationOptions.Drip/Sprinkler')}</option>
                  <option value="None">{t('landDetails.irrigationOptions.None')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.soilType')}</label>
                <select
                  value={landForm.soilType}
                  onChange={e => setLandForm(f => ({ ...f, soilType: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                >
                  <option value="Red">{t('landDetails.soilOptions.Red')}</option>
                  <option value="Black">{t('landDetails.soilOptions.Black')}</option>
                  <option value="Alluvial">{t('landDetails.soilOptions.Alluvial')}</option>
                  <option value="Clay">{t('landDetails.soilOptions.Clay')}</option>
                  <option value="Sandy">{t('landDetails.soilOptions.Sandy')}</option>
                  <option value="Loamy">{t('landDetails.soilOptions.Loamy')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">{t('landDetails.landAddress')}</label>
              <input
                type="text"
                value={landForm.landAddress}
                onChange={e => setLandForm(f => ({ ...f, landAddress: e.target.value }))}
                placeholder="e.g. Survey 142/2A, Near Old Temple, Doddaballapur"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={landSaving}
                className="bg-primary-700 hover:bg-primary-800 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-60 flex items-center gap-2 shadow-sm"
              >
                <Save className="h-4 w-4" />
                {landSaving ? t('landDetails.savingBtn') : t('landDetails.saveBtn')}
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={landSaving}
                className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-5 py-2.5 rounded-xl font-semibold text-sm transition flex items-center gap-1"
              >
                <X className="h-4 w-4" /> {t('landDetails.cancelBtn')}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Nearby Centres */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-900">{t('dashboard.nearbyCentres')}</h2>
          <Link to="/centres" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
            {t('dashboard.seeAll')} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="space-y-3">
          {centres.map(c => (
            <div key={c._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span className="font-semibold text-gray-900">{c.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded font-bold ${c.status === 'OPEN' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {c.status === 'OPEN' ? t('common.open') : c.status === 'BUSY' ? t('common.busy') : c.status === 'FULL' ? t('common.full') : t('common.closed')}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500 ml-6">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {c.currentQueueLength} {t('dashboard.waitingCount')}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> ~{c.currentQueueLength * c.averageProcessingTime} {t('common.min')}</span>
                </div>
              </div>
              <Link to={`/farmer/book-token?center=${c._id}`} className="bg-primary-50 hover:bg-primary-100 text-primary-700 px-4 py-2 rounded-lg font-semibold text-sm transition">
                {t('dashboard.book')}
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { icon: <Ticket className="h-6 w-6 text-primary-600" />, label: t('dashboard.myTokens'), to: '/farmer/tokens' },
          { icon: <CreditCard className="h-6 w-6 text-secondary-500" />, label: t('dashboard.myPayments'), to: '/farmer/payments' },
          { icon: <History className="h-6 w-6 text-amber-700" />, label: t('dashboard.myHistory') || 'Sales History', to: '/farmer/history' },
          {
            icon: <Map className="h-6 w-6 text-emerald-600" />,
            label: t('landDetails.title'),
            to: '#land-details',
            onClick: () => {
              setIsEditingLand(true);
              document.getElementById('land-details')?.scrollIntoView({ behavior: 'smooth' });
            }
          },
        ].map(item => (
          <Link
            key={item.label}
            to={item.to}
            onClick={item.onClick}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4 hover:shadow-md transition"
          >
            <div className="bg-gray-50 p-3 rounded-full">{item.icon}</div>
            <span className="font-semibold text-gray-800">{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default FarmerDashboard;
