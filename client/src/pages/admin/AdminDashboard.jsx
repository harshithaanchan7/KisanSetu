import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, Building2, Ticket, CreditCard, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const API = `${import.meta.env.VITE_API_URL}/api`;
const getAuthHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const COLORS = ['#16a34a', '#f59e0b', '#ef4444', '#3b82f6'];

const AdminDashboard = () => {
  const [data, setData] = useState({
    farmers: 0, centres: 0, tokens: 0, payments: [],
    procurements: [], centres_list: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [centresRes, tokensRes, paymentsRes, procRes] = await Promise.all([
          axios.get(`${API}/centres`, { headers: getAuthHeader() }),
          axios.get(`${API}/staff/queue`, { headers: getAuthHeader() }),
          axios.get(`${API}/payments`, { headers: getAuthHeader() }),
          axios.get(`${API}/procurements`, { headers: getAuthHeader() }),
        ]);
        setData({
          centres: centresRes.data.length,
          tokens: tokensRes.data.length,
          payments: paymentsRes.data,
          procurements: procRes.data,
          centres_list: centresRes.data,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  // Compute payment status for pie chart
  const paymentStats = ['PENDING', 'PROCESSING', 'PAID', 'FAILED'].map(status => ({
    name: status,
    value: data.payments.filter(p => p.status === status).length,
  })).filter(d => d.value > 0);

  // Centre utilization for bar chart
  const centreUtilization = data.centres_list.map(c => ({
    name: c.name.split(' ')[0],
    Queue: c.currentQueueLength,
    Capacity: c.dailyCapacity || 50,
  }));

  const totalRevenue = data.procurements.reduce((sum, p) => sum + (p.totalAmount || 0), 0);
  const pendingPayments = data.payments.filter(p => p.status !== 'PAID').length;

  const statCards = [
    { label: 'Total Centres', value: data.centres, icon: <Building2 className="h-6 w-6 text-blue-500" />, bg: 'bg-blue-50' },
    { label: 'Active Queue Tokens', value: data.tokens, icon: <Ticket className="h-6 w-6 text-yellow-500" />, bg: 'bg-yellow-50' },
    { label: 'Pending Payments', value: pendingPayments, icon: <CreditCard className="h-6 w-6 text-red-500" />, bg: 'bg-red-50' },
    { label: 'Total Revenue', value: `₹${(totalRevenue / 1000).toFixed(1)}K`, icon: <TrendingUp className="h-6 w-6 text-green-600" />, bg: 'bg-green-50' },
  ];

  if (loading) return <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">System-wide overview of KisanSetu operations.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl border border-gray-100 shadow-sm p-5`}>
            <div className="flex items-center gap-3 mb-3">{s.icon}<p className="text-xs text-gray-500 font-semibold uppercase">{s.label}</p></div>
            <p className="text-3xl font-extrabold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Centre Utilization Bar Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-6">Centre Queue vs Capacity</h2>
          {centreUtilization.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={centreUtilization}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Queue" fill="#16a34a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Capacity" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-center py-8">No data yet</p>}
        </div>

        {/* Payment Status Pie Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-6">Payment Status Breakdown</h2>
          {paymentStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={paymentStats} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {paymentStats.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-center py-8">No payment data yet</p>}
        </div>
      </div>

      {/* Recent Procurements */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Recent Procurements</h2>
        </div>
        {data.procurements.length === 0 ? (
          <div className="p-10 text-center text-gray-400">No procurement records yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  {['Farmer', 'Crop', 'Centre', 'Quantity', 'Amount', 'Status'].map(h => (
                    <th key={h} className="px-6 py-3 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.procurements.slice(0, 10).map(p => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium text-gray-900">{p.farmer?.name}</td>
                    <td className="px-6 py-3 text-gray-600">{p.crop?.name}</td>
                    <td className="px-6 py-3 text-gray-600">{p.center?.name}</td>
                    <td className="px-6 py-3 text-gray-600">{p.acceptedQuantity} kg</td>
                    <td className="px-6 py-3 font-semibold text-gray-900">₹{p.totalAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${p.procurementStatus === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {p.procurementStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
