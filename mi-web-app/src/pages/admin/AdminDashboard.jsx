
import {
  FiFolder,
  FiTag,
  FiMessageSquare,
  FiActivity,
  FiArrowUpRight,
} from "react-icons/fi";

const stats = [
  {
    title: "Recursos publicados",
    value: "—",
    description: "Archivos disponibles",
    icon: FiFolder,
  },
  {
    title: "Categorías",
    value: "—",
    description: "Categorías registradas",
    icon: FiTag,
  },
  {
    title: "Mensajes",
    value: "—",
    description: "Mensajes recibidos",
    icon: FiMessageSquare,
  },
  {
    title: "Descargas",
    value: "—",
    description: "Actividad de recursos",
    icon: FiActivity,
  },
];

export default function AdminDashboard() {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-9">
        <p className="text-sm text-blue-400 mb-2">
          PANEL DE CONTROL
        </p>

        <h1 className="text-3xl font-semibold text-white">
          Dashboard
        </h1>

        <p className="text-gray-400 mt-2">
          Bienvenido al centro de administración de CarmonaTech.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-[#101827] border border-white/10 rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                  <Icon size={19} />
                </div>

                <FiArrowUpRight className="text-gray-600" />
              </div>

              <p className="text-2xl font-semibold text-white">
                {stat.value}
              </p>

              <h2 className="text-sm text-gray-300 mt-1">
                {stat.title}
              </h2>

              <p className="text-xs text-gray-500 mt-2">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      <section className="mt-8 bg-[#101827] border border-white/10 rounded-2xl p-6">
        <h2 className="text-lg font-medium text-white">
          Centro de administración
        </h2>

        <p className="text-sm text-gray-400 mt-2">
          Desde aquí podrás gestionar los recursos, archivos,
          categorías, contactos y actividad de tu sitio web.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#080D19] border border-white/5 rounded-xl p-5">
            <h3 className="text-sm font-medium text-white">
              Gestión de recursos
            </h3>
            <p className="text-xs text-gray-500 mt-2">
              Publica, edita y administra archivos de Revit,
              SolidWorks y otros recursos.
            </p>
          </div>

          <div className="bg-[#080D19] border border-white/5 rounded-xl p-5">
            <h3 className="text-sm font-medium text-white">
              Gestión de contactos
            </h3>
            <p className="text-xs text-gray-500 mt-2">
              Centraliza los mensajes y contactos recibidos
              desde CarmonaTech.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
