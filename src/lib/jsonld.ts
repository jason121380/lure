import type { Brand } from "@/content/data";
import { absoluteUrl, SITE_URL } from "./site";

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const LOCAL_ID = `${SITE_URL}/#localbusiness`;

export function organizationLd(brand: Brand) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: brand.name,
    alternateName: brand.alternateNames,
    legalName: brand.legalName,
    url: `${SITE_URL}/`,
    logo: { "@type": "ImageObject", url: absoluteUrl("/images/logo.png"), width: 561, height: 244 },
    image: absoluteUrl("/images/og-image.jpg"),
    description: brand.description,
    slogan: brand.slogan,
    taxID: brand.taxId,
    telephone: brand.phone,
    address: postalAddress(brand),
    sameAs: [brand.instagram, brand.lineUrl, "https://landing.lure.com.tw/"],
    award: brand.partners,
    knowsAbout: ["美業行銷", "Meta 廣告", "Google 廣告", "社群代操", "設計師一頁式網站", "SEO", "AI 客服", "美業系統"],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: brand.phone,
      contactType: "customer service",
      areaServed: "TW",
      availableLanguage: ["zh-Hant"],
    },
  };
}

function postalAddress(brand: Brand) {
  return {
    "@type": "PostalAddress",
    streetAddress: brand.address.street,
    addressLocality: brand.address.locality,
    addressRegion: brand.address.region,
    postalCode: brand.address.postalCode,
    addressCountry: brand.address.country,
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: "LURE 吸引力",
    alternateName: ["LURE", "lure ai", "LURE AI", "吸引力科技"],
    inLanguage: "zh-Hant-TW",
    publisher: { "@id": ORG_ID },
  };
}

export function localBusinessLd(brand: Brand) {
  return {
    "@context": "https://schema.org",
    "@type": ["ProfessionalService", "LocalBusiness"],
    "@id": LOCAL_ID,
    name: `${brand.name}（${brand.legalName}）`,
    image: absoluteUrl("/images/logo.png"),
    url: `${SITE_URL}/`,
    telephone: brand.phone,
    priceRange: "$$",
    parentOrganization: { "@id": ORG_ID },
    address: postalAddress(brand),
    geo: { "@type": "GeoCoordinates", latitude: brand.geo.lat, longitude: brand.geo.lng },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: brand.hours.days,
      opens: brand.hours.opens,
      closes: brand.hours.closes,
    },
    sameAs: [brand.instagram, brand.lineUrl],
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "首頁", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function serviceLd(opts: { name: string; description: string; path: string; items: { name: string; description: string }[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    provider: { "@id": ORG_ID },
    areaServed: { "@type": "Country", name: "Taiwan" },
    audience: { "@type": "BusinessAudience", audienceType: "美業店家與設計師" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: opts.name,
      itemListElement: opts.items.map((it) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: it.name, description: it.description },
      })),
    },
  };
}
