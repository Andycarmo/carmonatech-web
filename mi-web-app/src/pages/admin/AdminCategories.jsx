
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
} from "react-icons/fi";

import { supabase } from "../../lib/supabase";

const OFFICIAL_CATEGORIES = ["solidworks", "revit", "apps"];

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [resourceCounts, setResourceCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    name_es: "",
  });

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const [
        { data: categoryData, error: categoryError },
        { data: resourceData, error: resourceError },
      ] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name, name_es, slug, active, sort_order")
          .in("slug", OFFICIAL_CATEGORIES)
          .order("sort_order"),

        supabase
          .from("resources")
          .select("category_id"),
      ]);

      if (categoryError) throw categoryError;
      if (resourceError) throw resourceError;

      const orderedCategories = [...(categoryData || [])].sort(
        (a, b) =>
          OFFICIAL_CATEGORIES.indexOf(a.slug) -
          OFFICIAL_CATEGORIES.indexOf(b.slug)
      );

      const counts = {};

      (resourceData || []).forEach((resource) => {
        counts[resource.category_id] =
          (counts[resource.category_id] || 0) + 1;
      });

      setCategories(orderedCategories);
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

      if (secondError) {
        await supabase
          .from("categories")
          .update({ sort_order: category.sort_order })
          .eq("id", category.id);

        throw secondError;
      }

      await loadCategories();
      setSuccess("Orden actualizado correctamente.");
    } catch (err) {
      console.error("Error modificando orden:", err);
      setError(err.message || "No se pudo modificar el orden.");
    } finally {
      setSavingId(null);
    }
  };

    const startEditing = (category) => {
    setEditingId(category.id);

    setEditForm({
      name: category.name || "",
      name_es: category.name_es || "",
    });

    setError("");
    setSuccess("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({
      name: "",
      name_es: "",
    });
  };

  const saveCategory = async (category) => {
    const name = editForm.name.trim();
    const name_es = editForm.name_es.trim();

    if (!name || !name_es) {
      setError("Debes completar ambos nombres.");
      return;
    }

    setSavingId(category.id);
    setError("");
    setSuccess("");

    try {
      const { data, error: updateError } = await supabase
        .from("categories")
        .update({ name, name_es })
        .eq("id", category.id)
        .select("id, name, name_es, slug, active, sort_order")
        .single();

      if (updateError) throw updateError;

      setCategories((current) =>
        current.map((item) =>
          item.id === category.id ? data : item
        )
      );

      setEditingId(null);
      setSuccess("Categoría actualizada correctamente.");
    } catch (err) {
      console.error("Error guardando categoría:", err);
      setError(err.message || "No se pudo guardar la categoría.");
    } finally {
      setSavingId(null);
    }
  };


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
            Gestiona las categorías de recursos de CarmonaTech.
          </p>
        </div>

        <button
          type="button"
          onClick={loadCategories}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition disabled:opacity-50"
        >
          <FiRefreshCw size={16} />
          Actualizar
        </button>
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

      {/* SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#101827] border border-white/10 rounded-xl p-5">
          <p className="text-sm text-gray-400">Categorías oficiales</p>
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
            {loading
              ? "—"
              : Object.values(resourceCounts).reduce(
                  (total, count) => total + count,
                  0
                )}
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
              No se encontraron categorías oficiales.
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Comprueba los registros de Supabase.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {categories.map((category, index) => (
              <div
                key={category.id}
                className="p-4 rounded-xl border border-white/10 bg-[#080D19]"
              >
                {editingId === category.id ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs text-gray-400 mb-2">
                        Nombre en español
                      </label>

                      <input
                        value={editForm.name_es}
                        onChange={(e) =>
                          setEditForm((current) => ({
                            ...current,
                            name_es: e.target.value,
                          }))
                        }
                        className="w-full bg-[#101827] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-gray-400 mb-2">
                        Nombre en inglés
                      </label>

                      <input
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm((current) => ({
                            ...current,
                            name: e.target.value,
                          }))
                        }
                        className="w-full bg-[#101827] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={savingId !== null}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm"
                      >
                        <FiX size={15} />
                        Cancelar
                      </button>

                      <button
                        type="button"
                        onClick={() => saveCategory(category)}
                        disabled={savingId !== null}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm disabled:opacity-50"
                      >
                        <FiSave size={15} />
                        Guardar
                      </button>
                    </div>
                  </div>
                ) : (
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
                          disabled={savingId !== null}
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
                          disabled={savingId !== null}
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
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
