
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import {
  FiFolder,
  FiSearch,
  FiRefreshCw,
  FiPackage,
  FiEye,
  FiEdit2,
  FiTrash2
} from "react-icons/fi";

import { supabase } from "../../lib/supabase";

export default function AdminResources() {
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [deletingId, setDeletingId] = useState(null);

  const loadResources = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        { data: categoryData, error: categoryError },
        { data: resourceData, error: resourceError },
      ] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name, name_es, slug")
          .eq("active", true)
          .order("sort_order"),

        supabase
          .from("resources")
          .select(`
            id,
            title,
            title_es,
            slug,
            description,
            software,
            status,
            featured,
            category_id,
            cover_image,
            created_at,
            updated_at
          `)
          .order("created_at", { ascending: false }),
      ]);

      if (categoryError) throw categoryError;
      if (resourceError) throw resourceError;

      setCategories(categoryData || []);
      setResources(resourceData || []);
    } catch (err) {
      console.error("Error cargando recursos:", err);
      setError(
        err.message || "No fue posible cargar los recursos."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResources();
  }, []);

const handleDeleteResource = async (resource) => {
  const confirmed = window.confirm(
    `¿Estás seguro de eliminar "${resource.title}"?\n\n` +
    "Se eliminarán permanentemente el recurso, su portada y todos sus archivos descargables. Esta acción no se puede deshacer."
  );

  if (!confirmed) return;

  setDeletingId(resource.id);
  setError("");

  try {
    // 1. Obtener los archivos asociados al recurso
    const { data: resourceFiles, error: filesError } = await supabase
      .from("resource_files")
      .select("id, file_path")
      .eq("resource_id", resource.id);

    if (filesError) throw filesError;

    // 2. Preparar todas las rutas de Storage
    const storagePaths = [
      resource.cover_image,
      ...(resourceFiles || []).map((file) => file.file_path),
    ].filter(Boolean);

    // 3. Eliminar archivos físicos de Storage
    if (storagePaths.length > 0) {
      const { error: storageError } = await supabase.storage
        .from("resources")
        .remove(storagePaths);

      if (storageError) {
        throw new Error(
          `No se pudieron eliminar los archivos de Storage: ${storageError.message}`
        );
      }
    }

    // 4. Eliminar el registro principal
    // resource_files se elimina automáticamente por ON DELETE CASCADE
    const { error: deleteError } = await supabase
      .from("resources")
      .delete()
      .eq("id", resource.id);

    if (deleteError) throw deleteError;

    // 5. Actualizar el listado local
    setResources((current) =>
      current.filter((item) => item.id !== resource.id)
    );

  } catch (err) {
    console.error("Error eliminando recurso:", err);

    setError(
      err.message || "No fue posible eliminar el recurso."
    );
  } finally {
    setDeletingId(null);
  }
};

  const filteredResources = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return resources.filter((resource) => {
      const category = categories.find(
        (item) => item.id === resource.category_id
      );

      const matchesCategory =
        selectedCategory === "all" ||
        category?.slug === selectedCategory;

      const matchesSearch =
        !normalizedSearch ||
        resource.title?.toLowerCase().includes(normalizedSearch) ||
        resource.title_es?.toLowerCase().includes(normalizedSearch) ||
        resource.slug?.toLowerCase().includes(normalizedSearch) ||
        resource.software?.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [resources, categories, search, selectedCategory]);

  const getCategoryName = (categoryId) => {
    const category = categories.find(
      (item) => item.id === categoryId
    );

    return category?.name_es || category?.name || "Sin categoría";
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-blue-400 mb-2">
            ADMINISTRACIÓN DE CONTENIDO
          </p>

          <h1 className="text-3xl font-semibold text-white">
            Recursos
          </h1>

          <p className="text-gray-400 mt-2">
            Administra los recursos disponibles en CarmonaTech.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/resources/new")}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm transition"
          >
            <FiPlus size={17} />
            Nuevo recurso
          </button>

          <button
            type="button"
            onClick={loadResources}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition disabled:opacity-50"
          >
            <FiRefreshCw size={16} />
            Actualizar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Total de recursos</p>
          <p className="text-2xl font-semibold text-white mt-2">
            {loading ? "—" : resources.length}
          </p>
        </div>

        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Publicados</p>
          <p className="text-2xl font-semibold text-green-400 mt-2">
            {loading
              ? "—"
              : resources.filter((item) => item.status === "published").length}
          </p>
        </div>

        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Borradores</p>
          <p className="text-2xl font-semibold text-amber-400 mt-2">
            {loading
              ? "—"
              : resources.filter((item) => item.status === "draft").length}
          </p>
        </div>
      </div>

      <div className="bg-[#101827] border border-white/10 rounded-2xl p-5">
        <div className="flex flex-col lg:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar recursos..."
              className="w-full bg-[#080D19] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#080D19] border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 outline-none focus:border-blue-500"
          >
            <option value="all">Todas las categorías</option>

            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name_es || category.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="mb-5 p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 flex flex-col items-center gap-3 text-gray-400">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm">Cargando recursos...</p>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="py-16 text-center">
            <FiPackage className="mx-auto text-gray-600 mb-4" size={34} />

            <h2 className="text-white font-medium">
              {resources.length === 0
                ? "Todavía no hay recursos"
                : "No se encontraron resultados"}
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              {resources.length === 0
                ? "Cuando registres recursos aparecerán en esta sección."
                : "Prueba con otro término o categoría."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[650px]">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-gray-500">
                  <th className="py-4 px-3 font-medium">Recurso</th>
                  <th className="py-4 px-3 font-medium">Categoría</th>
                  <th className="py-4 px-3 font-medium">Estado</th>
                  <th className="py-4 px-3 font-medium">Fecha</th>
                  <th className="py-4 px-3 font-medium">Destacado</th>
                  <th className="py-4 px-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredResources.map((resource) => (
                  <tr
                    key={resource.id}
                    className="border-b border-white/5 hover:bg-white/[0.02]"
                  >
                    <td className="py-4 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 shrink-0 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                          <FiFolder size={17} />
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/resources/${resource.id}`)}
                            className="text-sm text-white font-medium hover:text-blue-400 transition text-left"
                          >
                            {resource.title}
                          </button>
                          <p className="text-xs text-gray-500 mt-1">
                            {resource.software || resource.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-3 text-sm text-gray-300">
                      {getCategoryName(resource.category_id)}
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs ${
                          resource.status === "published"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {resource.status === "published"
                          ? "Publicado"
                          : "Borrador"}
                      </span>
                    </td>

                    <td className="py-4 px-3 text-xs text-gray-400">
                      {new Date(resource.created_at).toLocaleDateString(
                        "es-CO"
                      )}
                    </td>

                    <td className="py-4 px-3">
                      {resource.featured ? (
                        <span className="text-blue-400 text-xs">
                          Sí
                        </span>
                      ) : (
                        <span className="text-gray-500 text-xs">
                          No
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/resources/${resource.id}`)}
                          disabled={deletingId === resource.id}
                          className="p-2 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 transition"
                          title="Editar recurso"
                        >
                          <FiEdit2 size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteResource(resource)}
                          disabled={deletingId === resource.id}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
                          title="Eliminar recurso"
                        >
                          {deletingId === resource.id ? (
                            <span className="text-xs">...</span>
                          ) : (
                            <FiTrash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="text-xs text-gray-500 mt-4">
              Mostrando {filteredResources.length} de {resources.length} recursos.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
