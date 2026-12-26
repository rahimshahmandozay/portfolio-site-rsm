export interface Project {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  liveUrl: string;
  caseStudyUrl: string;
  comingSoon: boolean;
}

const AGRIMATE_TITLE =
  "Agrimate AI - AI-powered mobile app to manage crops easier and specific.";

export const projects: Project[] = [
  {
    id: "agrimate-1",
    title: AGRIMATE_TITLE,
    image: "/images/agrimate-field.png",
    imageAlt: "Farmer using the Agrimate AI app in a crop field",
    liveUrl: "",
    caseStudyUrl: "",
    comingSoon: false,
  },
  {
    id: "agrimate-2",
    title: AGRIMATE_TITLE,
    image: "/images/agrimate-phone.png",
    imageAlt: "Agrimate AI home screen on a phone",
    liveUrl: "",
    caseStudyUrl: "",
    comingSoon: true,
  },
  {
    id: "agrimate-3",
    title: AGRIMATE_TITLE,
    image: "/images/agrimate-phone.png",
    imageAlt: "Agrimate AI home screen on a phone",
    liveUrl: "",
    caseStudyUrl: "",
    comingSoon: true,
  },
  {
    id: "agrimate-4",
    title: AGRIMATE_TITLE,
    image: "/images/agrimate-field.png",
    imageAlt: "Farmer using the Agrimate AI app in a crop field",
    liveUrl: "",
    caseStudyUrl: "",
    comingSoon: false,
  },
];
