import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useUnsavedChanges } from "../../admin/UnsavedChangesContext";
import {
  FiArrowLeft,
  FiUploadCloud,
  FiImage,
  FiFile,
  FiTrash2,
  FiStar,
  FiSave,
  FiGlobe,
} from "react-icons/fi";

import { supabase } from "../../lib/supabase";

const slugify = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getExtension = (fileName) =>
  fileName.split(".").pop()?.toUpperCase() || "FILE";

const safeFileName = (fileName) =>
  fileName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-");


const MAX_FILE_SIZE = 50 * 1024 * 1024;
const MAX_COVER_SIZE = 5 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [
  "RFA", "RVT",
  "SLDPRT", "SLDASM", "SLDDRW",
  "STEP", "STP", "STL",
  "IGES", "IGS",
  "PDF", "ZIP", "RAR", "7Z",
  "EXE", "MSI", "APK",
  "DWG", "DXF",
  "PNG", "JPG", "JPEG", "WEBP",
];

const formatBytes = (bytes = 0) => {
  if (!bytes) return "0 KB";

  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  return `${(bytes / 1024).toFixed(0)} KB`;
};

const getFileInfo = (file) => {
  const name = file.name || file.file_name || "";
  const format =
    file.file_format || getExtension(name);

  const size = file.size ?? file.file_size ?? 0;

  return {
    name,
    format: format.toUpperCase(),
    size,
    isZip: format.toUpperCase() === "ZIP",
    isPdf: format.toUpperCase() === "PDF",
  };
};

export default function AdminResourceForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { setHasUnsavedChanges } = useUnsavedChanges();

  const [form, setForm] = useState({
    title: "",
    title_es: "",
    description: "",
    description_es: "",
    category_id: "",
    subcategory_id: "",
    software: "",
    featured: false,
    status: "draft",
  });

  const [initialForm, setInitialForm] = useState(null);
  const [initialFilesSnapshot, setInitialFilesSnapshot] = useState([]);

  const [cover, setCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [existingCover, setExistingCover] = useState("");
  const [files, setFiles] = useState([]);
  const [deletedFiles, setDeletedFiles] = useState([]);
  const [primaryIndex, setPrimaryIndex] = useState(0);

  const emptyForm = {
    title: "",
    title_es: "",
    description: "",
    description_es: "",
    category_id: "",
    subcategory_id: "",
    software: "",
    featured: false,
    status: "draft",
  };

  const currentFilesSnapshot = files.map((file, index) => ({
    id: file.id || null,
    name: file.name || file.file_name,
    size: file.size ?? file.file_size ?? 0,
    is_primary: index === primaryIndex,
  }));

  const hasChanges =
    JSON.stringify(form) !== JSON.stringify(initialForm || emptyForm) ||
    Boolean(cover) ||
    JSON.stringify(currentFilesSnapshot) !==
      JSON.stringify(initialFilesSnapshot);

useEffect(() => {
  if (cover) {
    const previewUrl = URL.createObjectURL(cover);

    setCoverPreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }

  if (existingCover) {
    const { data } = supabase.storage
      .from("resources")
      .getPublicUrl(existingCover);

    setCoverPreview(data.publicUrl);
    console.log("URL pública de portada:", data.publicUrl);
    return;
  }

  setCoverPreview("");
}, [cover, existingCover]);

    const loadResource = async () => {
      if (!id) return;

      setLoadingCategories(true);

      const { data, error } = await supabase
        .from("resources")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        setError("No se pudo cargar el recurso: " + error.message);
        setLoadingCategories(false);
        return;
      }

      setForm({
        title: data.title || "",
        title_es: data.title_es || "",
        description: data.description || "",
        description_es: data.description_es || "",
        category_id: data.category_id || "",
        subcategory_id: data.subcategory_id || "",
        software: data.software || "",
        featured: data.featured || false,
        status: data.status || "draft",
      });
      setInitialForm({
        title: data.title || "",
        title_es: data.title_es || "",
        description: data.description || "",
        description_es: data.description_es || "",
        category_id: data.category_id || "",
        subcategory_id: data.subcategory_id || "",
        software: data.software || "",
        featured: data.featured || false,
        status: data.status || "draft",
      });

      setExistingCover(data.cover_image || "");
      console.log("Portada recuperada de Supabase:", data.cover_image);

      const { data: existingFiles, error: filesError } = await supabase
        .from("resource_files")
        .select("*")
        .eq("resource_id", id)
        .order("sort_order", { ascending: true });

      if (filesError) {
        setError("No se pudieron cargar los archivos: " + filesError.message);
        return;
      }

      setFiles(existingFiles || []);
      setDeletedFiles([]);

      const mainFileIndex = (existingFiles || []).findIndex(
        (file) => file.is_primary
      );

      const selectedPrimaryIndex = mainFileIndex >= 0 ? mainFileIndex : 0;

      setPrimaryIndex(selectedPrimaryIndex);

      setInitialFilesSnapshot(
        (existingFiles || []).map((file, index) => ({
          id: file.id,
          name: file.file_name,
          size: file.file_size,
          is_primary: index === selectedPrimaryIndex,
        }))
      );

      setLoadingCategories(false);
    };

    useEffect(() => {
      const loadCategories = async () => {
        setLoadingCategories(true);
        setError("");

        try {
          const [
            { data: categoryData, error: categoryError },
            { data: subcategoryData, error: subcategoryError },
          ] = await Promise.all([
            supabase
              .from("categories")
              .select("id, name, name_es, slug, active")
              .order("sort_order"),

            supabase
              .from("subcategories")
              .select("id, category_id, name, name_es, slug, active, sort_order")
              .order("sort_order"),
          ]);

          if (categoryError) throw categoryError;
          if (subcategoryError) throw subcategoryError;

          setCategories(categoryData || []);
          setSubcategories(subcategoryData || []);
        } catch (err) {
          console.error("Error cargando categorías y subcategorías:", err);
          setError(err.message || "No se pudieron cargar las categorías.");
        } finally {
          setLoadingCategories(false);
        }
      };

      loadCategories();

      if (id) {
        loadResource();
      }
    }, [id]);

    useEffect(() => {
      setHasUnsavedChanges(hasChanges);

      const handleBeforeUnload = (event) => {
        if (!hasChanges) return;

        event.preventDefault();
        event.returnValue = "";
      };

      window.addEventListener("beforeunload", handleBeforeUnload);

      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
        setHasUnsavedChanges(false);
      };
    }, [hasChanges, setHasUnsavedChanges]);

    const updateField = (field, value) => {
      setForm((current) => ({
        ...current,
        [field]: value,
      }));
    };

    const handleFiles = (event) => {
      const selected = Array.from(event.target.files || []);

      const validFiles = [];
      const errors = [];

      const existingNames = files.map((file) =>
        (file.name || file.file_name).toLowerCase()
      );

      selected.forEach((file) => {
        const extension = getExtension(file.name);
        const normalizedName = file.name.toLowerCase();

        if (!ALLOWED_EXTENSIONS.includes(extension)) {
          errors.push(`${file.name}: formato no permitido.`);
          return;
        }

        if (file.size > MAX_FILE_SIZE) {
          errors.push(`${file.name}: supera el límite de 50 MB.`);
          return;
        }

        if (existingNames.includes(normalizedName)) {
          errors.push(`${file.name}: este archivo ya fue agregado.`);
          return;
        }

        existingNames.push(normalizedName);
        validFiles.push(file);
      });

      setError(errors.join(" "));

      setFiles((current) => {
        const next = [...current, ...validFiles];

        if (current.length === 0 && validFiles.length > 0) {
          setPrimaryIndex(0);
        }

        return next;
      });

      event.target.value = "";
    };

    const handleCover = (event) => {
      const selected = event.target.files?.[0];

      if (!selected) return;

      if (!["PNG", "JPG", "JPEG", "WEBP"].includes(getExtension(selected.name))) {
        setError("La portada debe ser una imagen PNG, JPG o WEBP.");
        event.target.value = "";
        return;
      }

      if (selected.size > MAX_COVER_SIZE) {
        setError("La imagen de portada no puede superar los 5 MB.");
        event.target.value = "";
        return;
      }

      setError("");
      setCover(selected);
      event.target.value = "";
    };

    const removeFile = (index) => {
        const fileToRemove = files[index];

        // Registrar archivos que ya existen en Supabase
        if (fileToRemove?.id) {
          setDeletedFiles((current) => [...current, fileToRemove]);
        }

        setFiles((current) => current.filter((_, i) => i !== index));

        setPrimaryIndex((current) => {
          if (index === current) return 0;
          if (index < current) return current - 1;
          return current;
        });
      };


const handleSave = async (event) => {
  event.preventDefault();
  setError("");

  if (!form.title.trim()) {
    setError("El título es obligatorio.");
    return;
  }

  if (!form.category_id) {
    setError("Selecciona una categoría.");
    return;
  }

  if (cover && cover.size > MAX_COVER_SIZE) {
    setError("La imagen de portada no puede superar los 5 MB.");
    return;
  }

  if (form.status === "published" && files.length === 0) {
    setError(
      "Para publicar un recurso debes agregar al menos un archivo descargable."
    );
    return;
  }

  const oversizedFile = files.find(
    (file) => !file.id && file.size > MAX_FILE_SIZE
  );

  if (oversizedFile) {
    setError(`El archivo ${oversizedFile.name} supera los 50 MB.`);
    return;
  }

  if (!files[primaryIndex]) {
    setError("Selecciona el archivo principal.");
    return;
  }

  const slug = slugify(form.title);

  if (!slug) {
    setError("No se pudo generar un identificador válido.");
    return;
  }

  setSaving(true);

  const uploadedPaths = [];
  let resourceId = id || null;
  let isNewResource = !isEditing;

  try {
    // 1. Crear o actualizar recurso
    const resourcePayload = {
      title: form.title.trim(),
      title_es: form.title_es.trim() || form.title.trim(),
      description: form.description.trim(),
      description_es: form.description_es.trim(),
      category_id: form.category_id,
      subcategory_id: form.subcategory_id || null,
      software: form.software.trim(),
      slug,
      featured: form.featured,
      status: form.status,
    };

    let resource;

    if (isEditing) {
      const { data, error } = await supabase
        .from("resources")
        .update(resourcePayload)
        .eq("id", id)
        .select();

      console.log("Respuesta Supabase:", { data, error });

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error(
          "Supabase no actualizó ningún registro. Revisa los permisos RLS."
        );
      }

      resource = data[0];
    } else {
      const { data, error } = await supabase
        .from("resources")
        .insert(resourcePayload)
        .select()
        .single();

      if (error) throw error;
      resource = data;
      resourceId = resource.id;
    }

    // 2. Preparar portada
    const previousCoverPath = resource.cover_image || null;
    let coverPath = previousCoverPath;

    if (cover) {
      const imagePath =
        `covers/${resourceId}/${Date.now()}-${safeFileName(cover.name)}`;

      const { error } = await supabase.storage
        .from("resources")
        .upload(imagePath, cover, {
          contentType: cover.type || "application/octet-stream",
          upsert: false,
        });

      if (error) throw error;

      uploadedPaths.push(imagePath);
      coverPath = imagePath;
    }

    // 3. Procesar archivos nuevos y existentes
    const category = categories.find(
      (item) => item.id === form.category_id
    );

    const categorySlug = category?.slug || "general";
    const subcategory = subcategories.find(
      (item) => item.id === form.subcategory_id
    );

    const subcategorySlug = subcategory?.slug;

    const finalFiles = [];

    for (let index = 0; index < files.length; index++) {
      const file = files[index];

      if (file.id) {
        finalFiles.push({
          id: file.id,
          resource_id: resourceId,
          file_name: file.file_name,
          file_path: file.file_path,
          file_format: file.file_format,
          file_size: file.file_size,
          is_primary: index === primaryIndex,
          sort_order: index,
        });
      } else {
        const resourceFolder = subcategorySlug
          ? `${categorySlug}/${subcategorySlug}/${slug}`
          : `${categorySlug}/${slug}`;

        const filePath =
          `${resourceFolder}/${Date.now()}-${index}-${safeFileName(file.name)}`;

        const { error } = await supabase.storage
          .from("resources")
          .upload(filePath, file, {
            contentType: file.type || "application/octet-stream",
            upsert: false,
          });

        if (error) throw error;

        uploadedPaths.push(filePath);

        finalFiles.push({
          resource_id: resourceId,
          file_name: file.name,
          file_path: filePath,
          file_format: getExtension(file.name),
          file_size: file.size,
          is_primary: index === primaryIndex,
          sort_order: index,
        });
      }
    }

    // 4. Actualizar portada
    const { error: coverUpdateError } = await supabase
      .from("resources")
      .update({ cover_image: coverPath })
      .eq("id", resourceId);

    if (coverUpdateError) throw coverUpdateError;

    // Eliminar portada anterior después de actualizar correctamente
    if (
      cover &&
      previousCoverPath &&
      previousCoverPath !== coverPath
    ) {
      const { data: removedFiles, error: oldCoverError } =
        await supabase.storage
          .from("resources")
          .remove([previousCoverPath]);

      console.log("Portada anterior eliminada:", removedFiles);
      console.log("Error al eliminar portada:", oldCoverError);

      if (oldCoverError) {
        setError(
          "La portada nueva se guardó, pero no se pudo eliminar la anterior: " +
          oldCoverError.message
        );
      }
    }

    // 5. Eliminar registros de archivos retirados
    if (deletedFiles.length > 0) {
      const deletedIds = deletedFiles.map((file) => file.id);
      const deletedPaths = deletedFiles.map((file) => file.file_path);

      const { error } = await supabase
        .from("resource_files")
        .delete()
        .in("id", deletedIds);

      if (error) throw error;

      const { error: storageError } = await supabase.storage
        .from("resources")
        .remove(deletedPaths);

      if (storageError) {
        console.error("Error eliminando archivos del Storage:", storageError);
      }
    }

    // 6. Actualizar archivos existentes
    for (const file of finalFiles.filter((item) => item.id)) {
      const { error } = await supabase
        .from("resource_files")
        .update({
          is_primary: file.is_primary,
          sort_order: file.sort_order,
        })
        .eq("id", file.id);

      if (error) throw error;
    }

    // 7. Insertar archivos nuevos
    const newFiles = finalFiles.filter((file) => !file.id);

    if (newFiles.length > 0) {
      const { error } = await supabase
        .from("resource_files")
        .insert(newFiles);

      if (error) throw error;
    }

    navigate("/admin/resources");

  } catch (err) {
      console.error("Error guardando recurso:", err);

      // Limpiar únicamente los archivos nuevos de esta operación
      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("resources")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error(
            "Error limpiando archivos nuevos:",
            cleanupError
          );
        }
      }

      const errorMessage = isEditing
        ? `El recurso pudo quedar parcialmente actualizado. ${err.message}`
        : err.message || "No fue posible guardar el recurso.";

      setError(errorMessage);

    } finally {
      setSaving(false);
    }
};

const totalFileSize = files.reduce((total, file) => {
  return total + (file.size ?? file.file_size ?? 0);
}, 0);

const zipCount = files.filter(
  (file) => getFileInfo(file).isZip
).length;

const availableFormats = [
  ...new Set(files.map((file) => getFileInfo(file).format)),
];

  return (
    <div className="max-w-5xl mx-auto">
      <button
        type="button"
        onClick={() => {
          if (
            hasChanges &&
            !window.confirm("Tienes cambios sin guardar. ¿Deseas salir?")
          ) {
            return;
          }

          navigate("/admin/resources");
        }}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition"
      >
        <FiArrowLeft />
        Volver a recursos
      </button>

      <div className="mb-8">
        <p className="text-sm text-blue-400 mb-2">
          ADMINISTRACIÓN DE CONTENIDO
        </p>

        <h1 className="text-3xl font-semibold text-white">
          {isEditing ? "Editar recurso" : "Nuevo recurso"}
        </h1>

        <p className="text-gray-400 mt-2">
          {isEditing
            ? "Modifica la información y los archivos del recurso."
            : "Registra un recurso y sus archivos descargables."}
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Información general */}
        <section className="bg-[#101827] border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg font-medium text-white mb-6">
            Información general
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Título principal *
              </label>

              <input
                required
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Ej. ONKA MTK 6mm² Ground Terminal"
                className="w-full bg-[#080D19] border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Título en español
              </label>

              <input
                value={form.title_es}
                onChange={(e) => updateField("title_es", e.target.value)}
                placeholder="Bornera de puesta a tierra ONKA"
                className="w-full bg-[#080D19] border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Descripción principal
              </label>

              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                className="w-full bg-[#080D19] border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-blue-500 resize-y"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Descripción en español
              </label>

              <textarea
                rows={4}
                value={form.description_es}
                onChange={(e) => updateField("description_es", e.target.value)}
                className="w-full bg-[#080D19] border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-blue-500 resize-y"
              />
            </div>


            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Categoría *
              </label>

              <select
                required
                value={form.category_id}
                onChange={(e) => {
                  setForm((current) => ({
                    ...current,
                    category_id: e.target.value,
                    subcategory_id: "",
                  }));
                }}
                disabled={loadingCategories}
                className="w-full bg-[#080D19] border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-blue-500"
              >
                <option value="">
                  {loadingCategories ? "Cargando..." : "Seleccionar categoría"}
                </option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name_es || category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Subcategoría
              </label>

              <select
                value={form.subcategory_id}
                onChange={(e) => updateField("subcategory_id", e.target.value)}
                disabled={!form.category_id || loadingCategories}
                className="w-full bg-[#080D19] border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-blue-500 disabled:opacity-50"
              >
                <option value="">
                  {!form.category_id
                    ? "Primero selecciona una categoría"
                    : "Sin subcategoría"}
                </option>

                {subcategories
                  .filter(
                    (subcategory) =>
                      subcategory.category_id === form.category_id &&
                      subcategory.active
                  )
                  .map((subcategory) => (
                    <option key={subcategory.id} value={subcategory.id}>
                      {subcategory.name_es || subcategory.name}
                    </option>
                  ))}
              </select>

              <p className="text-xs text-gray-500 mt-2">
                La subcategoría es opcional.
              </p>
            </div>


            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Software
              </label>

              <input
                value={form.software}
                onChange={(e) => updateField("software", e.target.value)}
                placeholder="Ej. Autodesk Revit 2025"
                className="w-full bg-[#080D19] border border-white/10 rounded-xl p-3 text-white text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </section>

        {/* Portada */}
        <section className="bg-[#101827] border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg font-medium text-white mb-5">
            Imagen de portada
          </h2>

          <label className="block cursor-pointer">
            <div className="border border-dashed border-white/20 hover:border-blue-500/50 rounded-xl p-7 text-center transition">
              <FiImage className="mx-auto text-blue-400 mb-3" size={28} />

              <p className="text-sm text-white">
                Seleccionar imagen de portada
              </p>

              <p className="text-xs text-gray-500 mt-2">
                PNG, JPG o WEBP
              </p>

              {(cover || existingCover) && (
                <div className="mt-4">
                  {coverPreview && (
                    <img
                      src={coverPreview}
                      alt="Vista previa de portada"
                      className="w-full max-h-64 object-contain rounded-lg border border-white/10 bg-[#080D19]"
                    />
                  )}

                  <p className="text-xs text-blue-400 mt-3">
                    {cover
                      ? cover.name
                      : existingCover.split("/").pop()}
                  </p>
                </div>
              )}
            </div>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleCover}
            />
          </label>
        </section>


        {/* ARCHIVOS DESCARGABLES */}
        <section className="bg-[#101827] border border-white/10 rounded-2xl p-6">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-medium text-white">
                Archivos descargables
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                Administra los formatos y archivos disponibles para descarga.
              </p>
            </div>

            <label className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-4 py-3 text-sm cursor-pointer transition">
              <FiUploadCloud size={17} />
              Agregar archivos

              <input
                type="file"
                multiple
                className="hidden"
                onChange={handleFiles}
              />
            </label>
          </div>

          {/* RESUMEN */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">

            <div className="bg-[#080D19] border border-white/10 rounded-xl p-4">
              <p className="text-xs text-gray-500">Archivos</p>
              <p className="text-xl font-semibold text-white mt-2">
                {files.length}
              </p>
            </div>

            <div className="bg-[#080D19] border border-white/10 rounded-xl p-4">
              <p className="text-xs text-gray-500">Tamaño total</p>
              <p className="text-xl font-semibold text-white mt-2">
                {formatBytes(totalFileSize)}
              </p>
            </div>

            <div className="bg-[#080D19] border border-white/10 rounded-xl p-4">
              <p className="text-xs text-gray-500">Formatos</p>
              <p className="text-xl font-semibold text-white mt-2">
                {availableFormats.length}
              </p>
            </div>

            <div className="bg-[#080D19] border border-white/10 rounded-xl p-4">
              <p className="text-xs text-gray-500">Paquetes ZIP</p>
              <p className="text-xl font-semibold text-blue-400 mt-2">
                {zipCount}
              </p>
            </div>

          </div>

          {/* FORMATOS */}
          {files.length > 0 && (
            <div className="mb-5">
              <p className="text-xs text-gray-500 mb-2">
                FORMATOS DISPONIBLES
              </p>

              <div className="flex flex-wrap gap-2">
                {availableFormats.map((format) => (
                  <span
                    key={format}
                    className="px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-medium"
                  >
                    {format}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* LISTA DE ARCHIVOS */}
          {files.length === 0 ? (
            <div className="border border-dashed border-white/10 rounded-xl p-8 text-center">
              <FiFile className="mx-auto text-gray-500 mb-3" size={28} />

              <p className="text-sm text-gray-400">
                Todavía no has agregado archivos.
              </p>

              <p className="text-xs text-gray-600 mt-2">
                Puedes guardar como borrador y agregarlos posteriormente.
              </p>
            </div>
          ) : (
            <div className="space-y-3">

              {files.map((file, index) => {
                const info = getFileInfo(file);

                return (
                  <div
                    key={`${file.id || info.name}-${index}`}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 bg-[#080D19] border border-white/10 rounded-xl p-4"
                  >

                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      info.isZip
                        ? "bg-purple-500/10 text-purple-400"
                        : info.isPdf
                          ? "bg-red-500/10 text-red-400"
                          : "bg-blue-500/10 text-blue-400"
                    }`}>
                      <FiFile size={19} />
                    </div>

                    <div className="flex-1 min-w-0">

                      <p className="text-sm text-white truncate">
                        {info.name}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 mt-2">

                        <span className="text-xs text-gray-400">
                          {info.format}
                        </span>

                        <span className="text-gray-700">·</span>

                        <span className="text-xs text-gray-500">
                          {formatBytes(info.size)}
                        </span>

                        {info.isZip && (
                          <span className="text-[10px] px-2 py-1 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
                            PAQUETE COMPLETO
                          </span>
                        )}

                        {file.id && (
                          <span className="text-[10px] px-2 py-1 rounded-md bg-green-500/10 text-green-400">
                            GUARDADO
                          </span>
                        )}

                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPrimaryIndex(index)}
                      className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border transition ${
                        primaryIndex === index
                          ? "text-blue-400 border-blue-500/30 bg-blue-500/10"
                          : "text-gray-400 border-white/10 hover:text-white"
                      }`}
                    >
                      <FiStar size={14} />
                      {primaryIndex === index ? "Principal" : "Marcar principal"}
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-gray-500 hover:text-red-400 p-2 transition"
                      aria-label={`Eliminar ${info.name}`}
                    >
                      <FiTrash2 size={16} />
                    </button>

                  </div>
                );
              })}

            </div>
          )}

          <p className="text-xs text-gray-500 mt-5">
            Tamaño máximo por archivo: 50 MB.
          </p>

        </section>


        {/* Publicación */}
        <section className="bg-[#101827] border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg font-medium text-white mb-5">
            Publicación
          </h2>

          <div className="flex flex-col sm:flex-row gap-5">
            <label className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => updateField("featured", e.target.checked)}
                className="accent-blue-500 w-4 h-4"
              />
              <FiStar className="text-blue-400" />
              Recurso destacado
            </label>

            <label className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={form.status === "draft"}
                onChange={() => updateField("status", "draft")}
                className="accent-blue-500"
              />
              Guardar como borrador
            </label>

            <label className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={form.status === "published"}
                onChange={() => updateField("status", "published")}
                className="accent-blue-500"
              />
              <FiGlobe className="text-green-400" />
              Publicar
            </label>
          </div>
        </section>

        {error && (
          <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pb-8">
          <button
            type="button"
            onClick={() => {
              if (
                hasChanges &&
                !window.confirm("Tienes cambios sin guardar. ¿Deseas salir?")
              ) {
                return;
              }

              navigate("/admin/resources");
            }}
            disabled={saving}
            className="px-5 py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={saving || loadingCategories}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition disabled:opacity-50"
          >
            <FiSave size={16} />
            {saving
              ? isEditing
                ? "Actualizando recurso..."
                : "Guardando recurso..."
              : isEditing
                ? "Actualizar recurso"
                : "Guardar recurso"}
          </button>
        </div>
      </form>
    </div>
  );
}
