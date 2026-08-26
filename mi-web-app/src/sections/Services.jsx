import { motion } from "framer-motion";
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
}