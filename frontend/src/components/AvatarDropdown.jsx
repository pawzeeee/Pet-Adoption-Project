import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { STORAGE_URL } from '../config/config';
import { 
  FaRegUser, 
  FaCog, 
  FaLock, 
  FaRegBell, 
  FaRegQuestionCircle, 
  FaMoon, 
  FaRocket, 
  FaSignOutAlt
} from "react-icons/fa";

// 1. Terima props { user } dari Navbar
const AvatarDropdown = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Menutup dropdown jika user klik di luar area dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fungsi Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user"); // Hapus juga user dari storage
    setIsOpen(false);
    navigate("/"); 
    window.location.reload(); 
  };

  // 2. Jika props user belum masuk, jangan render dulu
  if (!user) return null;

  // 3. Gunakan nama asli dari database jika ada, jika tidak gunakan potongan email
  const displayName = user.name || (user.email ? user.email.split('@')[0] : "User");
  
  // Foto profil: backend sudah mengembalikan URL penuh (${STORAGE_URL}/...)
  // Jika belum URL penuh (fallback untuk data lama), tambahkan prefix storage
  const avatarUrl = user.profile_picture 
    ? (user.profile_picture.startsWith('http') 
        ? user.profile_picture 
        : `${STORAGE_URL}/${user.profile_picture}`)
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=F9F3EA&color=FFA552`;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Avatar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center rounded-full border-2 border-transparent transition-all hover:border-[#FFA552] focus:outline-none"
      >
        <img
          src={avatarUrl}
          alt="User avatar"
          className="h-10 w-10 rounded-full object-cover"
        />
      </button>

      <div
        className={`absolute right-0 mt-3 w-64 rounded-xl border border-[#70451b] bg-[#f9f3ea] shadow-lg transition-all duration-200 ${
          isOpen ? "translate-y-0 opacity-100 visible" : "translate-y-2 opacity-0 invisible"
        } z-50`}
      >

        <div className="flex items-center gap-3 border-b border-[#70451b] p-4 bg-[#ffa552]/20 rounded-t-xl">
          <img
            src={avatarUrl}
            alt="User avatar"
            className="h-10 w-10 rounded-full object-cover"
          />
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-bold text-[#70451b] capitalize">{displayName}</p>
            <p className="truncate text-xs text-[#70451b]">{user.email}</p>
          </div>
          
          <span className={`rounded px-2 py-0.5 text-[10px] font-bold tracking-wide border 
            ${user.role === 'admin' ? 'bg-red-500/20 text-red-600 border-red-500/50' : 'bg-[#ffa552]/20 text-[#ffa552] border-[#ffa552]/50'}
          `}>
            {user.role === 'admin' ? 'ADMIN' : 'USER'}
          </span>
        </div>

        {/* Menu Items */}
        <div className="flex flex-col py-2 text-sm text-[#70451b]">
          {user.role === 'admin' && (
            <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-[#ffa552] hover:text-[#f9f3ea]">
              <FaRocket className="text-[#70451b] text-base" /> Admin Dashboard
            </Link>
          )}
          <Link to="/settings" className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-[#ffa552] hover:text-[#f9f3ea]">
            <FaCog className="text-[#70451b] text-base" /> Settings
          </Link>
          <Link to="/privacy" className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-[#ffa552] hover:text-[#f9f3ea]">
            <FaLock className="text-[#70451b] text-base" /> Privacy
          </Link>
          {user.role !== 'admin' && (
            <Link to="/unotifications" className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-[#ffa552] hover:text-[#f9f3ea]">
              <FaRegBell className="text-[#70451b] text-base" /> Notifications
            </Link>
          )}

          {/* <div className="my-1 border-t border-[#70451b]"></div> */}

          {/* <Link to="/help" className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-[#ffa552] hover:text-[#f9f3ea]">
            <FaRegQuestionCircle className="text-[#70451b] text-base hover:text-[#f9f3ea]" /> Help center
          </Link> */}

          <div className="my-1 border-t border-[#70451b]"></div>
          <button 
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-2.5 font-medium text-red-400 transition hover:bg-[#ffa552] hover:text-[#f9f3ea] focus:outline-none"
          >
            <FaSignOutAlt className="text-red-400 text-base" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
};

export default AvatarDropdown;