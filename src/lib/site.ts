import careerData from "@/data/career.json";
import educationData from "@/data/education.json";
import homeContent from "@/data/home.json";
import skillsData from "@/data/skills.json";
import socialsData from "@/data/socials.json";

export const SITE_URL = "https://raoufrezouali.com";
export const SITE_NAME = "Raouf Rezouali";

// Shown on the QR card page and written into the contact file it offers.
export const CONTACT_EMAIL = "contact@raoufrezouali.com";
export const WHATSAPP_NUMBER = "213556953564";

const { position, company } = homeContent.introduction.currentRole;

// Home page title: the name plus the role, which is what people search for.
export const SITE_TITLE = `${SITE_NAME} | ${position}`;
export const SITE_TAGLINE = `${position} at ${company}`;
// Shown under the title in search results, so it names the person, the place
// and the tools people search for. Keep it under about 155 characters, and the
// same as in public/manifest.json.
export const SITE_DESCRIPTION = `${SITE_NAME}, ${SITE_TAGLINE} in Algeria. Linux, Windows Server, Active Directory, pfSense and OpenVPN.`;

function person() {
  const employer = careerData.career.find((job) => job.name === company);
  const [school] = educationData.education;

  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    jobTitle: position,
    knowsAbout: skillsData.marquee[0],
    worksFor: {
      "@type": "Organization",
      name: company,
      ...(employer?.href ? { url: employer.href } : {}),
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: school.name,
      url: school.href,
    },
    address: { "@type": "PostalAddress", addressCountry: "DZ" },
    sameAs: socialsData.socials
      .filter((social) => social.href.startsWith("https://"))
      .map((social) => social.href),
  };
}

// schema.org markup for the home page. WebSite gives search engines the site's
// name; ProfilePage says the page is about one person, with their role, skills
// and profiles.
export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: "raoufrezouali.com",
        inLanguage: "en",
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: SITE_URL,
        name: SITE_TITLE,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: person(),
      },
    ],
  };
}
