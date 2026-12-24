import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";
import {
  categories,
  resources,
  filters,
} from "../data/resourceData";
import {
  FiSearch,
  FiDownload,
  FiBox,
  FiLayers,
  FiFileText,
  FiSmartphone,
  FiArrowUpRight,
  FiPackage,
  FiGrid,
  FiSliders,
  FiLoader,
} from "react-icons/fi";

import { useLanguage } from "../i18n/LanguageContext";


/*
function ResourceCard({ resource, language }) {
  const isEnglish = language === "en";
  const [downloading, setDownloading] = useState("");

  const title = isEnglish
    ? resource.title
    : resource.titleEs || resource.title;

  const description = isEnglish
    ? resource.description
    : resource.descriptionEs || resource.description;

  const category = categories.find(
    (item) => item.id === resource.category
  );

  const CategoryIcon = category?.icon || FiBox;

  const availableFiles = (resource.files || []).filter(
  (file) => file.path
); 

const formats = resource.formats || [];
  const hasZip = Boolean(resource.zip);

  const handleDownload = async (path) => {
    try { 
      setDownloading(path);

      const { data, error } = await supabase.storage
        .from("resources")
        .download(path);

      if (error) throw error;

      const url = window.URL.createObjectURL(data);
      const link = document.createElement("a");

      link.href = url;
      link.download = path.split("/").pop();

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error descargando archivo:", error);

      alert(
        isEnglish
          ? "The file could not be downloaded. Please try again."
          : "No fue posible descargar el archivo. Inténtalo nuevamente."
      );
    } finally {
      setDownloading("");
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3 }}
      className="
        group overflow-hidden rounded-2xl
        border border-white/10 bg-white/[0.035]
        hover:bg-white/[0.06] hover:border-blue-500/40
        duration-300
      "
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={resource.image}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-transparent to-black/10" />

        {resource.featured && (
          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-medium">
            {isEnglish ? "Featured" : "Destacado"}
          </span>
        )}

        <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white">
          <CategoryIcon size={16} />
          <span className="text-xs font-medium">
            {category?.title[language]}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-white mb-2">
          {title}
        </h3>

        <p className="text-sm text-gray-400 leading-relaxed min-h-10">
          {description}
        </p>

        <div className="flex flex-wrap gap-2 mt-4">
          {resource.formats.map((format) => (
            <span
              key={format}
              className="px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[11px] font-medium"
            >
              {format}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between mt-5 text-xs text-gray-500">
          <span>{resource.software}</span>
          <span>{resource.size}</span>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
          {availableFiles.map((file) => (
            <button
              key={file.format}
              type="button"
              onClick={() => handleDownload(file.path)}
              disabled={Boolean(downloading)}
              className="flex items-center justify-between w-full text-sm text-gray-300 hover:text-blue-400 disabled:opacity-50 duration-300"
            >
              <span>
                {downloading === file.path
                  ? isEnglish
                    ? "Downloading..."
                    : "Descargando..."
                  : `${isEnglish ? "Download" : "Descargar"} ${file.format}`}
              </span>
              <FiDownload size={16} />
            </button>
          ))}

          {hasZip && (
            <button
              type="button"
              onClick={() => handleDownload(resource.zip)}
              disabled={Boolean(downloading)}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-3 text-sm font-medium text-white disabled:opacity-50 duration-300"
            >
              <FiPackage size={17} />
              {downloading === resource.zip
                ? isEnglish
                  ? "Downloading..."
                  : "Descargando..."
                : isEnglish
                  ? "Download full package"
                  : "Descargar paquete ZIP"}
            </button>
          )}

          {!availableFiles.length && !hasZip && (
            <div className="flex items-center justify-center gap-2 w-full rounded-xl bg-white/[0.05] border border-white/10 py-3 text-sm text-gray-500">
              <FiDownload size={16} />
              {isEnglish ? "Coming soon" : "Próximamente"}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
*/


function ResourceCard({ resource, language }) {
  const isEnglish = language === "en";
  const [downloading, setDownloading] = useState("");

  const title = isEnglish
    ? resource.title
    : resource.titleEs || resource.title;

  const description = isEnglish
    ? resource.description
    : resource.descriptionEs || resource.description;

  const category = categories.find(
    (item) => item.id === resource.category
  );

  const CategoryIcon = category?.icon || FiBox;

  const availableFiles = (resource.files || []).filter(
  (file) => file.path && file.format.toUpperCase() !== "PDF"
);

const pdfFile = (resource.files || []).find(
  (file) => file.format.toUpperCase() === "PDF" && file.path
);

  const formats = resource.formats || [];
  const hasZip = Boolean(resource.zip);

  const handleDownload = async (path) => {
    try {
      setDownloading(path);

      const { data, error } = await supabase.storage
        .from("resources")
        .download(path);

      if (error) throw error;

      const url = window.URL.createObjectURL(data);
      const link = document.createElement("a");

      link.href = url;
      link.download = path.split("/").pop();

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error descargando archivo:", error);

      alert(
        isEnglish
          ? "The file could not be downloaded. Please try again."
          : "No fue posible descargar el archivo. Inténtalo nuevamente."
      );
    } finally {
      setDownloading("");
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      transition={{ duration: 0.3 }}
      className="
        group
        overflow-hidden
        rounded-xl
        border border-white/10
        bg-white/[0.035]
        hover:bg-white/[0.055]
        hover:border-blue-500/40
        transition-all duration-300
      "
    >
      {/* IMAGE */}

      <div className="relative aspect-[16/9] overflow-hidden bg-white/5">

        <img
          src={resource.image}
          alt={title}
          loading="lazy"
          className="
            w-full
            h-full
            object-cover
            transition-transform
            duration-500
            group-hover:scale-105
          "
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#050816]/80 via-transparent to-transparent" />

        {resource.featured && (
          <span className="
            absolute top-3 left-3
            px-2.5 py-1
            rounded-full
            bg-blue-600
            text-white
            text-[10px]
            font-medium
          ">
            {isEnglish ? "Featured" : "Destacado"}
          </span>
        )}


        <div className="absolute bottom-2 left-2 flex items-center gap-2">

          {["solidworks", "revit", "apps"].includes(resource.category) ? (
            <img
              src={
                resource.category === "solidworks"
                  ? "/images/logos/solidworks.png"
                  : resource.category === "revit"
                  ? "/images/logos/revit.png"
                  : "/images/logos/android.png"
              }
              alt={category?.title[language] || "Software"}
              className="
                h-12
                w-auto
                max-w-[120px]
                object-contain
                drop-shadow-lg
              "
            />
          ) : (
            <>
              <CategoryIcon size={14} className="text-white" />
              <span className="text-xs font-medium text-white">
                {category?.title[language]}
              </span>
            </>
          )}

        </div>




      </div>

      {/* CONTENT */}

      <div className="p-4">

        {/* TITLE */}

        <h3 className="
          text-base
          font-semibold
          text-white
          leading-snug
          line-clamp-1
        ">
          {title}
        </h3>

        {/* DESCRIPTION */}

        <p className="
          text-xs
          text-gray-400
          leading-relaxed
          mt-2
          line-clamp-2
          min-h-[2.5rem]
        ">
          {description}
        </p>

        {/* FORMATS */}

        <div className="flex flex-wrap gap-1.5 mt-3">
          {formats.map((format) => (
            <span
              key={format}
              className="
                px-2 py-1
                rounded-md
                bg-blue-500/10
                border border-blue-500/20
                text-blue-300
                text-[10px]
                font-medium
              "
            >
              {format}
            </span>
          ))}
        </div>

        {/* DETAILS */}

        <div className="flex items-center justify-between mt-4 text-[11px] text-gray-500">
          <span>{resource.software}</span>

          <div className="flex items-center gap-3">
            {pdfFile && (
              <button
                type="button"
                onClick={() => handleDownload(pdfFile.path)}
                disabled={Boolean(downloading)}
                className="
                  flex items-center gap-1
                  text-gray-400
                  hover:text-red-400
                  transition-colors
                  disabled:opacity-50
                "
                title={
                  isEnglish
                    ? "Download technical manual"
                    : "Descargar manual técnico"
                }
              >
                <FiFileText size={12} />
                <span>PDF Manual</span>
              </button>
            )}

            <span>{resource.size}</span>
          </div>
        </div>

        
          {/* DOWNLOADS */}

          <div className="mt-4 pt-3 border-t border-white/10 space-y-2">

            {availableFiles.map((file) => {
              const isPDF = file.format.toUpperCase() === "PDF";
              const isDownloading = downloading === file.path;

              return (
                <button
                  key={file.format}
                  type="button"
                  onClick={() => handleDownload(file.path)}
                  disabled={Boolean(downloading)}
                  className={`
                    w-full
                    flex items-center justify-between
                    gap-3
                    px-3 py-2.5
                    rounded-lg
                    border
                    text-xs font-medium
                    transition-all duration-300
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    ${
                      isPDF
                        ? "bg-red-600/10 border-red-500/30 text-red-400 hover:bg-red-600 hover:text-white hover:border-red-500"
                        : "bg-blue-600/10 border-blue-500/30 text-blue-400 hover:bg-blue-600 hover:text-white hover:border-blue-500"
                    }
                  `}
                >
                  <span className="flex items-center gap-2">
                    {isPDF ? (
                      <FiFileText size={16} />
                    ) : (
                      <FiBox size={16} />
                    )}

                    {isDownloading
                      ? (isEnglish ? "Downloading..." : "Descargando...")
                      : isPDF
                        ? (isEnglish ? "Download technical PDF" : "Descargar ficha técnica PDF")
                        : (isEnglish ? "Download Revit family" : "Descargar familia Revit")}
                  </span>

                  {isDownloading ? (
                    <FiLoader size={15} className="animate-spin" />
                  ) : (
                    <FiDownload size={15} />
                  )}
                </button>
              );
            })}

            {hasZip && (

          <button
            type="button"
            onClick={() => handleDownload(resource.zip)}
            disabled={Boolean(downloading)}
            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-blue-600/10 border border-blue-500/30 text-blue-400 hover:bg-blue-600 hover:text-white hover:border-blue-500 disabled:opacity-50 text-xs font-medium transition-all duration-300"
          >
            <span className="flex items-center gap-2">
              <FiPackage size={15} />
              {downloading === resource.zip
                ? (isEnglish ? "Downloading..." : "Descargando...")
                : (isEnglish ? "Download ZIP package" : "Descargar paquete ZIP")}
            </span>
            {downloading === resource.zip ? (
              <FiLoader size={15} className="animate-spin shrink-0" />
            ) : (
              <FiDownload size={15} className="shrink-0" />
            )}
          </button>

            )}

            {!availableFiles.length && !hasZip && (
              <div className="w-full flex items-center justify-center gap-2 rounded-lg bg-white/[0.04] border border-white/10 py-2.5 text-xs text-gray-500">
                <FiDownload size={14} />
                {isEnglish ? "Coming soon" : "Próximamente"}
              </div>
            )}

          </div>

      </div>
    </motion.article>
  );
}


export default function Resources() {
  const { language } = useLanguage();

  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

  const isEnglish = language === "en";

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const matchesCategory =
        activeCategory === "all" ||
        resource.category === activeCategory;

      const title = (
        (isEnglish ? resource.title : resource.titleEs) ||
        resource.title ||
        resource.titleEs ||
        ""
      );

      const description = (
        (isEnglish ? resource.description : resource.descriptionEs) ||
        resource.description ||
        resource.descriptionEs ||
        ""
      );

      const searchText = search.toLowerCase();

      const matchesSearch =
        title.toLowerCase().includes(searchText) ||
        description.toLowerCase().includes(searchText) ||
        resource.software.toLowerCase().includes(searchText) ||
        resource.formats.some((format) =>
          format.toLowerCase().includes(searchText)
        );

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search, isEnglish]);

  return (
    <main className="min-h-screen bg-[#050816] text-white pt-32 pb-24">

      {/* HERO */}

      <section className="max-w-7xl mx-auto px-6 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400 text-xs font-semibold tracking-wider">
            <FiGrid size={14} />
            ENGINEERING RESOURCE LIBRARY
          </span>

          <h1 className="mt-7 text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
            {isEnglish ? (
              <>
                Engineering resources.
                <span className="block text-blue-400">
                  Ready to create.
                </span>
              </>
            ) : (
              <>
                Recursos para crear,
                <span className="block text-blue-400">
                  diseñar e innovar.
                </span>
              </>
            )}
          </h1>

          <p className="mt-6 text-gray-400 text-base sm:text-lg leading-relaxed max-w-2xl">
            {isEnglish
              ? "Explore CAD models, BIM families, technical documentation and digital tools created for engineering and design."
              : "Explora modelos CAD, familias BIM, documentación técnica y herramientas digitales para ingeniería, diseño y tecnología."}
          </p>

          <div className="flex flex-wrap gap-3 mt-7">
            <span className="flex items-center gap-2 text-sm text-gray-300">
              <FiDownload className="text-blue-400" />
              {isEnglish ? "Free downloads" : "Descargas gratuitas"}
            </span>

            <span className="text-gray-600">•</span>

            <span className="flex items-center gap-2 text-sm text-gray-300">
              <FiPackage className="text-blue-400" />
              {isEnglish ? "Individual files and ZIP" : "Archivos individuales y ZIP"}
            </span>
          </div>
        </motion.div>

        {/* SEARCH */}

        <div className="mt-12 max-w-2xl relative">
          <FiSearch
            className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500"
            size={20}
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={
              isEnglish
                ? "Search models, files, formats..."
                : "Buscar modelos, archivos, formatos..."
            }
            className="
              w-full
              bg-white/[0.04]
              border border-white/10
              focus:border-blue-500/60
              rounded-2xl
              py-5
              pl-14
              pr-5
              text-white
              placeholder:text-gray-500
              outline-none
              duration-300
            "
          />
        </div>
      </section>

      {/* CATEGORIES */}
{/*
      <section className="max-w-7xl mx-auto px-6 sm:px-8 mt-24">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-blue-400 text-xs tracking-widest uppercase mb-3">
              {isEnglish ? "Explore" : "Explorar"}
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold">
              {isEnglish ? "Browse categories" : "Explorar categorías"}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((category, index) => {
            const Icon = category.icon;

            return (
              <motion.button
                key={category.id}
                type="button"
                onClick={() => {
                  setActiveCategory(category.id);
                  document.getElementById("resource-library")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="
                  group
                  relative
                  overflow-hidden
                  rounded-2xl
                  border border-white/10
                  bg-white/[0.035]
                  text-left
                  hover:border-blue-500/50
                  duration-300
                "
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.title[language]}
                    loading="lazy"
                    className="
                      w-full
                      h-full
                      object-cover
                      opacity-70
                      group-hover:opacity-100
                      group-hover:scale-105
                      duration-700
                    "
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#050816] to-transparent" />

                  <div className="absolute bottom-4 left-5">
                    <Icon size={24} className="text-blue-400" />
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white">
                      {category.title[language]}
                    </h3>
                    <FiArrowUpRight className="text-gray-500 group-hover:text-blue-400 duration-300" />
                  </div>

                  <p className="text-sm text-gray-400 mt-2">
                    {category.description[language]}
                  </p>

                  <p className="text-[10px] tracking-wide text-gray-500 mt-4">
                    {category.formats}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
*/}
      {/* RESOURCE LIBRARY */}

      <section
        id="resource-library"
        className="max-w-7xl mx-auto px-6 sm:px-8 mt-28"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
          <div>
            <p className="text-blue-400 text-xs tracking-widest uppercase mb-3">
              {isEnglish ? "Library" : "Biblioteca"}
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold">
              {isEnglish ? "Available resources" : "Todos los recursos"}
            </h2>

            <p className="text-gray-400 text-sm mt-3">
              {filteredResources.length}{" "}
              {isEnglish ? "resources found" : "recursos encontrados"}
            </p>
          </div>

          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <FiSliders />
            {isEnglish ? "Filter by category" : "Filtrar por categoría"}
          </div>
        </div>

        {/* FILTERS */}

        <div className="flex gap-2 overflow-x-auto pb-3 mb-8">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveCategory(filter.id)}
              className={`
                whitespace-nowrap
                px-5
                py-2.5
                rounded-xl
                text-sm
                font-medium
                border
                duration-300
                ${
                  activeCategory === filter.id
                    ? "bg-blue-600 border-blue-500 text-white"
                    : "bg-white/[0.03] border-white/10 text-gray-400 hover:text-white hover:border-white/20"
                }
              `}
            >
              {isEnglish ? filter.en : filter.es}
            </button>
          ))}
        </div>

        {/* RESOURCE GRID */}

        {filteredResources.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                language={language}
              />
            ))}
          </motion.div>
        ) : (
          <div className="py-20 text-center border border-white/10 rounded-2xl bg-white/[0.02]">
            <FiSearch size={32} className="mx-auto text-gray-600 mb-4" />

            <h3 className="text-white text-lg font-semibold">
              {isEnglish ? "No resources found" : "No encontramos recursos"}
            </h3>

            <p className="text-gray-500 text-sm mt-2">
              {isEnglish
                ? "Try another search or category."
                : "Prueba con otra búsqueda o categoría."}
            </p>

            <button
              onClick={() => {
                setSearch("");
                setActiveCategory("all");
              }}
              className="mt-5 text-blue-400 hover:text-blue-300 text-sm"
            >
              {isEnglish ? "Clear filters" : "Limpiar filtros"}
            </button>
          </div>
        )}
      </section>

      {/* CTA */}

      <section className="max-w-7xl mx-auto px-6 sm:px-8 mt-28">
        <div className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-950/70 to-[#080D1D] p-8 sm:p-12">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative max-w-2xl">
            <p className="text-blue-400 text-xs tracking-widest uppercase mb-4">
              CARMONATECH
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              {isEnglish
                ? "Have an idea or technical resource to share?"
                : "¿Tienes una idea o recurso técnico para compartir?"}
            </h2>

            <p className="text-gray-400 mt-4 leading-relaxed">
              {isEnglish
                ? "Let's connect and contribute to a community of engineering, design and technology."
                : "Conectemos y contribuyamos a una comunidad de ingeniería, diseño y tecnología."}
            </p>

            <a
              href="https://wa.me/+573214649248"
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex
                items-center
                gap-2
                mt-7
                px-6
                py-3
                rounded-xl
                bg-blue-600
                hover:bg-blue-500
                text-white
                text-sm
                font-medium
                duration-300
              "
            >
              {isEnglish ? "Get in touch" : "Contactar"}
              <FiArrowUpRight />
            </a>
          </div>
        </div>
      </section>

    </main>
  );
}

