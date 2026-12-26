
import { useCallback, useEffect, useState } from "react";
import {
  FiTag,
  FiRefreshCw,
  FiPackage,
  FiEye,
  FiEyeOff,
  FiArrowUp,
  FiArrowDown,
  FiEdit2,
  FiSave,
  FiX,
  FiPlus,
  FiTrash2
} from "react-icons/fi";

import { supabase } from "../../lib/supabase";

const slugify = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const emptyForm = {
  name: "",
  name_es: "",
};

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [resourceCounts, setResourceCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingId, setSavingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deletingId, setDeletingId] = useState(null);

  const handleDeleteCategory = async (category) => {
    setDeletingId(category.id);
    setError("");
    setSuccess("");

    try {
      // 1. Consultar subcategorías asociadas
      const { data: subcategories, error: subError } = await supabase
        .from("subcategories")
        .select("id")
        .eq("category_id", category.id);

      if (subError) throw subError;

      // 2. Consultar recursos asociados
      const { data: resources, error: resourceError } = await supabase
        .from("resources")
        .select("id")
        .eq("category_id", category.id);

      if (resourceError) throw resourceError;

      const subcategoryCount = subcategories?.length || 0;
      const resourceCount = resources?.length || 0;

      // 3. Bloquear si tiene contenido relacionado
      if (subcategoryCount > 0 || resourceCount > 0) {
        const messages = [];

        if (subcategoryCount > 0) {
          messages.push(`${subcategoryCount} subcategoría(s)`);
        }

        if (resourceCount > 0) {
          messages.push(`${resourceCount} recurso(s)`);
        }

        setError(
          `No se puede eliminar "${category.name_es || category.name}". ` +
          `Tiene asociados: ${messages.join(" y ")}.`
        );

        return;
      }

      // 4. Confirmar eliminación
      const confirmed = window.confirm(
        `¿Estás seguro de eliminar la categoría "${category.name_es || category.name}"?\n\n` +
        "Esta acción no se puede deshacer."
      );

      if (!confirmed) return;

      // 5. Eliminar categoría
      const { error: deleteError } = await supabase
        .from("categories")
        .delete()
        .eq("id", category.id);

      if (deleteError) throw deleteError;

      // 6. Actualizar interfaz
      setCategories((current) =>
        current.filter((item) => item.id !== category.id)
      );

      setSuccess("Categoría eliminada correctamente.");
    } catch (err) {
      console.error("Error eliminando categoría:", err);
      setError(err.message || "No se pudo eliminar la categoría.");
    } finally {
      setDeletingId(null);
    }
  };

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        { data: categoryData, error: categoryError },
        { data: resourceData, error: resourceError },
      ] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name, name_es, slug, active, sort_order")
          .order("sort_order", { ascending: true }),

        supabase
          .from("resources")
          .select("category_id"),
      ]);

      if (categoryError) throw categoryError;
      if (resourceError) throw resourceError;

      const counts = {};

      (resourceData || []).forEach((resource) => {
        if (!resource.category_id) return;

        counts[resource.category_id] =
          (counts[resource.category_id] || 0) + 1;
      });

      setCategories(categoryData || []);
      setResourceCounts(counts);
    } catch (err) {
      console.error("Error cargando categorías:", err);
      setError(err.message || "No se pudieron cargar las categorías.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const startCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const startEditing = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      name_es: category.name_es || "",
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const name_es = form.name_es.trim();

    if (!name || !name_es) {
      setError("Completa el nombre en inglés y español.");
      return;
    }

    const slug = slugify(name);

    if (!slug) {
      setError("No se pudo generar un slug válido.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        // Actualizar nombres sin modificar el slug existente.
        const { error: updateError } = await supabase
          .from("categories")
          .update({
            name,
            name_es,
          })
          .eq("id", editingId);

        if (updateError) throw updateError;

        setSuccess("Categoría actualizada correctamente.");
      } else {
        // Evitar slugs duplicados antes de insertar.
        const { data: existing, error: checkError } = await supabase
          .from("categories")
          .select("id")
          .eq("slug", slug)
          .maybeSingle();

        if (checkError) throw checkError;

        if (existing) {
          throw new Error(
            "Ya existe una categoría con ese slug. Cambia el nombre en inglés."
          );
        }

        const nextOrder =
          categories.length > 0
            ? Math.max(...categories.map((item) => item.sort_order || 0)) + 1
            : 0;

        const { error: insertError } = await supabase
          .from("categories")
          .insert({
            name,
            name_es,
            slug,
            active: true,
            sort_order: nextOrder,
          });

        if (insertError) throw insertError;

        setSuccess("Categoría creada correctamente.");
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      console.error("Error guardando categoría:", err);
      setError(err.message || "No se pudo guardar la categoría.");
    } finally {
      setSaving(false);
    }
  };

  const toggleCategory = async (category) => {
    const nextActive = !category.active;

    if (
      !nextActive &&
      !window.confirm(
        `¿Deseas desactivar "${category.name_es || category.name}"?`
      )
    ) {
      return;
    }

    setSavingId(category.id);
    setError("");
    setSuccess("");

    try {
      const { error: updateError } = await supabase
        .from("categories")
        .update({ active: nextActive })
        .eq("id", category.id);

      if (updateError) throw updateError;

      setCategories((current) =>
        current.map((item) =>
          item.id === category.id
            ? { ...item, active: nextActive }
            : item
        )
      );

      setSuccess(
        `Categoría ${nextActive ? "activada" : "desactivada"} correctamente.`
      );
    } catch (err) {
      console.error("Error actualizando categoría:", err);
      setError(err.message || "No se pudo actualizar la categoría.");
    } finally {
      setSavingId(null);
    }
  };

  const changeOrder = async (category, direction) => {
    const currentIndex = categories.findIndex(
      (item) => item.id === category.id
    );

    const targetIndex = currentIndex + direction;

    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const target = categories[targetIndex];

    setSavingId(category.id);
    setError("");
    setSuccess("");

    try {
      const { error: firstError } = await supabase
        .from("categories")
        .update({ sort_order: target.sort_order })
        .eq("id", category.id);

      if (firstError) throw firstError;

      const { error: secondError } = await supabase
        .from("categories")
        .update({ sort_order: category.sort_order })
        .eq("id", target.id);

      if (secondError) throw secondError;

      await loadCategories();
      setSuccess("Orden actualizado correctamente.");
    } catch (err) {
      console.error("Error modificando orden:", err);
      setError(err.message || "No se pudo modificar el orden.");
    } finally {
      setSavingId(null);
    }
  };

  const totalResources = Object.values(resourceCounts).reduce(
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
            Categorías
          </h1>

          <p className="text-gray-400 mt-2">
            Crea y administra las categorías de recursos de CarmonaTech.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={loadCategories}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition disabled:opacity-50"
          >
            <FiRefreshCw size={16} />
            Actualizar
          </button>

          <button
            type="button"
            onClick={startCreate}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm transition"
          >
            <FiPlus size={17} />
            Nueva categoría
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

      {/* CREATE / EDIT FORM */}
      {showForm && (
        <section className="bg-[#101827] border border-blue-500/20 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-white">
                {editingId ? "Editar categoría" : "Crear categoría"}
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Define los nombres en ambos idiomas.
              </p>
            </div>

            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="p-2 text-gray-400 hover:text-white"
            >
              <FiX size={20} />
            </button>
          </div>

          <form onSubmit={handleSave}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Nombre en inglés *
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
                  placeholder="Ej. Electrical Engineering"
                  className="w-full bg-[#080D19] border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Nombre en español *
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
                  placeholder="Ej. Ingeniería eléctrica"
                  className="w-full bg-[#080D19] border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {!editingId && form.name.trim() && (
              <p className="text-xs text-gray-500 mt-3">
                Slug generado automáticamente:{" "}
                <span className="text-blue-400">{slugify(form.name)}</span>
              </p>
            )}

            {editingId && (
              <p className="text-xs text-gray-500 mt-3">
                El slug actual se conservará para proteger las rutas existentes.
              </p>
            )}

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="px-4 py-2.5 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 text-sm"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm disabled:opacity-50"
              >
                <FiSave size={15} />
                {saving ? "Guardando..." : "Guardar categoría"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Total categorías</p>
          <p className="text-2xl font-semibold text-white mt-2">
            {loading ? "—" : categories.length}
          </p>
        </div>

        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Categorías activas</p>
          <p className="text-2xl font-semibold text-green-400 mt-2">
            {loading
              ? "—"
              : categories.filter((item) => item.active).length}
          </p>
        </div>

        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Recursos asociados</p>
          <p className="text-2xl font-semibold text-blue-400 mt-2">
            {loading ? "—" : totalResources}
          </p>
        </div>
      </div>

      {/* CATEGORY LIST */}
      <div className="bg-[#101827] border border-white/10 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold">
            Categorías registradas
          </h2>

          <span className="text-xs text-gray-500">
            {categories.length} categorías
          </span>
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center gap-3 text-gray-400">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm">Cargando categorías...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="py-16 text-center">
            <FiTag className="mx-auto text-gray-600 mb-4" size={34} />
            <p className="text-white font-medium">
              Todavía no hay categorías.
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Crea tu primera categoría para comenzar.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {categories.map((category, index) => (
              <div
                key={category.id}
                className="p-4 rounded-xl border border-white/10 bg-[#080D19]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <FiTag size={19} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-white font-medium">
                        {category.name_es || category.name}
                      </h3>

                      <p className="text-xs text-gray-500 mt-1">
                        {category.name} · {category.slug}
                      </p>

                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                        <FiPackage size={13} />
                        {resourceCounts[category.id] || 0} recursos
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        category.active
                          ? "bg-green-500/10 text-green-400"
                          : "bg-gray-500/10 text-gray-400"
                      }`}
                    >
                      {category.active ? "Activa" : "Inactiva"}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Editar"
                        disabled={savingId !== null || deletingId !== null}
                        onClick={() => startEditing(category)}
                        className="p-2 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 disabled:opacity-30"
                      >
                        <FiEdit2 size={16} />
                      </button>

                      <button
                        type="button"
                        title="Subir"
                        disabled={index === 0 || savingId !== null}
                        onClick={() => changeOrder(category, -1)}
                        className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 disabled:opacity-30"
                      >
                        <FiArrowUp size={16} />
                      </button>

                      <button
                        type="button"
                        title="Bajar"
                        disabled={
                          index === categories.length - 1 ||
                          savingId !== null
                        }
                        onClick={() => changeOrder(category, 1)}
                        className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 disabled:opacity-30"
                      >
                        <FiArrowDown size={16} />
                      </button>

                      <button
                        type="button"
                        disabled={savingId !== null || deletingId !== null}
                        onClick={() => toggleCategory(category)}
                        className={`p-2 rounded-lg transition disabled:opacity-30 ${
                          category.active
                            ? "text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                            : "text-gray-400 hover:text-green-400 hover:bg-green-500/10"
                        }`}
                        title={category.active ? "Desactivar" : "Activar"}
                      >
                        {category.active ? (
                          <FiEyeOff size={17} />
                        ) : (
                          <FiEye size={17} />
                        )}
                      </button>
                      <button
                        type="button"
                        title="Eliminar categoría"
                        disabled={savingId !== null || deletingId !== null}
                        onClick={() => handleDeleteCategory(category)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30"
                      >
                        {deletingId === category.id ? (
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
        )}
      </div>
    </div>
  );
}
