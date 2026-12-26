export interface Testimonial {
  id: string;
  quoteTitle: string;
  quote: string;
  name: string;
  role: string;
  flag: string;
  avatar: string;
  avatarAlt: string;
}

export const testimonials: Testimonial[] = [
  {
    id: "muhammad-nabi",
    quoteTitle: "“Impressed by his work!”",
    quote:
      "“Rahim Shah has a different way of looking at design. He always focus on how things work. He is very attention to detail. I enjoy working with him as he pays attention to the details.”",
    name: "Muhammad Nabi",
    role: "Founder of codewithnabi.dev",
    flag: "🇹🇷",
    avatar: "/images/avatar-muhammad-nabi.png",
    avatarAlt: "Portrait of Muhammad Nabi",
  },
  {
    id: "shekiba-naseri",
    quoteTitle: "“Easy to work with!”",
    quote:
      "“What I appreciate about him is how he understands an idea and turns it into something clear. He listens, asks the right questions, and brings logical solutions to the table.”",
    name: "Shekiba Naseri",
    role: "CEO of Talentforge hub",
    flag: "🇦🇫",
    avatar: "/images/avatar-shekiba-naseri.png",
    avatarAlt: "Portrait of Shekiba Naseri",
  },
  {
    id: "rahim-dad-azimi",
    quoteTitle: "“My honest thought”",
    quote:
      "“Working with Rahim Shah has been a great experience. He has a good eye for details and simple way of solving problems. Pushing every pixel by logic is what he does.”",
    name: "Rahim Dad Azimi",
    role: "Content creater at Hoshaan",
    flag: "🇦🇫",
    avatar: "/images/avatar-rahim-dad-azimi.png",
    avatarAlt: "Portrait of Rahim Dad Azimi",
  },
];
