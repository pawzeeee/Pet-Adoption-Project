import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import { Users, Book, CreditCard, Clock, PawPrint } from 'lucide-react';
import SplashScreen from '../../components/SplashScreen';
import { API_URL } from '../../config/config';

const DashboardHome = () => {
  const [stats, setStats] = useState({ total_pets: 0, total_adopters: 0, total_donations: 0 });
  const [recentAdoptions, setRecentAdoptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch Stats
      const statsRes = await fetch(`${API_URL}/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.data);
      }

      // Fetch Recent Adoptions
      const adoptionsRes = await fetch(`${API_URL}/adoptions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (adoptionsRes.ok) {
        const adoptionsData = await adoptionsRes.json();
        // Get top 5 most recent
        setRecentAdoptions(adoptionsData.data.slice(0, 5));
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (isLoading) return <SplashScreen />;

  return (
    <Dashboard>
      <div className="animate-fade-in">
        <h2 className="text-3xl font-bold text-[#70441b] mb-2">Welcome Back, Admin!</h2>
        <p className="text-gray-500 mb-8">Berikut adalah ringkasan sistem pet adoption hari ini.</p>
        
        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Card 1 */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-50 flex items-center gap-5 hover:shadow-md transition-shadow">
            <div className="p-4 bg-orange-100 text-[#F8A055] rounded-xl">
               <Book size={28} />
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Pets</p>
              <h3 className="text-2xl font-bold text-[#70441b]">{stats.total_pets}</h3>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-50 flex items-center gap-5 hover:shadow-md transition-shadow">
            <div className="p-4 bg-[#6ba4fa]/25 text-[#0088FF] rounded-xl">
               <Users size={28} />
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Adopter</p>
              <h3 className="text-2xl font-bold text-[#70441b]">{stats.total_adopters}</h3>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-50 flex items-center gap-5 hover:shadow-md transition-shadow">
            <div className="p-4 bg-green-100 text-green-600 rounded-xl">
               <CreditCard size={28} />
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Donasi</p>
              <h3 className="text-xl font-bold text-[#70441b]">{formatCurrency(stats.total_donations)}</h3>
            </div>
          </div>
        </div>

        {/* Section Aktivitas Terbaru */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-50">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-[#70441b]">Aktivitas Adopsi Terbaru</h3>
          </div>
          
          {recentAdoptions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-500 text-sm">
                    <th className="py-4 font-medium">Pengaju</th>
                    <th className="py-4 font-medium">Tanggal</th>
                    <th className="py-4 font-medium">Hewan</th>
                    <th className="py-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAdoptions.map((adoption) => (
                    <tr key={adoption.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          {/* <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-[#F8A055] font-bold text-xs">
                            {adoption.adopter_name.charAt(0).toUpperCase()}
                          </div> */}
                          <span className="font-medium text-[#70441b]">{adoption.adopter_name}</span>
                        </div>
                      </td>
                      <td className="py-4 text-gray-500 text-sm">
                        <div className="flex items-center gap-2">
                          <Clock size={14} />
                          {formatDate(adoption.created_at)}
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2 text-gray-600">
                          <PawPrint size={16} className="text-[#F8A055]" />
                          {adoption.pet?.name || 'Unknown'}
                        </div>
                      </td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold
                          ${adoption.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : ''}
                          ${adoption.status === 'approved' ? 'bg-green-100 text-green-700' : ''}
                          ${(adoption.status === 'rejected' || adoption.status === 'canceled') ? 'bg-red-100 text-red-700' : ''}
                        `}>
                          {adoption.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
              <PawPrint size={48} className="text-gray-200 mb-3" />
              <p>Belum ada data adopsi terbaru.</p>
            </div>
          )}
        </div>
      </div>
    </Dashboard>
  );
};

export default DashboardHome;