import { useLanguage } from "../../i18n/LanguageContext";

export default function HeroStats() {
  const { t } = useLanguage();

  const stats = [
    {
      number: "+15",
      label: t.hero.stats.years,
    },
    {
      number: "+50",
      label: t.hero.stats.projects,
    },
    {
      number: "+5",
      label: t.hero.stats.technologies,
    },
  ];

  return (
    <div
      className="
        mt-20
        grid
        grid-cols-3
        gap-10
        max-w-xl
      "
    >
      {stats.map((item) => (
        <div key={item.label}>
          <h3
            className="
              text-4xl
              font-bold
              text-blue-400
            "
          >
            {item.number}
          </h3>

          <p className="text-slate-400">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
}