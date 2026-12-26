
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
  FiGlobe,
  FiEyeOff,
  FiGrid,
  FiList,
  FiCopy,
  FiTrash2,
} from "react-icons/fi";

import { supabase } from "../../lib/supabase";

export default function AdminResources() {
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedFeatured, setSelectedFeatured] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [deletingId, setDeletingId] = useState(null);
  const [fileCounts, setFileCounts] = useState({});
  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [viewMode, setViewMode] = useState("table");
  const [duplicatingId, setDuplicatingId] = useState(null);

  const handleDuplicateResource = async (resource) => {
    const confirmed = window.confirm(
      `¿Deseas crear una copia de "${resource.title}"?\n\nLa copia será un borrador sin portada ni archivos descargables.`
    );

    if (!confirmed) return;

    try {
      setDuplicatingId(resource.id);
      setError("");

      const timestamp = Date.now();

      const baseSlug = resource.slug || "recurso";

      const newResource = {
        title: `Copia de ${resource.title}`,
        title_es: `Copia de ${resource.title_es || resource.title}`,
        slug: `${baseSlug}-copia-${timestamp}`,
        description: resource.description,
        description_es: resource.description_es,
        software: resource.software,
        category_id: resource.category_id,
        subcategory_id: resource.subcategory_id,
        status: "draft",
        featured: false,
        cover_image: null,
      };

      const { data, error } = await supabase
        .from("resources")
        .insert(newResource)
        .select()
        .single();

      if (error) throw error;

      setResources((current) => [data, ...current]);

      setFileCounts((current) => ({
        ...current,
        [data.id]: 0,
      }));

      navigate(`/admin/resources/${data.id}`);

    } catch (err) {
      console.error("Error duplicando recurso:", err);

      setError(
        err.message || "No fue posible duplicar el recurso."
      );
    } finally {
      setDuplicatingId(null);
    }
  };

  const loadResources = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        { data: categoryData, error: categoryError },
        { data: resourceData, error: resourceError },
        { data: subcategoryData, error: subcategoryError },
      ] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name, name_es, slug")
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
            subcategory_id,
            cover_image,
            created_at,
            updated_at
          `)
          .order("created_at", { ascending: false }),
          
          supabase
            .from("subcategories")
            .select("id, category_id, name, name_es, slug, active")
            .order("sort_order", { ascending: true }),
      ]);

      // Consultar archivos asociados a los recursos
        const { data: fileData, error: fileError } = await supabase
          .from("resource_files")
          .select("resource_id");

        if (fileError) throw fileError;

        const counts = (fileData || []).reduce((acc, file) => {
          acc[file.resource_id] = (acc[file.resource_id] || 0) + 1;
          return acc;
        }, {});

        setFileCounts(counts);

      if (categoryError) throw categoryError;
      if (resourceError) throw resourceError;
      if (subcategoryError) throw subcategoryError;

      setCategories(categoryData || []);
      setResources(resourceData || []);
      setSubcategories(subcategoryData || []);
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

const handleToggleStatus = async (resource) => {
  const isPublished = resource.status === "published";

  const newStatus = isPublished ? "draft" : "published";

  const action = isPublished ? "despublicar" : "publicar";

  const confirmed = window.confirm(
    `¿Estás seguro de ${action} "${resource.title}"?`
  );

  if (!confirmed) return;

  try {
    setUpdatingStatusId(resource.id);

    const { error } = await supabase
      .from("resources")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", resource.id);

    if (error) throw error;

    setResources((currentResources) =>
      currentResources.map((item) =>
        item.id === resource.id
          ? { ...item, status: newStatus }
          : item
      )
    );
  } catch (err) {
    console.error("Error actualizando estado:", err);

    setError(
      err.message || "No fue posible actualizar el estado."
    );
  } finally {
    setUpdatingStatusId(null);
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

      const matchesSubcategory =
        selectedSubcategory === "all" ||
        resource.subcategory_id === selectedSubcategory;

      const matchesStatus =
        selectedStatus === "all" ||
        resource.status === selectedStatus;

      const matchesFeatured =
        selectedFeatured === "all" ||
        String(resource.featured) === selectedFeatured;

      const matchesSearch =
        !normalizedSearch ||
        [
          resource.title,
          resource.title_es,
          resource.slug,
          resource.software,
          resource.description,
          resource.description_es,
        ].some((value) =>
          value?.toLowerCase().includes(normalizedSearch)
        );

      return (
        matchesCategory &&
        matchesSubcategory &&
        matchesStatus &&
        matchesFeatured &&
        matchesSearch
      );
    });
  }, [
    resources,
    categories,
    search,
    selectedCategory,
    selectedSubcategory,
    selectedStatus,
    selectedFeatured,
  ]);

  const getCategoryName = (categoryId) => {
    const category = categories.find(
      (item) => item.id === categoryId
    );

    return category?.name_es || category?.name || "Sin categoría";
  };

const availableSubcategories =
  selectedCategory === "all"
    ? subcategories
    : subcategories.filter((subcategory) => {
        const category = categories.find(
          (item) => item.slug === selectedCategory
        );

        return category?.id === subcategory.category_id;
      });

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

      {/* RESOURCE STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

        {/* TOTAL */}
        <div className="rounded-2xl border border-slate-800 bg-[#101827] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Total de recursos
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <FiPackage size={20} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-semibold text-white">
            {resources.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Recursos registrados
          </p>
        </div>

        {/* PUBLISHED */}
        <div className="rounded-2xl border border-slate-800 bg-[#101827] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Publicados
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <FiEye size={20} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-semibold text-emerald-400">
            {resources.filter((r) => r.status === "published").length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Visibles en el sitio web
          </p>
        </div>

        {/* DRAFTS */}
        <div className="rounded-2xl border border-slate-800 bg-[#101827] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Borradores
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <FiEdit2 size={20} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-semibold text-amber-400">
            {resources.filter((r) => r.status === "draft").length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Pendientes de publicación
          </p>
        </div>

      </div>

      <div className="bg-[#101827] border border-white/10 rounded-2xl p-5">
        <div className="flex flex-col lg:flex-row gap-3 mb-6">
          <div className="relative w-full min-w-0">
            <FiSearch
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              size={17}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar recursos..."
              className="w-full h-[46px] rounded-xl border border-slate-800 bg-[#080d19] pl-11 pr-4 text-sm text-slate-200 placeholder:text-slate-500 outline-none transition-colors focus:border-blue-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setSelectedSubcategory("all");
            }}
            className="bg-[#080D19] border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 outline-none focus:border-blue-500"
          >
            <option value="all">Todas las categorías</option>

            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name_es || category.name}
              </option>
            ))}
          </select>
          <select
            value={selectedSubcategory}
            onChange={(e) => setSelectedSubcategory(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-slate-800 bg-[#080d19] px-3 py-3 text-sm text-slate-300 outline-none transition-colors focus:border-blue-500"
>
            <option value="all">Todas las subcategorías</option>

            {availableSubcategories.map((subcategory) => (
              <option key={subcategory.id} value={subcategory.id}>
                {subcategory.name_es || subcategory.name}
              </option>
            ))}
          </select>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-slate-800 bg-[#080d19] px-3 py-3 text-sm text-slate-300 outline-none transition-colors focus:border-blue-500"
          >
            <option value="all">Todos los estados</option>
            <option value="published">Publicados</option>
            <option value="draft">Borradores</option>
          </select>
          <select
            value={selectedFeatured}
            onChange={(e) => setSelectedFeatured(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-slate-800 bg-[#080d19] px-3 py-3 text-sm text-slate-300 outline-none transition-colors focus:border-blue-500"
          >
            <option value="all">Todos los recursos</option>
            <option value="true">Destacados</option>
            <option value="false">No destacados</option>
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
  <div>
    {/* VIEW MODE SELECTOR */}
    <div className="flex items-center justify-end mb-4">
      <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#080D19] p-1">

        <button
          type="button"
          onClick={() => setViewMode("table")}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
            viewMode === "table"
              ? "bg-blue-500/15 text-blue-400"
              : "text-gray-500 hover:text-white"
          }`}
        >
          <FiList size={16} />
          <span>Tabla</span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode("cards")}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
            viewMode === "cards"
              ? "bg-blue-500/15 text-blue-400"
              : "text-gray-500 hover:text-white"
          }`}
        >
          <FiGrid size={16} />
          <span>Tarjetas</span>
        </button>

      </div>
    </div>

    {viewMode === "table" ? (
      <div className="overflow-x-auto">
            
            <table className="w-full text-left min-w-[850px]">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-gray-500">
                  <th className="py-4 px-3 font-medium">Recurso</th>
                  <th className="py-4 px-3 font-medium">Categoría</th>
                  <th className="py-4 px-3 font-medium">Archivos</th>
                  <th className="py-4 px-3 font-medium">Estado</th>
                  <th className="py-4 px-3 font-medium">Fecha</th>
                  <th className="py-4 px-3 font-medium">Destacado</th>
                  <th className="py-4 px-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredResources.map((resource) => {
                  const subcategory = subcategories.find(
                    (item) => item.id === resource.subcategory_id
                  );

                  const fileCount = fileCounts[resource.id] || 0;
                  const coverSrc = resource.cover_image
                    ? resource.cover_image.startsWith("http")
                      ? resource.cover_image
                      : supabase.storage
                          .from("resources")
                          .getPublicUrl(resource.cover_image)
                          .data.publicUrl
                    : null;
                  return (
                    <tr
                      key={resource.id}
                      className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                    >
                      {/* RECURSO */}
                      <td className="py-4 px-3">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="relative w-12 h-12 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-blue-500/10 flex items-center justify-center text-blue-400">
                            <FiFolder size={19} />

                            {coverSrc && (
                              <img
                                src={coverSrc}
                                alt=""
                                className="absolute inset-0 w-full h-full object-cover"
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/admin/resources/${resource.id}`)
                              }
                              className="text-sm text-white font-medium hover:text-blue-400 transition text-left line-clamp-2"
                            >
                              {resource.title}
                            </button>

                            <p className="text-xs text-gray-500 mt-1">
                              {resource.software || resource.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CATEGORÍA Y SUBCATEGORÍA */}
                      <td className="py-4 px-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm text-gray-300">
                            {getCategoryName(resource.category_id)}
                          </span>

                          {subcategory && (
                            <span className="text-xs text-gray-500">
                              {subcategory.name_es || subcategory.name}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* ARCHIVOS */}
                      <td className="py-4 px-3">
                        <span className="inline-flex items-center gap-2 text-xs text-gray-300">
                          <FiFolder size={14} className="text-gray-500" />
                          {fileCount}
                          {fileCount === 1 ? " archivo" : " archivos"}
                        </span>
                      </td>

                      {/* ESTADO */}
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

                      {/* FECHA */}
                      <td className="py-4 px-3 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(resource.created_at).toLocaleDateString("es-CO")}
                      </td>

                      {/* DESTACADO */}
                      <td className="py-4 px-3">
                        {resource.featured ? (
                          <span className="text-blue-400 text-xs">Sí</span>
                        ) : (
                          <span className="text-gray-500 text-xs">No</span>
                        )}
                      </td>

                      {/* ACCIONES */}
                      <td className="py-4 px-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/admin/resources/${resource.id}`)
                            }
                            disabled={deletingId === resource.id}
                            className="p-2 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 transition"
                            title="Editar recurso"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                              type="button"
                              onClick={() => handleDuplicateResource(resource)}
                              disabled={
                                deletingId === resource.id ||
                                duplicatingId === resource.id
                              }
                              className="p-2 rounded-lg text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 transition disabled:opacity-50"
                              title="Duplicar recurso"
                            >
                              {duplicatingId === resource.id ? (
                                <FiRefreshCw size={16} className="animate-spin" />
                              ) : (
                                <FiCopy size={16} />
                              )}
                            </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(resource)}
                            disabled={
                              deletingId === resource.id ||
                              updatingStatusId === resource.id
                            }
                            className={`p-2 rounded-lg transition disabled:opacity-50 ${
                              resource.status === "published"
                                ? "text-gray-400 hover:text-amber-400 hover:bg-amber-500/10"
                                : "text-gray-400 hover:text-green-400 hover:bg-green-500/10"
                            }`}
                            title={
                              resource.status === "published"
                                ? "Despublicar recurso"
                                : "Publicar recurso"
                            }
                          >
                            {updatingStatusId === resource.id ? (
                              <FiRefreshCw size={16} className="animate-spin" />
                            ) : resource.status === "published" ? (
                              <FiEyeOff size={16} />
                            ) : (
                              <FiGlobe size={16} />
                            )}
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
                  );
                })}
              </tbody>
            </table>

            <p className="text-xs text-gray-500 mt-4">
              Mostrando {filteredResources.length} de {resources.length} recursos.
            </p>
          </div>
        
            ) : (
              <div>
                {/* CARDS VIEW */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredResources.map((resource) => {
                    const subcategory = subcategories.find(
                      (item) => item.id === resource.subcategory_id
                    );

                    const fileCount = fileCounts[resource.id] || 0;

                    const coverSrc = resource.cover_image
                      ? resource.cover_image.startsWith("http")
                        ? resource.cover_image
                        : supabase.storage
                            .from("resources")
                            .getPublicUrl(resource.cover_image)
                            .data.publicUrl
                      : null;

                    return (
                      <div
                        key={resource.id}
                        className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101827] transition-all duration-300 hover:border-blue-500/30 hover:bg-[#131e30]"
                      >
                        {/* COVER */}
                        <div className="relative h-48 overflow-hidden bg-[#080D19]">
                          {coverSrc ? (
                            <img
                              src={coverSrc}
                              alt={resource.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-blue-400/50">
                              <FiFolder size={42} />
                            </div>
                          )}

                          {/* STATUS */}
                          <span
                            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md ${
                              resource.status === "published"
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                                : "bg-amber-500/15 text-amber-400 border border-amber-500/20"
                            }`}
                          >
                            {resource.status === "published"
                              ? "Publicado"
                              : "Borrador"}
                          </span>

                          {/* FEATURED */}
                          {resource.featured && (
                            <span className="absolute right-3 top-3 rounded-full border border-blue-500/20 bg-blue-500/15 px-3 py-1 text-xs text-blue-400 backdrop-blur-md">
                              Destacado
                            </span>
                          )}
                        </div>

                        {/* CONTENT */}
                        <div className="p-5">
                          <div className="mb-3">
                            <h3 className="line-clamp-1 text-base font-semibold text-white">
                              {resource.title}
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                              {resource.software || resource.slug}
                            </p>
                          </div>

                          {/* CATEGORY */}
                          <div className="mb-4 flex flex-wrap items-center gap-2">
                            <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-gray-300">
                              {getCategoryName(resource.category_id)}
                            </span>

                            {subcategory && (
                              <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-gray-500">
                                {subcategory.name_es || subcategory.name}
                              </span>
                            )}
                          </div>

                          {/* METADATA */}
                          <div className="flex items-center justify-between border-t border-white/5 pt-4">
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <FiFolder size={14} />
                              <span>
                                {fileCount} {fileCount === 1 ? "archivo" : "archivos"}
                              </span>
                            </div>

                            <span className="text-xs text-gray-500">
                              {new Date(resource.created_at).toLocaleDateString("es-CO")}
                            </span>
                          </div>

                          {/* ACTIONS */}
                          <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/admin/resources/${resource.id}`)
                              }
                              disabled={deletingId === resource.id}
                              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-blue-400 transition hover:bg-blue-500/10 disabled:opacity-50"
                            >
                              <FiEdit2 size={15} />
                              Editar
                            </button>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDuplicateResource(resource)}
                                disabled={
                                  deletingId === resource.id ||
                                  duplicatingId === resource.id
                                }
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-purple-500/10 hover:text-purple-400 disabled:opacity-50"
                                title="Duplicar recurso"
                              >
                                {duplicatingId === resource.id ? (
                                  <FiRefreshCw size={16} className="animate-spin" />
                                ) : (
                                  <FiCopy size={16} />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(resource)}
                                disabled={
                                  deletingId === resource.id ||
                                  updatingStatusId === resource.id
                                }
                                className={`rounded-lg p-2 transition disabled:opacity-50 ${
                                  resource.status === "published"
                                    ? "text-gray-400 hover:bg-amber-500/10 hover:text-amber-400"
                                    : "text-gray-400 hover:bg-green-500/10 hover:text-green-400"
                                }`}
                                title={
                                  resource.status === "published"
                                    ? "Despublicar recurso"
                                    : "Publicar recurso"
                                }
                              >
                                {updatingStatusId === resource.id ? (
                                  <FiRefreshCw size={16} className="animate-spin" />
                                ) : resource.status === "published" ? (
                                  <FiEyeOff size={16} />
                                ) : (
                                  <FiGlobe size={16} />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteResource(resource)}
                                disabled={deletingId === resource.id}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                                title="Eliminar recurso"
                              >
                                {deletingId === resource.id ? (
                                  <FiRefreshCw size={16} className="animate-spin" />
                                ) : (
                                  <FiTrash2 size={16} />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-5 text-xs text-gray-500">
                  Mostrando {filteredResources.length} de {resources.length} recursos.
                </p>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}