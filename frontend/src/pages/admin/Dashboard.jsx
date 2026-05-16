import React from 'react';
import Sidebar from '../../components/layout/Sidebar';
import Navbar from '../../components/layout/Navbar';

const Dashboard = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {/* Main Content Area: sidebar + content */}
      <div className="flex flex-1 items-start gap-4 p-4 md:p-5">
        {/* Sidebar Kiri */}
        <Sidebar />
        
        {/* Area Dinamis (Tempat konten berubah-ubah) */}
        <main className="flex-1 bg-[#FDFBF7] rounded-[2rem] shadow-sm p-6 md:p-8 overflow-y-auto min-h-[calc(100vh-100px)]">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;