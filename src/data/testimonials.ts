export interface Testimonial {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  flag: string;
  name: string;
  position: string;
}

export const testimonials: Testimonial[] = [
  {
    id: "muhammad-nabi",
    title: "“Impressed by his work!”",
    description:
      "“Rahim Shah has a different way of looking at design. He always focus on how things work. He is very attention to detail. I enjoy working with him as he pays attention to the details.”",
    image: "/images/avatar-muhammad-nabi.svg",
    imageAlt: "Portrait of Muhammad Nabi",
    flag: "/images/flag-turkey.svg",
    name: "Muhammad Nabi",
    position: "Founder of codewithnabi.dev",
  },
  {
    id: "shekiba-naseri",
    title: "“Easy to work with!”",
    description:
      "“What I appreciate about him is how he understands an idea and turns it into something clear. He listens, asks the right questions, and brings logical solutions to the table.”",
    image: "",
    imageAlt: "",
    flag: "/images/flag-afghanistan.svg",
    name: "Shekiba Naseri",
    position: "CEO of Talentforge hub",
  },
  {
    id: "rahim-dad-azimi",
    title: "“My honest thought”",
    description:
      "“Working with Rahim Shah has been a great experience. He has a good eye for details and simple way of solving problems. Pushing every pixel by logic is what he does.”",
    image: "/images/avatar-rahim-dad-azimi.svg",
    imageAlt: "Portrait of Rahim Dad Azimi",
    flag: "/images/flag-afghanistan.svg",
    name: "Rahim Dad Azimi",
    position: "Content creater at Hoshaan",
  },
];
