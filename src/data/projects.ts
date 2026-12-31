export type ProjectType = "case-study" | "coming-soon";

export interface Project {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  type: ProjectType;
  liveUrl: string;
  caseStudyUrl: string;
}

export const projects: Project[] = [
  {
    id: "agrimate-ai",
    title: "Agrimate AI - AI-powered mobile app to manage crops easier and specific.",
    image: "/images/work-agrimate-ai.svg",
    imageAlt: "Agrimate AI mobile app for managing crops shown on a field screen",
    type: "case-study",
    liveUrl: "",
    caseStudyUrl:
      "https://www.behance.net/gallery/260436873/Agrimate-AI-a-better-way-to-manage-crops",
  },
  {
    id: "pj-distributer",
    title: "PJ Distributer - Website redesign for higher conversion to make more sales.",
    image: "/images/work-pj-distributer.svg",
    imageAlt: "PJ Distributer website redesign displayed on a laptop",
    type: "coming-soon",
    liveUrl: "",
    caseStudyUrl: "",
  },
];
