import {
  FiBriefcase,
  FiBookOpen,
  FiAward
} from "react-icons/fi";

import { useLanguage } from "../i18n/LanguageContext";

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
  const { t } = useLanguage();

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