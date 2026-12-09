/*Navbar clásico horizontal (estilo tradicional web)*/
/*function Navbar() {
  return (
    <nav className="w-full bg-black text-white px-8 py-4 flex justify-between items-center">
      <h1 className="text-xl font-bold font-monoTech tracking-wider">CarmonaTech</h1>
      <ul className="flex gap-6">
        <li className="hover:text-blue-400 cursor-pointer">Inicio</li>
        <li className="hover:text-blue-400 cursor-pointer">Servicios</li>
        <li className="hover:text-blue-400 cursor-pointer">Proyectos</li>
        <li className="hover:text-blue-400 cursor-pointer">Contacto</li>
      </ul>
    </nav>
  );
}

export default Navbar;*/

/*  Flota encima del Hero - Fondo semi-transparente
function Navbar() {
  return (
    <nav className="fixed top-4 left-1/2 transform -translate-x-1/2 w-[95%] max-w-7xl z-50">
      
      <div className="flex justify-between items-center px-6 py-3 
      bg-white/10 backdrop-blur-md border border-white/20 
      rounded-2xl shadow-lg text-white">

        {/* LOGO }
        <h1 className="text-lg font-bold tracking-wide">
          CarmonaTech
        </h1>

        {/* LINKS }
        <ul className="flex gap-6 text-sm">
          <li className="hover:text-blue-400 cursor-pointer transition">Inicio</li>
          <li className="hover:text-blue-400 cursor-pointer transition">Servicios</li>
          <li className="hover:text-blue-400 cursor-pointer transition">Proyectos</li>
          <li className="hover:text-blue-400 cursor-pointer transition">Contacto</li>
        </ul>

      </div>

    </nav>
  );
}

export default Navbar;*/
/*
import { motion } from "framer-motion";
import { useLanguage } from "../i18n/LanguageContext";

export default function Navbar() {
  const { language, changeLanguage, t } = useLanguage();

  const links = [
    {
      name: t.nav.home,
      href: "#home",
    },
    {
      name: t.nav.services,
      href: "#services",
    },
    {
      name: t.nav.projects,
      href: "#portfolio",
    },
    {
      name: t.nav.about,
      href: "#experience",
    },
    {
      name: t.nav.contact,
      href: "#contact",
    },
  ];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="fixed top-5 inset-x-0 z-50 flex justify-center px-6"
    >
      <nav
        className="
          w-full
          max-w-7xl
          flex
          items-center
          justify-between
          px-8
          py-4
          rounded-2xl
          border border-white/10
          bg-white/[0.06]
          backdrop-blur-xl
          shadow-[0_10px_40px_rgba(0,0,0,.25)]
        "
      >*/
        {/* LOGO */}
/*
        <a
          href="#home"
          className="flex items-center gap-3"
        >
          <div
            className="
              h-3
              w-3
              rounded-full
              bg-blue-500
              shadow-[0_0_20px_#3B82F6]
            "
          />

          <h1
            className="
              font-bold
              text-xl
              tracking-wide
              text-white
            "
          >
            Carmona<span className="text-blue-400">Tech</span>
          </h1>
        </a>
*/
        {/* LINKS */}
/*
        <ul className="hidden md:flex items-center gap-10">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="
                  text-gray-300
                  hover:text-white
                  duration-300
                  cursor-pointer
                  relative

                  after:absolute
                  after:left-0
                  after:-bottom-1
                  after:h-[2px]
                  after:w-0
                  after:bg-blue-500
                  after:duration-300

                  hover:after:w-full
                "
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>
*/
        {/* RIGHT SIDE */}
/*
        <div className="flex items-center gap-4">
*/
          {/* LANGUAGE */}
/*
          <div
            className="
              hidden
              md:flex
              items-center
              gap-1
              rounded-xl
              border
              border-white/10
              bg-white/[0.04]
              p-1
            "
          >
            <button
              onClick={() => changeLanguage("es")}
              className={`
                flex
                items-center
                gap-1.5
                px-2.5
                py-1.5
                rounded-lg
                text-sm
                duration-300
                ${
                  language === "es"
                    ? "bg-blue-500/20 text-blue-400"
                    : "text-gray-400 hover:text-white"
                }
              `}
            >
              🇨🇴
              <span>ES</span>
            </button>

            <button
              onClick={() => changeLanguage("en")}
              className={`
                flex
                items-center
                gap-1.5
                px-2.5
                py-1.5
                rounded-lg
                text-sm
                duration-300
                ${
                  language === "en"
                    ? "bg-blue-500/20 text-blue-400"
                    : "text-gray-400 hover:text-white"
                }
              `}
            >
              🇺🇸
              <span>EN</span>
            </button>
          </div>
*/
          {/* CTA */}
/*
          <a
            href="https://wa.me/+573214649248?text=Hola%20Andrés,%20vi%20tu%20sitio%20web%20y%20me%20gustaría%20hablar%20contigo."
              target="_blank"
              rel="noopener noreferrer"
              className="
                hidden
                lg:flex
                items-center
                justify-center
                w-32
                px-5
                py-2.5
                rounded-xl
                bg-blue-600
                hover:bg-blue-500
                duration-300
              "
            >
            {t.nav.talk}
          </a>

        </div>

      </nav>
    </motion.header>
  );
}*/



import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMenu, FiX } from "react-icons/fi";
import { useLanguage } from "../i18n/LanguageContext";

export default function Navbar() {
  const { language, changeLanguage, t } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // Navegación automática hacia las secciones de Inicio
  useEffect(() => {
    if (location.pathname === "/" && location.hash) {
      const sectionId = location.hash.substring(1);

      window.requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
        });
      });
    }
  }, [location.pathname, location.hash]);

  const links = [
    {
      name: t.nav.home,
      href: "/#home",
    },
    {
      name: t.nav.services,
      href: "/#services",
    },
    {
      name: t.nav.projects,
      href: "/#portfolio",
    },
    {
      name: t.nav.resources,
      href: "/resources",
    },
    {
      name: t.nav.about,
      href: "/#experience",
    },
    {
      name: t.nav.contact,
      href: "/#contact",
    },
  ];

  const languageButtonClass = (lang) => `
    flex
    items-center
    justify-center
    gap-1.5
    px-3
    py-2
    rounded-lg
    text-sm
    duration-300
    ${
      language === lang
        ? "bg-blue-500/20 text-blue-400"
        : "text-gray-400 hover:text-white"
    }
  `;

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="fixed top-5 inset-x-0 z-50 flex justify-center px-4 sm:px-6"
    >
      <nav
        className="
          relative
          w-full
          max-w-7xl
          flex
          items-center
          justify-between
          px-8
          py-3
          sm:py-4
          rounded-2xl
          border border-white/10
          bg-white/[0.06]
          backdrop-blur-xl
          shadow-[0_10px_40px_rgba(0,0,0,.25)]
        "
      >
        {/* LOGO */}

        <Link
          to="/#home"
          onClick={closeMenu}
          className="flex items-center gap-3"
        >
          <div
            className="
              h-3
              w-3
              rounded-full
              bg-blue-500
              shadow-[0_0_20px_#3B82F6]
            "
          />

          <h1 className="font-bold text-xl tracking-wide text-white">
            Carmona<span className="text-blue-400">Tech</span>
          </h1>
        </Link>

        {/* DESKTOP LINKS */}

        <ul className="hidden md:flex items-center gap-10">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                to={link.href}
                className="
                  text-gray-300
                  hover:text-white
                  duration-300
                  cursor-pointer
                  relative
                  after:absolute
                  after:left-0
                  after:-bottom-1
                  after:h-[2px]
                  after:w-0
                  after:bg-blue-500
                  after:duration-300
                  hover:after:w-full
                "
              >
                {link.name}
              </Link>
            </li>
          ))}
        </ul>

        {/* RIGHT SIDE */}

        <div className="flex items-center gap-4">

          {/* DESKTOP LANGUAGE */}

          <div
            className="
              hidden
              md:flex
              items-center
              gap-1
              rounded-xl
              border
              border-white/10
              bg-white/[0.04]
              p-1
            "
          >
            <button
              onClick={() => changeLanguage("es")}
              className={languageButtonClass("es")}
            >
              🇨🇴 <span>ES</span>
            </button>

            <button
              onClick={() => changeLanguage("en")}
              className={languageButtonClass("en")}
            >
              🇺🇸 <span>EN</span>
            </button>
          </div>

          {/* CTA */}

          <a
            href="https://wa.me/+573214649248?text=Hola%20Andrés,%20vi%20tu%20sitio%20web%20y%20me%20gustaría%20hablar%20contigo."
            target="_blank"
            rel="noopener noreferrer"
            className="
              hidden
              lg:flex
              items-center
              justify-center
              w-32
              px-5
              py-2.5
              rounded-xl
              bg-blue-600
              hover:bg-blue-500
              duration-300
            "
          >
            {t.nav.talk}
          </a>

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={isMenuOpen}
            className="
              md:hidden
              flex
              items-center
              justify-center
              p-2
              rounded-lg
              text-white
              hover:bg-white/10
              duration-300
            "
          >
            {isMenuOpen ? <FiX size={25} /> : <FiMenu size={25} />}
          </button>
        </div>

        {/* MOBILE MENU */}

        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="
              absolute
              top-full
              left-0
              mt-3
              w-full
              rounded-2xl
              border
              border-white/10
              bg-[#080D1D]/95
              backdrop-blur-xl
              shadow-[0_15px_40px_rgba(0,0,0,.4)]
              p-5
              md:hidden
            "
          >
            {/* MOBILE LINKS */}

            <ul className="flex flex-col gap-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    onClick={closeMenu}
                    className="
                      block
                      rounded-xl
                      px-4
                      py-3
                      text-gray-300
                      hover:text-blue-400
                      hover:bg-white/5
                      duration-300
                    "
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>

            {/* DIVIDER */}

            <div className="my-4 border-t border-white/10" />

            {/* MOBILE LANGUAGE */}

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">
                Language / Idioma
              </span>

              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1">
                <button
                  onClick={() => changeLanguage("es")}
                  className={languageButtonClass("es")}
                >
                  🇨🇴 ES
                </button>

                <button
                  onClick={() => changeLanguage("en")}
                  className={languageButtonClass("en")}
                >
                  🇺🇸 EN
                </button>
              </div>
            </div>

            {/* MOBILE WHATSAPP */}

            <a
              href="https://wa.me/+573214649248?text=Hola%20Andrés,%20vi%20tu%20sitio%20web%20y%20me%20gustaría%20hablar%20contigo."
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              className="
                mt-5
                flex
                items-center
                justify-center
                w-full
                rounded-xl
                bg-blue-600
                hover:bg-blue-500
                px-5
                py-3
                text-white
                duration-300
              "
            >
              {t.nav.talk}
            </a>
          </motion.div>
        )}
      </nav>
    </motion.header>
  );
}
