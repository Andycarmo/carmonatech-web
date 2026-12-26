
import { useCallback, useEffect, useState } from "react";
import {
  FiLayers,
  FiPlus,
  FiRefreshCw,
  FiPackage,
  FiEye,
  FiEyeOff,
  FiArrowUp,
  FiArrowDown,
  FiEdit2,
  FiSave,
  FiX,
  FiTrash2,
} from "react-icons/fi";

import { supabase } from "../../lib/supabase";

const emptyForm = {
  category_id: "",
  name: "",
  name_es: "",
};

const slugify = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function AdminSubcategories() {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [resourceCounts, setResourceCounts] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deletingId, setDeletingId] = useState(null);

  const handleDeleteSubcategory = async (subcategory) => {
    setDeletingId(subcategory.id);
    setError("");
    setSuccess("");

    try {
      // 1. Consultar recursos asociados
      const { data: resources, error: resourceError } = await supabase
        .from("resources")
        .select("id")
        .eq("subcategory_id", subcategory.id);

      if (resourceError) throw resourceError;

      const resourceCount = resources?.length || 0;

      // 2. Impedir eliminación si existen recursos
      if (resourceCount > 0) {
        setError(
          `No se puede eliminar "${subcategory.name_es || subcategory.name}". ` +
          `Tiene ${resourceCount} recurso(s) asociado(s).`
        );

        return;
      }

      // 3. Confirmar eliminación
      const confirmed = window.confirm(
        `¿Estás seguro de eliminar la subcategoría "${subcategory.name_es || subcategory.name}"?\n\n` +
        "Esta acción no se puede deshacer."
      );

      if (!confirmed) return;

      // 4. Eliminar de Supabase
      const { error: deleteError } = await supabase
        .from("subcategories")
        .delete()
        .eq("id", subcategory.id);

      if (deleteError) throw deleteError;

      // 5. Actualizar listado
      setSubcategories((current) =>
        current.filter((item) => item.id !== subcategory.id)
      );

      setSuccess("Subcategoría eliminada correctamente.");
    } catch (err) {
      console.error("Error eliminando subcategoría:", err);
      setError(err.message || "No se pudo eliminar la subcategoría.");
    } finally {
      setDeletingId(null);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        { data: categoryData, error: categoryError },
        { data: subcategoryData, error: subcategoryError },
        { data: resourceData, error: resourceError },
      ] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name, name_es, slug, active")
          .order("sort_order"),

        supabase
          .from("subcategories")
          .select("*")
          .order("sort_order"),

        supabase
          .from("resources")
          .select("subcategory_id"),
      ]);

      if (categoryError) throw categoryError;
      if (subcategoryError) throw subcategoryError;
      if (resourceError) throw resourceError;

      const counts = {};

      (resourceData || []).forEach((resource) => {
        if (resource.subcategory_id) {
          counts[resource.subcategory_id] =
            (counts[resource.subcategory_id] || 0) + 1;
        }
      });

      setCategories(categoryData || []);
      setSubcategories(subcategoryData || []);
      setResourceCounts(counts);
    } catch (err) {
      console.error("Error cargando subcategorías:", err);
      setError(err.message || "No se pudieron cargar los datos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const startEditing = (subcategory) => {
    setForm({
      category_id: subcategory.category_id,
      name: subcategory.name || "",
      name_es: subcategory.name_es || "",
    });

    setEditingId(subcategory.id);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const saveSubcategory = async (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const name_es = form.name_es.trim();
    const category_id = form.category_id;

    if (!category_id || !name || !name_es) {
      setError("Completa la categoría y ambos nombres.");
      return;
    }

    const slug = editingId
      ? subcategories.find((item) => item.id === editingId)?.slug
      : slugify(name);

    if (!slug) {
      setError("No se pudo generar el slug.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const duplicateQuery = supabase
        .from("subcategories")
        .select("id")
        .eq("category_id", category_id)
        .eq("slug", slug);

      const { data: duplicates, error: duplicateError } =
        await duplicateQuery;

      if (duplicateError) throw duplicateError;

      const hasDuplicate = (duplicates || []).some(
        (item) => item.id !== editingId
      );

      if (hasDuplicate) {
        throw new Error(
          "Ya existe una subcategoría con ese slug dentro de esta categoría."
        );
      }

      if (editingId) {
        const { error: updateError } = await supabase
          .from("subcategories")
          .update({
            category_id,
            name,
            name_es,
          })
          .eq("id", editingId);

        if (updateError) throw updateError;

        setSuccess("Subcategoría actualizada correctamente.");
      } else {
        const nextOrder =
          subcategories.length > 0
            ? Math.max(...subcategories.map((item) => item.sort_order || 0)) + 1
            : 0;

        const { error: insertError } = await supabase
          .from("subcategories")
          .insert({
            category_id,
            name,
            name_es,
            slug,
            active: true,
            sort_order: nextOrder,
          });

        if (insertError) throw insertError;

        setSuccess("Subcategoría creada correctamente.");
      }

      resetForm();
      await loadData();
    } catch (err) {
      console.error("Error guardando subcategoría:", err);
      setError(err.message || "No se pudo guardar la subcategoría.");
    } finally {
      setSaving(false);
    }
  };

  const toggleSubcategory = async (subcategory) => {
    const nextActive = !subcategory.active;

    if (
      !nextActive &&
      !window.confirm(
        `¿Deseas desactivar "${subcategory.name_es || subcategory.name}"?`
      )
    ) {
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { error: updateError } = await supabase
        .from("subcategories")
        .update({ active: nextActive })
        .eq("id", subcategory.id);

      if (updateError) throw updateError;

      setSuccess(
        `Subcategoría ${nextActive ? "activada" : "desactivada"} correctamente.`
      );

      await loadData();
    } catch (err) {
      setError(err.message || "No se pudo actualizar la subcategoría.");
    } finally {
      setSaving(false);
    }
  };

  const changeOrder = async (subcategory, direction) => {
    const siblings = subcategories.filter(
      (item) => item.category_id === subcategory.category_id
    );

    const currentIndex = siblings.findIndex(
      (item) => item.id === subcategory.id
    );

    const target = siblings[currentIndex + direction];

    if (!target) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { error: firstError } = await supabase
        .from("subcategories")
        .update({ sort_order: target.sort_order })
        .eq("id", subcategory.id);

      if (firstError) throw firstError;

      const { error: secondError } = await supabase
        .from("subcategories")
        .update({ sort_order: subcategory.sort_order })
        .eq("id", target.id);

      if (secondError) throw secondError;

      setSuccess("Orden actualizado correctamente.");
      await loadData();
    } catch (err) {
      setError(err.message || "No se pudo modificar el orden.");
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const getCategory = (categoryId) =>
    categories.find((item) => item.id === categoryId);

  const activeCount = subcategories.filter(
    (item) => item.active
  ).length;

  const resourceTotal = Object.values(resourceCounts).reduce(
    (total, count) => total + count,
    0
  );

  return (
    <div className="max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-blue-400 mb-2">
            ADMINISTRACIÓN DE CONTENIDO
          </p>

          <h1 className="text-3xl font-semibold text-white">
            Subcategorías
          </h1>

          <p className="text-gray-400 mt-2">
            Organiza los recursos dentro de sus respectivas categorías.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading || saving}
            className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition disabled:opacity-50"
          >
            <FiRefreshCw size={16} />
            Actualizar
          </button>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
              setError("");
              setSuccess("");
            }}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition"
          >
            <FiPlus size={17} />
            Nueva subcategoría
          </button>
        </div>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="mb-5 p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-sm text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 p-4 rounded-xl border border-green-500/20 bg-green-500/5 text-sm text-green-400">
          {success}
        </div>
      )}

      {/* FORM */}
      {showForm && (
        <form
          onSubmit={saveSubcategory}
          className="mb-6 bg-[#101827] border border-blue-500/20 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-white font-semibold">
              {editingId ? "Editar subcategoría" : "Nueva subcategoría"}
            </h2>

            <button
              type="button"
              onClick={resetForm}
              className="text-gray-400 hover:text-white"
            >
              <FiX size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-2">
                Categoría principal
              </label>

              <select
                required
                value={form.category_id}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    category_id: e.target.value,
                  }))
                }
                className="w-full bg-[#080D19] border border-white/10 rounded-lg px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
              >
                <option value="">Seleccionar categoría</option>

                {categories.filter((item) => item.active).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name_es || category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-2">
                Nombre en español
              </label>

              <input
                required
                value={form.name_es}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    name_es: e.target.value,
                  }))
                }
                placeholder="Ingeniería eléctrica"
                className="w-full bg-[#080D19] border border-white/10 rounded-lg px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-2">
                Nombre en inglés
              </label>

              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    name: e.target.value,
                  }))
                }
                placeholder="Electrical Engineering"
                className="w-full bg-[#080D19] border border-white/10 rounded-lg px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {!editingId && form.name && (
            <p className="text-xs text-gray-500 mt-4">
              Slug generado:{" "}
              <span className="text-blue-400">{slugify(form.name)}</span>
            </p>
          )}

          {editingId && (
            <p className="text-xs text-gray-500 mt-4">
              El slug existente se conservará al editar.
            </p>
          )}

          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="px-4 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm disabled:opacity-50"
            >
              <FiSave size={15} />
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      )}

      {/* SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Subcategorías</p>
          <p className="text-2xl font-semibold text-white mt-2">
            {loading ? "—" : subcategories.length}
          </p>
        </div>

        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Subcategorías activas</p>
          <p className="text-2xl font-semibold text-green-400 mt-2">
            {loading ? "—" : activeCount}
          </p>
        </div>

        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Recursos asociados</p>
          <p className="text-2xl font-semibold text-blue-400 mt-2">
            {loading ? "—" : resourceTotal}
          </p>
        </div>
      </div>

      {/* LIST */}
      <div className="bg-[#101827] border border-white/10 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold">
            Subcategorías registradas
          </h2>

          <span className="text-xs text-gray-500">
            {subcategories.length} subcategorías
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-400">
            Cargando subcategorías...
          </div>
        ) : subcategories.length === 0 ? (
          <div className="py-16 text-center">
            <FiLayers className="mx-auto text-gray-600 mb-4" size={34} />
            <p className="text-white font-medium">
              No hay subcategorías registradas.
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Crea la primera subcategoría para comenzar.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {categories.map((category) => {
              const items = subcategories
                .filter((item) => item.category_id === category.id)
                .sort((a, b) => a.sort_order - b.sort_order);

              if (!items.length) return null;

              return (
                <div key={category.id} className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs uppercase tracking-wider text-blue-400">
                      {category.name_es || category.name}
                    </span>
                    <span className="text-xs text-gray-600">
                      · {items.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {items.map((subcategory, index) => (
                      <div
                        key={subcategory.id}
                        className="p-4 rounded-xl border border-white/10 bg-[#080D19]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                              <FiLayers size={18} />
                            </div>

                            <div className="min-w-0">
                              <h3 className="text-white font-medium">
                                {subcategory.name_es || subcategory.name}
                              </h3>

                              <p className="text-xs text-gray-500 mt-1">
                                {subcategory.name} · {subcategory.slug}
                              </p>

                              <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                                <FiPackage size={13} />
                                {resourceCounts[subcategory.id] || 0} recursos
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs ${
                                subcategory.active
                                  ? "bg-green-500/10 text-green-400"
                                  : "bg-gray-500/10 text-gray-400"
                              }`}
                            >
                              {subcategory.active ? "Activa" : "Inactiva"}
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                title="Editar"
                                disabled={saving}
                                onClick={() => startEditing(subcategory)}
                                className="p-2 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 disabled:opacity-30"
                              >
                                <FiEdit2 size={16} />
                              </button>

                              <button
                                type="button"
                                title="Subir"
                                disabled={index === 0 || saving}
                                onClick={() => changeOrder(subcategory, -1)}
                                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 disabled:opacity-30"
                              >
                                <FiArrowUp size={16} />
                              </button>

                              <button
                                type="button"
                                title="Bajar"
                                disabled={index === items.length - 1 || saving}
                                onClick={() => changeOrder(subcategory, 1)}
                                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 disabled:opacity-30"
                              >
                                <FiArrowDown size={16} />
                              </button>

                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => toggleSubcategory(subcategory)}
                                title={subcategory.active ? "Desactivar" : "Activar"}
                                className="p-2 rounded-lg text-gray-400 hover:text-white disabled:opacity-30"
                              >
                                {subcategory.active ? (
                                  <FiEyeOff size={17} />
                                ) : (
                                  <FiEye size={17} />
                                )}
                              </button>
                              <button
                                type="button"
                                title="Eliminar subcategoría"
                                disabled={saving || deletingId !== null}
                                onClick={() => handleDeleteSubcategory(subcategory)}
                                className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30"
                              >
                                {deletingId === subcategory.id ? (
                                  <span className="text-xs">...</span>
                                ) : (
                                  <FiTrash2 size={17} />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
