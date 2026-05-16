import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import SplashScreen from "./components/SplashScreen";
import AdminGuard from "./components/AdminGuard";
import Home from "./pages/Home";
import Donate from "./pages/Donate";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Catalog from "./pages/pets/Catalog";
import PetProfile from "./pages/pets/PetProfile";
import Facts from "./pages/pets/Facts";
import AdoptionForm from "./pages/forms/AdoptionForm";
import Privacy from "./pages/legal/Privacy";
import Terms from "./pages/legal/Terms";
import ResetPassword from "./pages/auth/ResetPassword";
import OtpRegister from "./pages/auth/OtpRegister";
import DashboardHome from "./pages/admin/DashboardHome";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminPets from "./pages/admin/AdminPets";
import AdminDonations from "./pages/admin/AdminDonations";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminSettings from "./pages/admin/AdminSettings";
import Setting from "./pages/user/Setting";
import NotficationUser from "./pages/user/NotficationUser";
import NotFound from "./pages/NotFound";

function App() {
  // SplashScreen hanya ditampilkan sekali saat pertama kali aplikasi dibuka
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  if (isInitialLoading) {
    return <SplashScreen />;
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/donate" element={<Donate />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/catalog" element={<Catalog />} />
      <Route path="/pets/:id" element={<PetProfile />} />
      <Route path="/facts" element={<Facts />} />
      <Route path="/form" element={<AdoptionForm />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/reset" element={<ResetPassword />} />
      <Route path="/otp" element={<OtpRegister />} />

      {/* Admin Routes — dilindungi AdminGuard */}
      <Route path="/admin" element={<AdminGuard><DashboardHome /></AdminGuard>} />
      <Route path="/admin/users" element={<AdminGuard><AdminUsers /></AdminGuard>} />
      <Route path="/admin/pets" element={<AdminGuard><AdminPets /></AdminGuard>} />
      <Route path="/admin/donations" element={<AdminGuard><AdminDonations /></AdminGuard>} />
      <Route path="/admin/notifications" element={<AdminGuard><AdminNotifications /></AdminGuard>} />
      <Route path="/admin/settings" element={<AdminGuard><AdminSettings /></AdminGuard>} />

      {/* User Routes */}
      <Route path="/settings" element={<Setting />} />
      <Route path="/unotifications" element={<NotficationUser />} />

      {/* Catch-all: Route tidak ditemukan → 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;