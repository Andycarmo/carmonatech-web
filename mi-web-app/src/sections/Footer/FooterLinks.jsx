import {
  FiMail,
  FiGithub,
  FiLinkedin,
  FiPhone
} from "react-icons/fi";

import { useLanguage } from "../../i18n/LanguageContext";

function FooterLinks() {

  const { t } = useLanguage();

  return (

    <section className="border-t border-white/10">

      <div className="max-w-7xl mx-auto px-8 py-20 grid lg:grid-cols-4 gap-12">

        {/* DESCRIPCIÓN */}

        <div>

          <h3 className="text-2xl font-bold">
            CarmonaTech
          </h3>

          <p className="text-gray-400 mt-5 leading-7">
            {t.footer.description}
          </p>

        </div>


        {/* NAVEGACIÓN */}

        <div>

          <h4 className="font-semibold mb-6">
            {t.footer.navigation.title}
          </h4>

          <ul className="space-y-3 text-gray-400">

            <li>{t.footer.navigation.home}</li>

            <li>{t.footer.navigation.services}</li>

            <li>{t.footer.navigation.technologies}</li>

            <li>{t.footer.navigation.experience}</li>

            <li>{t.footer.navigation.portfolio}</li>

            <li>{t.footer.navigation.contact}</li>

          </ul>

        </div>


        {/* SERVICIOS */}

        <div>

          <h4 className="font-semibold mb-6">
            {t.footer.services.title}
          </h4>

          <ul className="space-y-3 text-gray-400">

            <li>{t.footer.services.solidworks}</li>

            <li>{t.footer.services.autocad}</li>

            <li>{t.footer.services.revit}</li>

            <li>{t.footer.services.git}</li>

            <li>{t.footer.services.react}</li>

            <li>{t.footer.services.flutter}</li>

          </ul>

        </div>


        {/* CONTACTO */}

        <div>

          <h4 className="font-semibold mb-6">
            {t.footer.contact.title}
          </h4>

          <div className="space-y-4 text-gray-400">

            <div className="flex gap-3">

              <FiMail />

              ancarmonach@gmail.com

            </div>

            <div className="flex gap-3">

              <FiPhone />

              +57 3214649248

            </div>

            <div className="flex gap-3">

              <FiLinkedin />

              {t.footer.contact.linkedin}

            </div>

            <div className="flex gap-3">

              <FiGithub />

              {t.footer.contact.github}

            </div>

          </div>

        </div>

      </div>

    </section>

  );
}

export default FooterLinks;