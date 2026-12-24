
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
  title: "Ground Terminal Block 6mm² – ONKA MTK",
  titleEs: "Bornera de puesta a tierra 6 mm² – ONKA MTK",
  category: "revit",
  description:
    "Revit BIM family of an ONKA grounding terminal block for DIN rail installation.",
  descriptionEs:
    "Familia BIM de Revit de una bornera ONKA de puesta a tierra para montaje en riel DIN.",
  software: "Autodesk Revit",
  formats: ["RFA", "PDF"],
  size: "964 KB",
  image: "/images/resources/onka-mtk-6mm2.png",
  files: [
    {
      format: "RFA",
      path: "revit/electrical/onka-mtk-6mm2/ONKA_MTK_6mm2_Ground_Terminal_1010541.rfa",
    },
    {
      format: "PDF",
      path: "revit/electrical/onka-mtk-6mm2/ONKA_MTK_6mm2_Technical_Datasheet.pdf",
    },
  ],
  zip: "",
  featured: true,
},
  {
    id: 2,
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
{
  id: 3,
  title: "Pillow Block Bearing Assembly – 1in",
  titleEs: "Ensamble de chumacera de pedestal – 1 pulgada",
  category: "solidworks",
  description:
    "3D CAD assembly of a pillow block bearing unit for a 1-inch shaft, including housing, bearing, grease fitting and fastening components.",
  descriptionEs:
    "Ensamble CAD 3D de una chumacera de pedestal para eje de 1 pulgada, con soporte, rodamiento, grasera y elementos de fijación.",
  software: "SolidWorks",
  formats: ["SLDASM", "SLDPRT", "ZIP"],
  size: "9.3 MB",
  image: "/images/resources/pillow-block-bearing-1in.png",
  files: [],
  zip: "solidworks/assemblies/Pillow_Block_Bearing_Assembly_1in.zip",
  featured: true,
}
];
