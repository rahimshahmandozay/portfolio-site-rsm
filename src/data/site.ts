export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export const site = {
  title: "Rahim Shah – UI/UX Designer",
  description:
    "Portfolio of Rahim Shah, a UI/UX and product designer creating thoughtful, clear digital experiences.",
  lang: "en",
  email: "rahimshah.mandozay@gmail.com",
  availability: "Available",
  nav: [
    { label: "Work", href: "#work" },
    { label: "Testimonials", href: "#testimonials" },
    { label: "Contact", href: "#contact" },
    { label: "About", href: "#about" },
  ],
  hero: {
    tags: ["UI UX design", "Product design", "Design system", "UX research"],
    title: "I’m Rahim Shah, I think before design.",
    text: "Think, sketch, and me + AI = extradentary result. Logical right?",
    primaryCta: { label: "Let’s talk on your project", href: "#contact" },
    resumeUrl: "",
    photo: "/images/hero-rahim.png",
    photoAlt: "Portrait of Rahim Shah in a black T-shirt, looking to the side",
  },
  socials: [
    { label: "LinkedIn", url: "" },
    { label: "X(Twitter)", url: "" },
  ],
  about: {
    photo: "/images/about-rahim.png",
    photoAlt: "Rahim Shah in a white T-shirt",
  },
} as const;
