export interface PortfolioSettings {
  id: number;
  name: string;
  role: string;
  introduction: string;
  supporting_text: string;
  about: string;
  profile_image: string;
  email: string;
  github: string;
  linkedin: string;
  site_title: string;
  site_description: string;
}
export interface Project {
  id: string;
  name: string;
  description: string;
  details: string;
  category: string;
  technologies: string[];
  thumbnail: string;
  gallery: string[];
  live_url: string;
  github_url: string;
  marketplace_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
}
export interface Skill {
  id: string;
  name: string;
  sort_order: number;
}
export interface Portfolio {
  settings: PortfolioSettings;
  projects: Project[];
  skills: Skill[];
}
export const initialPortfolio: Portfolio = {
  settings: {
    id: 1,
    name: "Arnav Kamat",
    role: "Computer Engineering Student | Developer",
    introduction:
      "I build things for the web, explore ideas through code, and turn interesting problems into projects.",
    supporting_text:
      "This is my personal space on the internet — a collection of projects, experiments, and things I’ve built.",
    about:
      "I am a Computer Engineering student interested in web development, software development, and exploring new technologies. I enjoy turning ideas into practical projects and continuously improving my skills.",
    profile_image: "",
    email: "",
    github: "",
    linkedin: "",
    site_title: "Arnav Kamat — Developer Portfolio",
    site_description:
      "Web projects, experiments, and software by Arnav Kamat, a Computer Engineering student and developer.",
  },
  projects: [
    {
      id: "00000000-0000-4000-8000-000000000001",
      name: "PokeCode",
      description: "A Pokémon mini-game inside VS Code.",
      details:
        "Catch Pokémon and build your party, right inside Visual Studio Code. A little adventure in the place where code happens.",
      category: "VS Code Extension",
      technologies: ["JavaScript", "VS Code API"],
      thumbnail: "",
      gallery: [],
      live_url: "",
      github_url: "",
      marketplace_url: "",
      featured: true,
      published: true,
      sort_order: 0,
    },
  ],
  skills: ["HTML", "CSS", "JavaScript", "C++", "Python", "Git", "Visual Studio Code"].map(
    (name, sort_order) => ({ id: `skill-${sort_order}`, name, sort_order }),
  ),
};
export function publicProjects(projects: Project[]) {
  return projects.filter((p) => p.published).sort((a, b) => a.sort_order - b.sort_order);
}
export function isSafeUrl(value: string) {
  if (!value) return true;
  try {
    return ["https:", "http:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
export function portfolioHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
