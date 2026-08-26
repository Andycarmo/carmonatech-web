import { useLanguage } from "../../i18n/LanguageContext";

function FooterBottom() {

  const { t } = useLanguage();

  return (

    <section className="border-t border-white/10">

      <div className="max-w-7xl mx-auto px-8 py-8 flex justify-between items-center text-gray-500 text-sm">

        <span>
          {t.footer.bottom.copyright}
        </span>

        <span>
          {t.footer.bottom.credit}
        </span>

      </div>

    </section>

  );
}

export default FooterBottom;