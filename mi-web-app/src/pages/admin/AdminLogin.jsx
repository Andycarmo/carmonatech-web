
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiLock, FiMail, FiArrowRight } from "react-icons/fi";
import { useAdminAuth } from "../../admin/AdminAuthContext";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAdminAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "No fue posible iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080D19] flex items-center justify-center px-5">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <FiLock className="text-blue-400 text-2xl" />
          </div>

          <h1 className="text-2xl font-semibold text-white">
            CarmonaTech
          </h1>

          <p className="text-gray-400 text-sm mt-2">
            Panel de administración
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#101827] border border-white/10 rounded-2xl p-7 shadow-xl"
        >
          <h2 className="text-lg font-medium text-white mb-6">
            Iniciar sesión
          </h2>

          <label className="block text-sm text-gray-300 mb-2">
            Correo electrónico
          </label>

          <div className="relative mb-5">
            <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@carmonatech.com"
              className="w-full bg-[#080D19] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white text-sm outline-none focus:border-blue-500"
            />
          </div>

          <label className="block text-sm text-gray-300 mb-2">
            Contraseña
          </label>

          <div className="relative mb-5">
            <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              className="w-full bg-[#080D19] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white text-sm outline-none focus:border-blue-500"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm mb-4">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white rounded-xl py-3 text-sm font-medium transition"
          >
            {loading ? "Verificando..." : "Acceder"}
            {!loading && <FiArrowRight />}
          </button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6">
          CarmonaTech · Acceso privado
        </p>
      </div>
    </main>
  );
}
