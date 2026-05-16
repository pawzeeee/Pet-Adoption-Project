import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import { Users, Mail, Phone, MapPin, Heart } from 'lucide-react';
import SplashScreen from '../../components/SplashScreen';
import { API_URL, STORAGE_URL } from '../../config/config';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const result = await response.json();
        // Urutkan berdasarkan yang punya adopsi terbanyak
        const sortedUsers = result.data.sort((a, b) => b.adoption_count - a.adoption_count);
        setUsers(sortedUsers);
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', { 
      day: 'numeric', month: 'short', year: 'numeric' 
    });
  };

  if (isLoading) return <SplashScreen />;

  return (
    <Dashboard>
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-[#0088FF] p-3 rounded-xl text-white shadow-md">
          <Users size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-[#70451B]">Manajemen Pengguna</h2>
          <p className="text-[#70451B]/70">Daftar seluruh akun adopter yang terdaftar di sistem</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {users.length === 0 ? (
          <div className="p-10 text-center text-[#70451B]/70">
            <Users size={48} className="mx-auto mb-4 opacity-50" />
            <p>Belum ada user yang terdaftar.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0088FF]/15 text-[#0088FF] text-sm border-b border-[#0088FF]/30">
                  <th className="py-4 px-6 font-semibold">Profil User</th>
                  <th className="py-4 px-6 font-semibold">Kontak & Alamat</th>
                  <th className="py-4 px-6 font-semibold text-center">Riwayat Adopsi Selesai</th>
                  <th className="py-4 px-6 font-semibold">Tanggal Bergabung</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {user.profile_picture ? (
                          <img 
                            src={user.profile_picture.startsWith('http') ? user.profile_picture : `${STORAGE_URL}/${user.profile_picture}`} 
                            alt={user.name} 
                            className="w-12 h-12 rounded-full object-cover border border-gray-200"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-[#0088FF]/30 flex items-center justify-center text-[#0088FF] font-bold text-lg">
                            {(user.name || user.email).charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-[#70451B] text-lg">{user.name || 'User'}</div>
                          <div className="text-xs text-gray-500 px-2 py-0.5 bg-gray-100 rounded mt-1 inline-block">Role: {user.role}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail size={14} className="text-[#0088FF]" />
                          {user.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone size={14} className="text-[#0088FF]" />
                          {user.phone || '-'}
                        </div>
                        <div className="flex items-start gap-2 text-sm text-gray-600 mt-1 max-w-xs">
                          <MapPin size={14} className="text-[#0088FF] shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{user.address || '-'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="inline-flex items-center justify-center gap-2 bg-orange-50 px-4 py-2 rounded-xl border border-orange-100">
                        <Heart size={20} className={user.adoption_count > 0 ? "text-red-500 fill-red-500" : "text-gray-400"} />
                        <span className={`text-xl font-black ${user.adoption_count > 0 ? 'text-red-600' : 'text-gray-500'}`}>
                          {user.adoption_count}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-gray-600 font-medium">
                        {formatDate(user.created_at)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Dashboard>
  );
};

export default AdminUsers;
