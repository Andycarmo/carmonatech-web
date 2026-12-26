
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useUnsavedChanges } from "../admin/UnsavedChangesContext";
import {
  FiGrid,
  FiFolder,
  FiTag,
  FiImage,
  FiUsers,
  FiMessageSquare,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiLayers,
} from "react-icons/fi";

import { useAdminAuth } from "../admin/AdminAuthContext";

const navigation = [
  { label: "Dashboard", path: "/admin", icon: FiGrid, end: true },
  { label: "Categorías", path: "/admin/categories", icon: FiTag },
  { label: "Subcategorías", path: "/admin/subcategories", icon: FiLayers,},
  { label: "Recursos", path: "/admin/resources", icon: FiFolder },
  { label: "Multimedia", path: "/admin/media", icon: FiImage },
  { label: "CRM", path: "/admin/crm", icon: FiUsers },
  { label: "Mensajes", path: "/admin/messages", icon: FiMessageSquare },
  { label: "Analíticas", path: "/admin/analytics", icon: FiBarChart2 },
  { label: "Configuración", path: "/admin/settings", icon: FiSettings },
  
];
  
export default function AdminLayout() {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();
  const { hasUnsavedChanges, setHasUnsavedChanges } = useUnsavedChanges();

  const handleLogout = async () => {
    if (
      hasUnsavedChanges &&
      !window.confirm("Tienes cambios sin guardar. ¿Deseas cerrar sesión?")
    ) {
      return;
    }

    setHasUnsavedChanges(false);

    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Error cerrando sesión:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#080D19] text-white flex">
      <aside className="w-64 shrink-0 min-h-screen bg-[#0D1422] border-r border-white/10 flex flex-col">
        <div className="h-20 px-6 flex items-center border-b border-white/10">
          <div>
            <h1 className="text-lg font-semibold">
              Carmona<span className="text-blue-400">Tech</span>
            </h1>
            <p className="text-[11px] text-gray-500">
              ADMINISTRATION PANEL
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <p className="text-[10px] uppercase tracking-widest text-gray-500 px-3 mb-3">
            General
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={(event) => {
                  if (
                    hasUnsavedChanges &&
                    !window.confirm("Tienes cambios sin guardar. ¿Deseas salir?")
                  ) {
                    event.preventDefault();
                  } else if (hasUnsavedChanges) {
                    setHasUnsavedChanges(false);
                  }
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition ${
                    isActive
                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`
                }
              >
                <Icon size={17} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <p className="text-xs text-gray-500 truncate mb-3">
            {user?.email}
          </p>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/5 transition"
          >
            <FiLogOut size={17} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="h-20 border-b border-white/10 flex items-center justify-between px-8">
          <div>
            <p className="text-sm text-gray-400">
              CarmonaTech / Administración
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-sm font-semibold">
              A
            </div>
            <span className="text-sm text-gray-300">
              Administrador
            </span>
          </div>
        </header>

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
