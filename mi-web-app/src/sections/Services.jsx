/*import { motion } from "framer-motion";
import {
  FiTool,
  FiMonitor,
  FiCpu
} from "react-icons/fi";

import { useLanguage } from "../i18n/LanguageContext";

const services = [
  {
    icon: <FiTool size={32} />,
    key: "mechanical",
  },
  {
    icon: <FiMonitor size={32} />,
    key: "cad",
  },
  {
    icon: <FiCpu size={32} />,
    key: "software",
  },
];

export default function Services() {
  const { t } = useLanguage();

  return (
    <section
      id="services"
      className="py-24"
    >

      <div className="max-w-7xl mx-auto px-8">

        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-5xl font-bold mb-6"
        >
          {t.services.title}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-zinc-400 max-w-3xl mb-20 leading-8"
        >
          {t.services.description}
        </motion.p>

        <div className="grid md:grid-cols-3 gap-8">

          {services.map((service, index) => (

            <motion.div
              key={service.key}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                delay: index * 0.15
              }}
              whileHover={{
                y: -10
              }}
              className="
                group
                rounded-3xl
                border border-white/10
                bg-white/5
                backdrop-blur-xl
                p-10
                transition
              "
            >

              <div
                className="
                  w-16
                  h-16
                  rounded-2xl
                  bg-blue-500/10
                  text-blue-400
                  flex
                  items-center
                  justify-center
                  mb-8
                "
              >
                {service.icon}
              </div>

              <h3 className="text-2xl font-semibold mb-4">
                {t.services[service.key].title}
              </h3>

              <p className="text-zinc-400 leading-8">
                {t.services[service.key].description}
              </p>

            </motion.div>

          ))}

        </div>

      </div>

    </section>
  );
}*/

import { motion } from "framer-motion";

import {
  FiTool,
  FiMonitor,
  FiCpu,
  FiArrowUpRight,
  FiSettings,
  FiBox,
  FiCode,
} from "react-icons/fi";

import { useLanguage } from "../i18n/LanguageContext";

const services = [
  {
    key: "mechanical",
    number: "01",
    icon: FiTool,
    visualIcon: FiSettings,
    tags: ["Maintenance", "Engineering"],
    visual: "mechanical",
  },
  {
    key: "cad",
    number: "02",
    icon: FiMonitor,
    visualIcon: FiBox,
    tags: ["SolidWorks", "CAD Design"],
    visual: "cad",
  },
  {
    key: "software",
    number: "03",
    icon: FiCpu,
    visualIcon: FiCode,
    tags: ["React", "Flutter"],
    visual: "software",
  },
];

function ServiceVisual({ service }) {
  const VisualIcon = service.visualIcon;

  return (
    <div
      className={`
        relative
        flex
        h-52
        sm:h-60
        items-center
        justify-center
        overflow-hidden
        rounded-2xl
        border
        border-white/10
        ${service.visual === "mechanical"
          ? "bg-gradient-to-br from-blue-950 via-slate-900 to-[#050816]"
          : service.visual === "cad"
          ? "bg-gradient-to-br from-indigo-950 via-slate-900 to-[#050816]"
          : "bg-gradient-to-br from-sky-950 via-slate-900 to-[#050816]"
        }
      `}
    >
      {/* Background decoration */}
      <div className="
        absolute
        inset-0
        opacity-20
        bg-[radial-gradient(circle_at_center,#3B82F6,transparent_65%)]
      " />

      <div className="
        absolute
        inset-0
        opacity-20
        bg-[linear-gradient(rgba(148,163,184,.15)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.15)_1px,transparent_1px)]
        bg-[size:30px_30px]
      " />

      {/* Large visual icon */}
      <motion.div
        className="
          relative
          flex
          h-28
          w-28
          items-center
          justify-center
          rounded-3xl
          border
          border-blue-400/20
          bg-blue-400/10
          text-blue-400
          shadow-[0_0_60px_rgba(59,130,246,0.15)]
        "
        animate={{
          y: [0, -8, 0],
          rotate: [0, 2, 0],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <VisualIcon size={64} strokeWidth={1.1} />
      </motion.div>

      {/* Decorative circles */}
      <div className="
        absolute
        -right-12
        -top-12
        h-40
        w-40
        rounded-full
        border
        border-blue-400/20
      " />

      <div className="
        absolute
        -bottom-16
        -left-12
        h-48
        w-48
        rounded-full
        border
        border-blue-400/10
      " />

      <span className="
        absolute
        bottom-4
        left-5
        text-[10px]
        uppercase
        tracking-[0.25em]
        text-blue-300/60
      ">
        CarmonaTech / {service.number}
      </span>
    </div>
  );
}

export default function Services() {
  const { t } = useLanguage();

  return (
    <section
      id="services"
      className="py-20 sm:py-28"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">

        {/* SECTION HEADER */}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mb-12 sm:mb-16"
        >
          <span className="
            text-xs
            font-semibold
            uppercase
            tracking-[0.3em]
            text-blue-400
          ">
            What I do
          </span>

          <h2 className="
            mt-3
            text-4xl
            sm:text-5xl
            font-bold
            tracking-tight
            text-white
          ">
            {t.services.title}
            <span className="text-blue-400">.</span>
          </h2>

          <p className="
            mt-4
            max-w-xl
            text-sm
            sm:text-base
            leading-relaxed
            text-slate-400
          ">
            {t.services.description}
          </p>
        </motion.div>

        {/* SERVICE CARDS */}

        <div className="grid gap-6 md:grid-cols-3">

          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <motion.article
                key={service.key}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.15,
                }}
                whileHover={{ y: -8 }}
                className="
                  group
                  overflow-hidden
                  rounded-3xl
                  border
                  border-white/10
                  bg-[#111522]
                  p-3
                  transition-colors
                  hover:border-blue-400/40
                "
              >

                {/* VISUAL */}

                <div className="relative">
                  <ServiceVisual service={service} />

                  <div className="
                    absolute
                    right-4
                    top-4
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/10
                    bg-black/30
                    text-blue-400
                    backdrop-blur-md
                  ">
                    <Icon size={19} />
                  </div>
                </div>

                {/* CONTENT */}

                <div className="px-4 pb-5 pt-6">

                  <div className="
                    mb-3
                    flex
                    items-center
                    justify-between
                  ">
                    <span className="
                      text-xs
                      tracking-widest
                      text-blue-400
                    ">
                      {service.number}
                    </span>

                    <FiArrowUpRight
                      className="
                        text-slate-500
                        transition-all
                        duration-300
                        group-hover:-translate-y-1
                        group-hover:translate-x-1
                        group-hover:text-blue-400
                      "
                      size={20}
                    />
                  </div>

                  <h3 className="
                    text-xl
                    sm:text-2xl
                    font-semibold
                    text-white
                  ">
                    {t.services[service.key].title}
                  </h3>

                  <p className="
                    mt-3
                    min-h-[72px]
                    text-sm
                    leading-6
                    text-slate-400
                  ">
                    {t.services[service.key].description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {service.tags.map((tag) => (
                      <span
                        key={tag}
                        className="
                          rounded-full
                          border
                          border-white/10
                          bg-white/[0.03]
                          px-3
                          py-1.5
                          text-[10px]
                          tracking-wide
                          text-slate-400
                        "
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                </div>
              </motion.article>
            );
          })}

        </div>
      </div>
    </section>
  );
}
