
import { companies } from "../data/companies";

export default function CompaniesCarousel() {
  return (
    <div className="mt-16 mb-20 overflow-hidden">

      <div className="text-center mb-8">
        <p className="
          text-xs
          uppercase
          tracking-[0.25em]
          text-gray-500
        ">
          Professional Background
        </p>

        <h3 className="text-xl font-semibold text-white mt-2">
          Companies I've worked with
        </h3>
      </div>

      <div className="companies-marquee">

        <div className="companies-track">

          {[...companies, ...companies].map((company, index) => (
            <div
              key={`${company.id}-${index}`}
              className="company-item"
            >
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={company.name}
                  className="company-logo"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                    event.currentTarget.nextElementSibling.style.display = "block";
                  }}
                />
              ) : null}

              <span
                className="company-name"
                style={{
                  display: company.logo ? "none" : "block",
                }}
              >
                {company.name}
              </span>
            </div>
          ))}

        </div>

      </div>
    </div>
  );
}
