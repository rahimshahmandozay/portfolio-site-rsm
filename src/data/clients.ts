export interface ClientLogo {
  name: string;
  logo: string;
  alt: string;
  width: number;
  height: number;
}

export const clients: ClientLogo[] = [
  {
    name: "Talent Forge",
    logo: "/images/logo-talent-forge.svg",
    alt: "Talent Forge logo",
    width: 116,
    height: 40,
  },
  {
    name: "Al Habib Habibi",
    logo: "/images/logo-al-habib-habibi.svg",
    alt: "Al Habib Habibi logo",
    width: 161,
    height: 40,
  },
];
