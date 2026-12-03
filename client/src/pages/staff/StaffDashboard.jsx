import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, CheckCircle, Clock, AlertTriangle, XCircle, Loader, CreditCard, DollarSign, Check, X } from 'lucide-react';

const API = `${import.meta.env.VITE_API_URL}/api`;
const getAuthHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const STATUS_ACTIONS = {
  BOOKED: ['WAITING', 'CANCELLED'],
  WAITING: ['CALLED', 'NO_SHOW'],
  CALLED: ['IN_VERIFICATION'],
  IN_VERIFICATION: ['IN_PROCUREMENT', 'BOOKED'],
  IN_PROCUREMENT: ['COMPLETED'],
};

const statusColors = {
  BOOKED: 'bg-blue-100 text-blue-700',
  WAITING: 'bg-yellow-100 text-yellow-700',
  CALLED: 'bg-orange-100 text-orange-700',
  IN_VERIFICATION: 'bg-purple-100 text-purple-700',
  IN_PROCUREMENT: 'bg-indigo-100 text-indigo-700',
  COMPLETED: 'bg-green-100 text-green-700',
  NO_SHOW: 'bg-gray-100 text-gray-500',
  CANCELLED: 'bg-red-100 text-red-600',
};

const StaffDashboard = () => {
  const [activeTab, setActiveTab] = useState('queue'); // 'queue' | 'payments'
  const [tokens, setTokens] = useState([]);
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  // Modal State for Procurement Completion
  const [selectedTokenForCompletion, setSelectedTokenForCompletion] = useState(null);
  const [procurementForm, setProcurementForm] = useState({
    acceptedQuantity: '',
    pricePerUnit: '2200', // Default MSP / sample price
  });

  // Modal State for Payment Status Update
  const [selectedPaymentForUpdate, setSelectedPaymentForUpdate] = useState(null);
  const [paymentUpdateForm, setPaymentUpdateForm] = useState({
    status: 'PAID',
    transactionId: '',
    remarks: '',
  });

  const fetchData = async () => {
    try {
      const [queueRes, statsRes, paymentsRes] = await Promise.all([
        axios.get(`${API}/staff/queue`, { headers: getAuthHeader() }),
        axios.get(`${API}/staff/stats`, { headers: getAuthHeader() }),
        axios.get(`${API}/payments`, { headers: getAuthHeader() }),
      ]);
      setTokens(queueRes.data);
      setStats(statsRes.data);
      setPayments(paymentsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleStatusUpdate = async (tokenId, newStatus) => {
    if (newStatus === 'COMPLETED') {
      const tok = tokens.find(t => t._id === tokenId);
      if (tok) {
        setSelectedTokenForCompletion(tok);
        setProcurementForm({
          acceptedQuantity: tok.quantity || '',
          pricePerUnit: '2200',
        });
        return;
      }
    }

    setUpdating(tokenId);
    try {
      await axios.patch(`${API}/staff/tokens/${tokenId}/status`, { status: newStatus }, { headers: getAuthHeader() });
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(null);
    }
  };

  const handleCompleteProcurement = async (e) => {
    e.preventDefault();
    if (!selectedTokenForCompletion) return;
    setUpdating(selectedTokenForCompletion._id);
    try {
      await axios.post(`${API}/procurements`, {
        token: selectedTokenForCompletion._id,
        acceptedQuantity: Number(procurementForm.acceptedQuantity),
        pricePerUnit: Number(procurementForm.pricePerUnit),
      }, { headers: getAuthHeader() });

      setSelectedTokenForCompletion(null);
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete procurement');
    } finally {
      setUpdating(null);
    }
  };

  const handleUpdatePayment = async (e) => {
    e.preventDefault();
    if (!selectedPaymentForUpdate) return;
    setUpdating(selectedPaymentForUpdate._id);
    try {
      await axios.patch(`${API}/payments/${selectedPaymentForUpdate._id}`, paymentUpdateForm, { headers: getAuthHeader() });
      setSelectedPaymentForUpdate(null);
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update payment');
    } finally {
      setUpdating(null);
    }
  };

  const statCards = [
    { label: 'Total Today', value: stats.total || 0, color: 'text-gray-900', bg: 'bg-white' },
    { label: 'Waiting', value: stats.waiting || 0, color: 'text-yellow-700', bg: 'bg-yellow-50' },
    { label: 'In Verification', value: stats.inVerification || 0, color: 'text-purple-700', bg: 'bg-purple-50' },
    { label: 'Completed', value: stats.completed || 0, color: 'text-green-700', bg: 'bg-green-50' },
  ];

  if (loading) return <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff Queue & Payment Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage live procurement queues, verification, and farmer payment status.</p>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-gray-100 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition ${
              activeTab === 'queue' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Live Queue ({tokens.length})
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition ${
              activeTab === 'payments' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Payment Status ({payments.length})
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl border border-gray-100 shadow-sm p-5`}>
            <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider mb-1">{s.label}</p>
            <p className={`text-4xl font-extrabold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* TAB 1: QUEUE TABLE */}
      {activeTab === 'queue' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="font-bold text-gray-900">Live Procurement Queue</h2>
            <button onClick={fetchData} className="text-primary-600 hover:text-primary-700 text-sm font-medium">↻ Refresh</button>
          </div>

          {tokens.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <Users className="h-10 w-10 mx-auto mb-3 text-gray-200" />
              No tokens in queue right now.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {tokens.map(t => (
                <div key={t._id} className="px-6 py-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-primary-50 text-primary-700 font-extrabold text-lg rounded-lg px-3 py-2 min-w-[3rem] text-center">
                      #{t.queuePosition}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{t.tokenNumber}</p>
                      <p className="text-sm text-gray-500">{t.farmer?.name} · {t.farmer?.phone}</p>
                      <p className="text-sm text-gray-500">{t.crop?.name} · {t.quantity} kg</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColors[t.status]}`}>
                      {t.status.replace('_', ' ')}
                    </span>
                    {STATUS_ACTIONS[t.status]?.map(action => (
                      <button
                        key={action}
                        onClick={() => handleStatusUpdate(t._id, action)}
                        disabled={updating === t._id}
                        className="bg-primary-700 hover:bg-primary-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition disabled:opacity-60 flex items-center gap-1"
                      >
                        {updating === t._id ? <Loader className="h-3 w-3 animate-spin" /> : null}
                        → {action.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PAYMENTS MANAGEMENT TABLE */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="font-bold text-gray-900">Farmer Payments & Verification Status</h2>
            <button onClick={fetchData} className="text-primary-600 hover:text-primary-700 text-sm font-medium">↻ Refresh</button>
          </div>

          {payments.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <CreditCard className="h-10 w-10 mx-auto mb-3 text-gray-200" />
              No payment records available.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {payments.map(p => (
                <div key={p._id} className="px-6 py-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-gray-900 text-lg">₹{p.amount?.toLocaleString('en-IN')}</p>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        p.status === 'PAID' ? 'bg-green-100 text-green-700' :
                        p.status === 'PROCESSING' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {p.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5">Farmer: <strong>{p.farmer?.name}</strong> ({p.farmer?.phone})</p>
                    {p.transactionId && <p className="text-xs text-gray-400">Txn ID: {p.transactionId}</p>}
                  </div>

                  <button
                    onClick={() => {
                      setSelectedPaymentForUpdate(p);
                      setPaymentUpdateForm({
                        status: p.status === 'PAID' ? 'PAID' : 'PAID',
                        transactionId: p.transactionId || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
                        remarks: p.remarks || 'Payment disbursed to farmer account.',
                      });
                    }}
                    className="bg-primary-700 hover:bg-primary-800 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <CreditCard className="h-4 w-4" />
                    Update Payment Status
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: COMPLETE PROCUREMENT & INITIATE PAYMENT */}
      {selectedTokenForCompletion && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-gray-900 text-lg">Complete Procurement Verification</h3>
              <button onClick={() => setSelectedTokenForCompletion(null)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCompleteProcurement} className="space-y-4">
              <div className="bg-primary-50 p-3 rounded-xl text-xs text-primary-900 space-y-1">
                <p><strong>Token:</strong> {selectedTokenForCompletion.tokenNumber}</p>
                <p><strong>Farmer:</strong> {selectedTokenForCompletion.farmer?.name}</p>
                <p><strong>Crop:</strong> {selectedTokenForCompletion.crop?.name}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Accepted Quantity (kg)</label>
                <input
                  type="number"
                  required
                  value={procurementForm.acceptedQuantity}
                  onChange={(e) => setProcurementForm({ ...procurementForm, acceptedQuantity: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Price Per Unit (₹/kg)</label>
                <input
                  type="number"
                  required
                  value={procurementForm.pricePerUnit}
                  onChange={(e) => setProcurementForm({ ...procurementForm, pricePerUnit: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div className="bg-gray-50 p-3 rounded-xl text-right">
                <p className="text-xs text-gray-500">Calculated Total Amount</p>
                <p className="text-xl font-extrabold text-secondary-600">
                  ₹{(Number(procurementForm.acceptedQuantity || 0) * Number(procurementForm.pricePerUnit || 0)).toLocaleString('en-IN')}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedTokenForCompletion(null)}
                  className="w-1/2 border border-gray-300 py-2.5 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="w-1/2 bg-primary-700 hover:bg-primary-800 text-white py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-center gap-1"
                >
                  {updating ? <Loader className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Confirm & Complete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: UPDATE PAYMENT STATUS */}
      {selectedPaymentForUpdate && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-gray-900 text-lg">Update Payment Status</h3>
              <button onClick={() => setSelectedPaymentForUpdate(null)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePayment} className="space-y-4">
              <div className="bg-gray-50 p-3 rounded-xl text-xs space-y-1">
                <p><strong>Farmer:</strong> {selectedPaymentForUpdate.farmer?.name}</p>
                <p><strong>Amount:</strong> ₹{selectedPaymentForUpdate.amount?.toLocaleString('en-IN')}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Status</label>
                <select
                  value={paymentUpdateForm.status}
                  onChange={(e) => setPaymentUpdateForm({ ...paymentUpdateForm, status: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                >
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="PAID">PAID</option>
                  <option value="FAILED">FAILED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Transaction Reference / ID</label>
                <input
                  type="text"
                  value={paymentUpdateForm.transactionId}
                  onChange={(e) => setPaymentUpdateForm({ ...paymentUpdateForm, transactionId: e.target.value })}
                  placeholder="e.g. TXN-984920"
                  className="w-full border rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Remarks</label>
                <input
                  type="text"
                  value={paymentUpdateForm.remarks}
                  onChange={(e) => setPaymentUpdateForm({ ...paymentUpdateForm, remarks: e.target.value })}
                  placeholder="e.g. Payment disbursed via DBT"
                  className="w-full border rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPaymentForUpdate(null)}
                  className="w-1/2 border border-gray-300 py-2.5 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="w-1/2 bg-primary-700 hover:bg-primary-800 text-white py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-center gap-1"
                >
                  {updating ? <Loader className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Save Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffDashboard;
