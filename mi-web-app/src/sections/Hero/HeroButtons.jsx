import Button from "../../ui/Button";
import { useLanguage } from "../../i18n/LanguageContext";

export default function HeroButtons() {
  const { t } = useLanguage();

  return (
    <div
      className="
        flex
        gap-5
        mt-10
        flex-wrap
      "
    >
      <a href="#portfolio">
        <Button>
          {t.hero.projects}
        </Button>
      </a>

      <a href="#contact">
        <Button variant="secondary">
          {t.hero.talk}
        </Button>
      </a>
    </div>
  );
}