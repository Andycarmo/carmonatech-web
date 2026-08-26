import {
  FiCheckCircle
} from "react-icons/fi";

import { useLanguage } from "../i18n/LanguageContext";

export default function WorkingWithMe() {

  const { t } = useLanguage();

  return (

    <section className="py-24">

      <div className="max-w-7xl mx-auto px-8">

        <div className="grid lg:grid-cols-2 gap-24 items-center">

          <div>

            <p className="text-blue-400 uppercase tracking-widest mb-4">
              {t.working.title}
            </p>

            <h2 className="text-5xl font-bold mb-8">

              {t.working.heading1}

              <br />

              {t.working.heading2}

            </h2>

            <p className="text-gray-400 leading-8">
              {t.working.description}
            </p>

          </div>

          <div className="space-y-6">

            {t.working.items.map((item, index) => (

              <div
                key={index}
                className="flex items-start gap-4"
              >

                <FiCheckCircle
                  className="text-blue-500 mt-1"
                  size={22}
                />

                <p className="text-lg text-gray-300">
                  {item}
                </p>

              </div>

            ))}

          </div>

        </div>

      </div>

    </section>

  );
}