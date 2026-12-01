export const projects = [
  {
    slug: "traka",
    number: "01",
    title: "TRAKA",
    year: "2026",
    category: "Product Design + Desktop App",
    description:
      "A Windows app that helps households see where their time goes, with quick logging, smart timers, clear insights and private family sharing.",
    tags: ["Product Design", "UI/UX", "Desktop App", "React"],
    image: "/images/projects/traka/traka-cover.jpg",
    link: "/projects/traka",
    featured: true,
    type: "uiux",
  },
  {
    slug: "omvia",
    number: "02",
    title: "Omvia",
    year: "2025–2026",
    category: "Product Design",
    description:
      "A smart-home app bringing routines, devices, safety, and caregiving into one calm, clear experience.",
    tags: ["Mobile App", "Smart Home", "UI/UX", "Product Design", "Design System"],
    image: "/images/projects/omvia.png",
    link: "/projects/omvia",
    featured: true,
    type: "uiux",
  },
  {
    slug: "613flea",
    number: "03",
    title: "613Flea",
    year: "2025",
    category: "Brand + Web",
    description:
      "A complete brand refresh and responsive website concept for Ottawa's creative marketplace.",
    tags: ["Visual Identity", "UI Design", "Responsive Web", "UI/UX", "Branding"],
    image: "/images/projects/613flea.png",
    link: "/projects/613flea",
    featured: true,
    type: "uiux",
  },
  {
    slug: "pawsitive-futures",
    number: "04",
    title: "Pawsitive Futures",
    year: "2024–2025",
    category: "UX/UI + Front-End",
    description: "A responsive animal rescue website shaped by user research, designed to simplify pet discovery, adoption guidance, and community involvement across mobile, tablet, and desktop.",
    tags: ["User Research", "Responsive Web", "UI/UX", "Front-End"],
    image: "/images/projects/preview.jpg",
    link: "/projects/pawsitive-futures",
    featured: true,
    type: "uiux",
  },
  {
    slug: "auren",
    number: "05",
    title: "Auren",
    year: "2026",
    category: "UI Design + Motion Design",
    description:
      "An adaptive audio app concept designed to help users manage their listening environment through personalized sound modes, intuitive controls, and thoughtful interface design.",
    tags: ["UI Design", "Motion Design", "Prototyping", "Accessibility"],
    image: "/images/projects/auren.jpg",
    link: "/projects/auren",
    featured: false,
    inProgress: false,
    type: "uiux",
  },
  {
    slug: "quench",
    number: "06",
    title: "Quench",
    year: "2022–2024",
    category: "Brand + Packaging",
    description:
      "A conceptual juice brand identity focused on bold packaging, visual refreshment, and campaign-ready product storytelling.",
    tags: ["Branding", "Packaging", "Advertising", "Graphic Design"],
    image: "/images/projects/quench.gif",
    link: "/projects/quench",
    featured: false,
    type: "graphics",
  },
  {
    slug: "blossom-theory",
    number: "07",
    title: "Blossom Theory",
    year: "In Progress",
    category: "Brand Identity / Skincare / Visual Design",
    description:
      "A personal brand identity project for the luxury skincare market, combining botanical elegance with a scalable visual system that builds consumer trust.",
    tags: ["Branding", "Visual Identity", "Skincare", "In Progress"],
    image: "/images/projects/blossom-theory/blossom-theory.mp4",
    link: "/projects/blossom-theory",
    featured: false,
    inProgress: true,
    type: "graphics",
  },

  /*
    Add future projects below.

    Set featured: true only if you want it on the homepage.
    Set featured: false if it should only appear on the Work page.
  */

  /*
  {
    slug: "new-project",
    number: "06",
    title: "New Project",
    year: "2025",
    category: "UI/UX",
    description: "Short project description here.",
    tags: ["UI/UX", "Research", "Prototype"],
    image: "/images/projects/new-project.png",
    link: "/projects/new-project",
    featured: false,
    type: "uiux",
  },
  */
];

export function getFeaturedProjects() {
  return projects.filter((project) => project.featured);
}

export function getWorkProjects() {
  return [
    ...projects.filter((project) => project.type === "uiux"),
    ...projects.filter((project) => project.type === "graphics"),
  ];
}

export function getUiUxProjects() {
  return projects.filter((project) => project.type === "uiux");
}

export function getGraphicsProjects() {
  return projects.filter((project) => project.type === "graphics");
}

export function getProjectBySlug(slug) {
  return projects.find((project) => project.slug === slug);
}

export function getProjectNavigation(currentSlug) {
  const currentIndex = projects.findIndex(
    (project) => project.slug === currentSlug
  );

  if (currentIndex === -1) {
    return {
      previousProject: null,
      nextProject: null,
    };
  }

  const previousProject =
    currentIndex === 0
      ? projects[projects.length - 1]
      : projects[currentIndex - 1];

  const nextProject =
    currentIndex === projects.length - 1
      ? projects[0]
      : projects[currentIndex + 1];

  return {
    previousProject,
    nextProject,
  };
}