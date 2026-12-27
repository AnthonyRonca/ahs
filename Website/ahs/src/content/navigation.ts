import { services } from "./projects";

export const pages = [
  { label: "Our Work", href: "/our-work", scene: "cook" },
  { label: "Meet Jose", href: "/meet-jose", scene: "build" },
] as const;

export const servicesOverview = { label: "Services", href: "/services", scene: "family" } as const;
export const navigation = [...pages, servicesOverview];

export const serviceLinks = services.map((service) => ({
  label: service.name,
  href: `/services?room=${service.id}#svc-explorer`,
  scene: service.id,
  featured: "featured" in service && service.featured,
}));
