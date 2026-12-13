import {
  FiBriefcase,
  FiBookOpen,
  FiAward
} from "react-icons/fi";

import { useLanguage } from "../i18n/LanguageContext";
import CompaniesCarousel from "../components/CompaniesCarousel";

const timeline = [
  {
    title: "Unilever",
    key: "unilever",
    icon: <FiBriefcase />,
  },
  {
    title: "Experiencia Industrial",
    key: "industrial",
    icon: <FiAward />,
  },
  {
    title: "Formación",
    key: "education",
    icon: <FiBookOpen />,
  },
];

export default function Experience() {
  const { t, language } = useLanguage();

  return (
    <section
      id="experience"
      className="py-24"
    >

      <div className="max-w-6xl mx-auto px-8">

        <div className="text-center mb-24">

          <p className="uppercase tracking-[0.3em] text-blue-400 mb-4">
            {t.experience.title}
          </p>

          <h2 className="text-5xl font-bold">
            {t.experience.heading1}

            <br />

            {t.experience.heading2}
          </h2>

        </div>
        
        <CompaniesCarousel />

        <div className="relative border-l border-white/10 ml-5">

          {timeline.map((item, index) => {

            const experience = t.experience.timeline[item.key];

            return (
              <div
                key={item.key}
                className="mb-20 ml-12 relative"
              >

                <div
                  className="
                    absolute
                    -left-[58px]
                    top-1
                    w-10
                    h-10
                    rounded-full
                    bg-blue-500
                    flex
                    items-center
                    justify-center
                    text-white
                  "
                >
                  {item.icon}
                </div>

                <p className="text-blue-400 mb-2">
                  {experience.period}
                </p>

                <h3 className="text-3xl font-bold">
                  {item.title}
                </h3>

                <h4 className="text-xl text-gray-400 mb-6">
                  {experience.subtitle}
                </h4>

                <p className="text-gray-400 leading-8 mb-8">
                  {experience.description}
                </p>



{item.key === "unilever" && (
  <div className="
    my-10
    max-w-3xl
    grid
    grid-cols-1
    sm:grid-cols-[220px_1fr]
    gap-6
    p-4
    rounded-2xl
    border border-white/10
    bg-white/[0.035]
    hover:border-blue-500/30
    transition-all duration-300
  ">

    {/* VIDEO */}
    <div className="
      relative
      overflow-hidden
      rounded-xl
      bg-black
      aspect-[9/16]
      max-w-[220px]
      w-full
      mx-auto
      sm:mx-0
    ">
      <video
        className="w-full h-full object-cover"
        controls
        muted
        playsInline
        preload="metadata"
      >
        <source
          src="/videos/experiencia-soldadura.mp4"
          type="video/mp4"
        />
      </video>
    </div>

    {/* INFORMATION */}
    <div className="flex flex-col justify-center py-3">

      <span className="
        text-blue-400
        text-xs
        tracking-[0.2em]
        uppercase
        font-semibold
        mb-4
      ">
        {language === "en"
          ? "Hands-on Experience"
          : "Experiencia Práctica"}
      </span>

      <h4 className="
        text-2xl
        font-bold
        text-white
        mb-3
      ">
        {language === "en"
          ? "Engineering in Action."
          : "Ingeniería en Acción."}
      </h4>

      <p className="
        text-gray-400
        text-sm
        leading-7
        mb-6
      ">
        {language === "en"
          ? "From technical knowledge to real-world execution. Practical experience in welding, fabrication, and industrial maintenance processes."
          : "Del conocimiento técnico a la ejecución. Experiencia práctica en procesos de soldadura, fabricación y mantenimiento industrial."}
      </p>

      <div className="space-y-3">

        {(language === "en"
          ? [
              "Industrial Welding",
              "Mechanical Fabrication",
              "Industrial Maintenance",
            ]
          : [
              "Soldadura industrial",
              "Fabricación mecánica",
              "Mantenimiento industrial",
            ]
        ).map((skill) => (
          <div
            key={skill}
            className="flex items-center gap-3 text-sm text-gray-300"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            {skill}
          </div>
        ))}

      </div>

    </div>
  </div>
)}


                <div className="flex flex-wrap gap-3">

                  {experience.skills.map((skill) => (
                    <span
                      key={skill}
                      className="
                        px-4
                        py-2
                        rounded-full
                        bg-white/5
                        border
                        border-white/10
                        text-sm
                      "
                    >
                      {skill}
                    </span>
                  ))}

                </div>

              </div>
            );
          })}

        </div>

      </div>

    </section>
  );
}