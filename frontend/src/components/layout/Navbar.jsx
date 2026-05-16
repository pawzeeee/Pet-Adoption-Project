import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AvatarDropdown from "../../components/AvatarDropdown";

const Navbar = () => {
  const [active, setActive] = useState(false);
  // 1. Tambahkan state untuk cek status login dan menyimpan data user
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const loadUserFromStorage = () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token) {
      setIsLoggedIn(true);
      if (userData) {
        try {
          setUser(JSON.parse(userData));
        } catch (error) {
          console.error("Gagal parsing data user", error);
          setUser({ name: "User", email: "user@example.com", role: "user" });
        }
      } else {
        setUser({ name: "User", email: "user@example.com", role: "user" });
      }
    } else {
      setIsLoggedIn(false);
      setUser(null);
    }
  };

  useEffect(() => {
    loadUserFromStorage();

    const handleScroll = () => {
      setActive(window.scrollY > 150);
    };

    // Listen custom event saat profil diupdate dari Setting/AdminSettings
    const handleProfileUpdate = () => loadUserFromStorage();

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("userProfileUpdated", handleProfileUpdate);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("userProfileUpdated", handleProfileUpdate);
    };
  }, []);

  // 3. Fungsi untuk Logout (Kamu bisa hapus ini jika logic logout sepenuhnya sudah kamu pindahkan ke dalam AvatarDropdown.jsx)
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    navigate("/");
    window.location.reload();
  };

  return (
    <div className="navbar relative z-30 h-20 md:h-auto">
      <div className="fixed left-4 right-4 top-0 z-40 flex items-center justify-between gap-4 bg-[#F9F3EA]/95 py-4 shadow-sm backdrop-blur-md sm:left-6 sm:right-6 md:static md:bg-transparent md:py-7 md:shadow-none md:backdrop-blur-none">
        <Link to="/" className="flex items-center gap-2">
          <h1 className="whitespace-nowrap rounded-md bg-orange-300/30 px-3 py-2 text-xl font-bold text-[#FFA552] sm:text-3xl md:bg-transparent md:px-0 md:py-0">
            MiuMiu Shop
          </h1>
        </Link>

        {/* Tampilan Desktop */}
        <ul className="hidden items-center gap-10 md:flex">
          <li><a href="/#home" className="text-base font-medium text-[#FFA552] sm:text-lg">Home</a></li>
          <li><a href="/#pets" className="text-base font-medium text-[#FFA552] sm:text-lg">Pets</a></li>
          <li><a href="/#about" className="text-base font-medium text-[#FFA552] sm:text-lg">About</a></li>
          <li><a href="/#contact" className="text-base font-medium text-[#FFA552] sm:text-lg">Contact</a></li>
          <li><Link to="/donate" className="text-base font-medium text-[#FFA552] sm:text-lg">Donate</Link></li>
          
          {/* Shortcut Dashboard Khusus Admin (Desktop) */}
          {isLoggedIn && user?.role === "admin" && (
            <li>
              <Link to="/admin" className="text-base font-medium text-[#FFA552] sm:text-lg">
                Dashboard
              </Link>
            </li>
          )}

          {isLoggedIn ? (
            <li>
              <AvatarDropdown user={user} />
            </li>
          ) : (
            <>
              <li>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#FFA552] px-6 py-3 font-medium text-white transition hover:bg-[#ff972f] sm:px-8 sm:py-4"
                >
                  SIGN IN
                </Link>
              </li>
            </>
          )}
        </ul>

        {/* Tampilan Mobile (Tombol Kanan Atas) */}
        {isLoggedIn ? (
          // Menggunakan AvatarDropdown di Mobile
          <div className="md:hidden flex items-center justify-center pr-2">
             <AvatarDropdown user={user} />
          </div>
        ) : (
          <div className="md:hidden flex items-center gap-2">
            <Link
              to="/login"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#FFA552] px-3 py-1.5 text-xs font-medium text-white shadow-md transition hover:bg-[#ff972f] sm:text-sm"
            >
              SIGN IN
            </Link>
          </div>
        )}
      </div>

      {/* Menu Mobile Dropdown */}
      <ul className={`fixed left-0 right-0 top-0 z-30 flex items-center justify-center gap-4 bg-[#F9F3EA]/95 px-4 pb-4 pt-20 shadow-sm backdrop-blur-md transition-all sm:gap-10 md:hidden ${active ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-full opacity-0'}`}>
        <li><a href="#home" className="text-base font-medium text-[#FFA552]">Home</a></li>
        <li><a href="#pets" className="text-base font-medium text-[#FFA552]">Pets</a></li>
        <li><a href="#about" className="text-base font-medium text-[#FFA552]">About</a></li>
        <li><a href="#contact" className="text-base font-medium text-[#FFA552]">Contact</a></li>
        <li><Link to="/donate" className="text-base font-medium text-[#FFA552]">Donate</Link></li>
        
        {/* Shortcut Dashboard Khusus Admin (Mobile) */}
        {isLoggedIn && user?.role === "admin" && (
          <li>
            <Link to="/admin" className="text-base font-medium text-[#FFA552]">
              Dashboard
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
};

export default Navbar;