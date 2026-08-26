import { useLanguage } from "../../i18n/LanguageContext";
import { portfolio } from "./portfolioData";
import PortfolioCard from "./PortfolioCard";

function Portfolio() {
  const { t } = useLanguage();

  return (
    <section
      id="portfolio"
      className="py-24 bg-[#090B1A]"
    >

      <div className="max-w-7xl mx-auto px-8">

        <span className="text-blue-400 uppercase tracking-widest">
          {t.portfolio.title}
        </span>

        <h2 className="text-5xl font-bold mt-3">
          {t.portfolio.heading}
        </h2>

        <p className="text-gray-400 mt-6 max-w-2xl">
          {t.portfolio.description}
        </p>

        <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-8 mt-16">

          {portfolio.map((project) => (

            <PortfolioCard
              key={project.id}
              project={project}
            />

          ))}

        </div>

      </div>

    </section>
  );
}

export default Portfolio;