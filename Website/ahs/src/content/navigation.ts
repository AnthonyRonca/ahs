import { services } from "./projects";

export const pages = [
  { label: "Our Work", href: "/our-work", scene: "wood-island" },
  { label: "Meet Jose", href: "/meet-jose", scene: "jose" },
] as const;

export const servicesOverview = {
  label: "Services",
  href: "/services",
  scene: "fireplace",
} as const;
export const navigation = [...pages, servicesOverview];

export const serviceLinks = services.map((service) => ({
  label: service.name,
  href: `/services?room=${service.id}#svc-explorer`,
  scene: service.id,
  featured: "featured" in service && service.featured,
}));
