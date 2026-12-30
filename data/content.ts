import type { ShapeName } from "@/lib/shapes";

const email = "ujjwalppokharel@gmail.com";

export const profile = {
  name: "Ujjwal Pokharel",
  title: "Software Engineer",
  pitch:
    "I build full-stack web applications end to end, from React and Next.js interfaces to NestJS and PostgreSQL behind them. 4+ years in, now moving into AI engineering.",
  github: "https://github.com/ujjwalpokharel",
  linkedin: "https://www.linkedin.com/in/ujjwal-pokharel-7b3169213/",
  email,
  /** Opens a new Gmail message. Use `mailto:${email}` for the visitor's own mail app. */
  emailLink: `https://mail.google.com/mail/?view=cm&fs=1&to=${email}`,
};

export const nav = ["Work", "Experience", "About", "Skills", "Contact"];

type Step = { title: string; body: string; shape: ShapeName };

export const caseStudy: {
  title: string;
  role: string;
  body: string;
  steps: Step[];
  stack: string[];
} = {
  title: "CareTorter",
  role: "Project lead",
  body: "A medical documentation system that turns doctor-patient conversations into structured documents, then takes them through review and approval.",
  steps: [
    {
      title: "Record",
      body: "It starts with a conversation. The system records what the doctor and the patient say.",
      shape: "voice",
    },
    {
      title: "Structure",
      body: "The recording is converted into a structured medical document.",
      shape: "document",
    },
    {
      title: "Review",
      body: "QA and Scribe are separate roles, and the review workflow is built around what each one does.",
      shape: "review",
    },
    {
      title: "Approve",
      body: "The document finishes with approval, inside the same role-based workflow.",
      shape: "approved",
    },
  ],
  stack: ["Next.js", "NestJS", "PostgreSQL", "TypeScript"],
};

export const projects: (Step & { stack: string[] })[] = [
  {
    title: "Care Kernel",
    body: "A full-stack platform for providers in Australia's National Disability Insurance Scheme (NDIS). I ship features, enhancements and fixes across the React frontend and the NestJS and PostgreSQL backend.",
    stack: ["React", "Next.js", "Ant Design", "NestJS", "Sequelize"],
    shape: "kernel",
  },
  {
    title: "Human Resources Management System",
    body: "A responsive HR interface built with Tailwind CSS, localized with i18next, and kept consistent with ESLint and Prettier standards.",
    stack: ["React", "TypeScript", "Tailwind", "i18next"],
    shape: "people",
  },
  {
    title: "Task Management System",
    body: "An adaptable, fast-loading task management interface with role-based security for reliable user authentication.",
    stack: ["React", "TypeScript", "REST API", "Nx"],
    shape: "board",
  },
];

export const experience: {
  date: string;
  title: string;
  company: string;
  place: string;
  points: string[];
  stack: string[];
  shape: ShapeName;
}[] = [
  {
    date: "Sep 2024 to present",
    title: "Software Engineer",
    company: "Care Kernel",
    place: "North Sydney, Australia",
    points: [
      "Work across the whole NDIS system: interface, API and database.",
      "Build new features and enhancements, fix bugs and support the product.",
      "Led CareTorter, a medical documentation system with QA and Scribe review roles.",
    ],
    stack: [
      "React",
      "Next.js",
      "Ant Design",
      "NestJS",
      "PostgreSQL",
      "Sequelize",
      "TypeScript",
    ],
    shape: "stack",
  },
  {
    date: "Aug 2022 to May 2024",
    title: "Frontend Developer",
    company: "Channakya Software",
    place: "Sinamangal, Kathmandu",
    points: [
      "Built responsive interfaces for HR and task management systems, with localization and role-based security.",
      "Led code reviews and mentored junior developers.",
      "Improved component reusability and performance.",
    ],
    stack: ["React", "TypeScript", "REST API", "Tailwind", "Nx", "i18next"],
    shape: "interface",
  },
];

export const about = [
  "I started in electronics and communication engineering, then moved into software. Today I work on Care Kernel, a platform for Australia's NDIS, where I develop features, fix bugs and support the product end to end.",
  "Alongside work, I'm doing a Master's in Informatics and Intelligent Systems Engineering at Tribhuvan University.",
  "Away from the keyboard it's football, cricket, table soccer and table tennis.",
];

export const education = [
  {
    date: "May 2026 to present",
    title: "M.Sc. Informatics and Intelligent Systems Engineering",
    place: "Thapathali Campus, IOE, Tribhuvan University, Kathmandu",
  },
  {
    date: "Nov 2017 to Apr 2022",
    title: "B.E. Electronics and Communication Engineering",
    place: "Pulchowk Campus, IOE, Tribhuvan University, Lalitpur",
  },
];

export const skills = [
  { group: "Languages", items: ["JavaScript", "TypeScript"] },
  {
    group: "Frontend",
    items: ["React", "Next.js", "Tailwind", "Ant Design", "Nx", "HTML5", "CSS"],
  },
  {
    group: "Backend and database",
    items: [
      "NestJS",
      "PostgreSQL",
      "Sequelize",
      "JWT Authentication",
      "DBeaver",
    ],
  },
  {
    group: "Cloud and DevOps",
    items: ["AWS SDK", "CI/CD basics", "Git & GitHub"],
  },
  {
    group: "Tools",
    items: ["Figma", "Jira", "Trello", "Slack", "MS Teams", "MS Office"],
  },
];
