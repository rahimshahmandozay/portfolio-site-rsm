export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export const site = {
  title: "Rahim Shah – Product Designer",
  description:
    "Portfolio of Rahim Shah, a product designer desinging for higher conversion.",
  lang: "en",
  email: "rahimshah.mandozay@gmail.com",
  availability: "Available",
  nav: [
    { label: "Work", href: "#work" },
    { label: "Testimonials", href: "#testimonials" },
    { label: "Contact", href: "#contact" },
    { label: "About", href: "#about" },
  ],
  headerCta: { label: "Let’s talk →", href: "https://calendly.com/rahimshah-mandozay/15-minute-call" },
  bookingUrl: "https://calendly.com/rahimshah-mandozay/15-minute-call",
  hero: {
    tags: ["UI UX design", "Product design", "Design system", "UX research"],
    title: "I’m Rahim Shah, I think before design.",
    text: "Think, sketch, and me + AI = extradentary result. Logical right?",
    primaryCta: {
      label: "Let’s talk on your project",
      href: "https://calendly.com/rahimshah-mandozay/15-minute-call",
    },
    secondaryCta: {
      label: "View resume",
      href: "https://drive.google.com/file/d/1cCHzTlAxBFkEvVuO8d0EumuFSLg1MPfj/view?usp=sharing",
    },
    photoDesktop: "/images/hero-rahim-with-shadow.svg",
    photoMobile: "/images/hero-rahim-mobile.svg",
    photoAlt: "Portrait of Rahim Shah in a black T-shirt, looking to the side",
  },
  contact: {
    heading: "Contact me",
    boxTitle: "A simple way is to book a call",
    boxText:
      "In this call, we will discuss on how some small fixes and tweaks could make a big impact on your product. A short 15 min call, big impact.",
    cta: {
      label: "Let’s talk on your project",
      href: "https://calendly.com/rahimshah-mandozay/15-minute-call",
    },
    emailPrefix: "Or write me at",
    glow: "/images/contact-glow.svg",
  },
  about: {
    experience: "2+ years of experience in the industry",
    name: "A 22 years old designer",
    bio: "UI/UX designer since 2024. During my university time, I believed in myself and wanted to be a designer instead of developer. Before becoming designer, I was building mobile apps. Design is a problem-solving skill that’s why I like it..",
    photo: "/images/about-rahim.svg",
    photoAlt: "Rahim Shah in a white T-shirt",
  },
  socials: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/rahimshahmandozay" },
    { label: "X(Twitter)", url: "https://x.com/rsmandozay" },
  ],
} as const;
