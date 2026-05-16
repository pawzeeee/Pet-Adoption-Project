import { useLocation } from "react-router-dom";
import App from "./App.jsx";
import Footer from "./components/layout/Footer.jsx";

function AppShell() {
  const { pathname } = useLocation();
  const hideFooterRoutes = [
    "/login", "/register", "/form", "/reset", "/otp", "/unotifications", "/settings",
    "/admin", "/admin/users", "/admin/pets",
    "/admin/donations", "/admin/notifications", "/admin/settings"
  ];
  // Juga sembunyikan footer untuk route yang diawali /admin/
  const shouldHideFooter = hideFooterRoutes.includes(pathname) || pathname.startsWith("/admin");

  return (
    <>
      <div className="container mx-auto px-4">
      <App />
      </div>
      {!shouldHideFooter && <Footer />}
    </>
  );
}

export default AppShell;
