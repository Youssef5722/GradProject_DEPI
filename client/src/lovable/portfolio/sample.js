import studybuddy from "@/assets/project-studybuddy.jpg";
import taskflow from "@/assets/project-taskflow.jpg";
import weathernow from "@/assets/project-weathernow.jpg";
import portrait from "@/assets/developer-portrait-warm.jpg";



/** Example content used for template previews and as the starting draft. */
export const SAMPLE_DRAFT = {
  personalInfo: {
    fullName: "Alex Morgan",
    professionalTitle: "Frontend Developer",
    profileImage: portrait,
    email: "alex@example.com",
    github: "https://github.com/example",
    linkedin: "https://linkedin.com/in/example",
    website: "",
  },
  about:
    "A passionate developer who enjoys building modern web experiences. I care about clear interfaces, accessible design and code that is easy for the next person to read.",
  skills: ["HTML", "CSS", "JavaScript", "React", "Python", "C++", "Git", "Bootstrap"],
  projects: [
    {
      id: "project-1",
      name: "TaskFlow",
      description:
        "A modern task management application with drag-and-drop boards and daily planning.",
      technologies: ["React", "CSS"],
      image: taskflow,
      liveUrl: "https://example.com/taskflow",
      githubUrl: "https://github.com/example/taskflow",
    },
    {
      id: "project-2",
      name: "WeatherNow",
      description: "A clean weather dashboard that shows a seven-day forecast for any city.",
      technologies: ["JavaScript", "HTML", "CSS"],
      image: weathernow,
      liveUrl: "",
      githubUrl: "https://github.com/example/weathernow",
    },
    {
      id: "project-3",
      name: "StudyBuddy",
      description: "A flashcard and quiz tool that helps students revise for exams.",
      technologies: ["Python", "Bootstrap"],
      image: studybuddy,
      liveUrl: "https://example.com/studybuddy",
      githubUrl: "",
    },
  ],
  experience: [],
  education: [],
  certifications: [],
};

/**
 * Example of what reading a CV would produce. CV reading is simulated: every upload
 * yields this data until a real document parser is connected.
 */
export const SAMPLE_CV_DRAFT = {
  personalInfo: {
    fullName: "Alex Morgan",
    professionalTitle: "Frontend Developer",
    profileImage: "",
    email: "alex@example.com",
    github: "https://github.com/example",
    linkedin: "https://linkedin.com/in/example",
    website: "",
  },
  about:
    "Frontend developer and recent computer science graduate with hands-on experience building responsive web applications in React. Comfortable working in small teams and turning designs into clean, accessible interfaces.",
  skills: ["HTML", "CSS", "JavaScript", "React", "Python", "C++", "Git", "Bootstrap"],
  projects: SAMPLE_DRAFT.projects,
  experience: [
    {
      id: "exp-1",
      role: "Frontend Developer Intern",
      company: "Brightside Studio",
      period: "Jun 2025 – Sep 2025",
      description:
        "Built reusable interface components and improved page load times on a client dashboard.",
    },
    {
      id: "exp-2",
      role: "Teaching Assistant, Web Development",
      company: "University Computing Department",
      period: "Sep 2024 – May 2025",
      description: "Supported first-year students in weekly labs covering HTML, CSS and JavaScript.",
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "BSc Computer Science",
      school: "Example University",
      period: "2022 – 2026",
    },
  ],
  certifications: [
    {
      id: "cert-1",
      name: "Responsive Web Design",
      issuer: "freeCodeCamp",
      year: "2024",
    },
  ],
};
