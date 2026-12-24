import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AdminAuthProvider } from "./admin/AdminAuthContext";
import ProtectedAdminRoute from "./admin/ProtectedAdminRoute";

import AdminUpdatePassword from "./pages/admin/AdminUpdatePassword";

import MainLayout from "./layout/MainLayout";
import AdminLayout from "./layout/AdminLayout";

import Home from "./pages/Home";
import Resources from "./pages/Resources";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";

import Services from "./sections/Services";
import Technologies from "./sections/Technologies";
import Experience from "./sections/Experience";
import Portfolio from "./sections/Portfolio/Portfolio";
import Footer from "./sections/Footer/Footer";

function HomePage() {
  return (
    <>
       <Home />
       <Services />
       <Technologies />
       <Experience />
       <Portfolio />
       <Footer />
    </>
  );
}

function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Sitio público */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/resources" element={<Resources />} />
          </Route>

          {/* Acceso administrativo */}
          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* Actualización de contraseña */}
          <Route
            path="/admin/update-password"
            element={<AdminUpdatePassword />}
          />

          {/* Rutas protegidas */}
          <Route element={<ProtectedAdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route
                path="/admin"
                element={<AdminDashboard />}
              />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  );
}

export default App;