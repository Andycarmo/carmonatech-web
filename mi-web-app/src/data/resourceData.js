
import {
  FiBox,
  FiLayers,
  FiFileText,
  FiSmartphone,
} from "react-icons/fi";

// CATEGORÍAS

export const categories = [
  {
    id: "solidworks",
    icon: FiBox,
    title: {
      es: "SolidWorks",
      en: "SolidWorks",
    },
    description: {
      es: "Piezas, ensamblajes y modelos 3D.",
      en: "Parts, assemblies and 3D models.",
    },
    formats: "SLDPRT · SLDASM · STEP",
    image:
      "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=900",
  },
  {
    id: "revit",
    icon: FiLayers,
    title: {
      es: "Revit",
      en: "Revit",
    },
    description: {
      es: "Familias paramétricas y modelos BIM.",
      en: "Parametric families and BIM models.",
    },
    formats: "RFA · RVT",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900",
  },
  {
    id: "technical",
    icon: FiFileText,
    title: {
      es: "Archivos técnicos",
      en: "Technical files",
    },
    description: {
      es: "Planos, documentación y diagramas.",
      en: "Drawings, documentation and diagrams.",
    },
    formats: "PDF · DWG · DXF",
    image:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=900",
  },
  {
    id: "apps",
    icon: FiSmartphone,
    title: {
      es: "Aplicaciones",
      en: "Applications",
    },
    description: {
      es: "Herramientas y aplicaciones digitales.",
      en: "Digital tools and applications.",
    },
    formats: "ANDROID · iOS",
    image:
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=900",
  },
];

// FILTROS

export const filters = [
  { id: "all", es: "Todos", en: "All" },
  { id: "solidworks", es: "SolidWorks", en: "SolidWorks" },
  { id: "revit", es: "Revit", en: "Revit" },
  { id: "technical", es: "Técnicos", en: "Technical" },
  { id: "apps", es: "Aplicaciones", en: "Apps" },
];

// CATÁLOGO DE RECURSOS

export const resources = [
  {
    id: 1,
    title: "Industrial Bearing Housing",
    titleEs: "Soporte de rodamiento industrial",
    category: "solidworks",
    description:
      "Mechanical 3D model for industrial design applications.",
    descriptionEs:
      "Modelo mecánico 3D para diseño y aplicaciones industriales.",
    software: "SolidWorks",
    formats: ["SLDPRT", "STEP"],
    size: "12 MB",
    image:
      "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=900",

    // Rutas de archivos en Supabase Storage.
    // Se completarán cuando subamos los archivos reales.
    files: [
      { format: "SLDPRT",
        path: "solidworks/parts/ring_3dm1-17.SLDPRT",},
      { format: "STEP", path: "" },
    ],

    // Paquete ZIP opcional.
    zip: "solidworks/packages/ring_3dm1-17.zip",

    featured: true,
  },
  {
    id: 2,
    title: "Mechanical Assembly",
    titleEs: "Ensamblaje mecánico",
    category: "solidworks",
    description:
      "Mechanical assembly for component and mounting studies.",
    descriptionEs:
      "Conjunto mecánico para estudio de componentes y montaje.",
    software: "SolidWorks",
    formats: ["SLDASM", "STEP"],
    size: "18 MB",
    image:
      "https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?w=900",
    files: [
      { format: "SLDASM", path: "" },
      { format: "STEP", path: "" },
    ],
    zip: "",
    featured: false,
  },
  {
    id: 3,
    title: "HVAC Parametric Family",
    titleEs: "Familia paramétrica HVAC",
    category: "revit",
    description:
      "BIM family for mechanical installation projects.",
    descriptionEs:
      "Familia BIM para proyectos de instalaciones mecánicas.",
    software: "Revit",
    formats: ["RFA"],
    size: "4 MB",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900",
    files: [
      { format: "RFA", path: "" },
    ],
    zip: "",
    featured: false,
  },
  {
    id: 4,
    title: "Technical Drawing",
    titleEs: "Plano técnico mecánico",
    category: "technical",
    description:
      "Technical documentation for consultation and reference.",
    descriptionEs:
      "Documentación técnica para consulta y referencia.",
    software: "AutoCAD",
    formats: ["PDF", "DWG", "DXF"],
    size: "6 MB",
    image:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=900",
    files: [
      { format: "PDF", path: "" },
      { format: "DWG", path: "" },
      { format: "DXF", path: "" },
    ],
    zip: "",
    featured: false,
  },
  {
    id: 5,
    title: "Engineering Utility App",
    titleEs: "Aplicación de herramientas técnicas",
    category: "apps",
    description:
      "Digital tool for engineering calculations and technical references.",
    descriptionEs:
      "Herramienta digital para cálculos y consultas técnicas.",
    software: "Android",
    formats: ["APK"],
    size: "8 MB",
    image:
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=900",
    files: [
      { format: "APK", path: "" },
    ],
    zip: "",
    featured: false,
  },
];
