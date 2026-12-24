export type Stop = {
  when: string;
  title: string;
  org: string;
  text: string;
  /** The one line the home page shows; the résumé has the rest. */
  short: string;
  points?: string[];
  links?: { label: string; sub: string; href: string }[];
};

export const journey: Stop[] = [
  {
    when: "2020 — 2021",
    title: "Class XII, Science",
    short: "Maths pulled me toward computer science",
    org: "Amol Chand Public School",
    text: "Physics, Chemistry and Mathematics, finishing with 80%. The maths is what pulled me toward computer science.",
  },
  {
    when: "2022 — 2026",
    title: "B.Tech, Computer Science",
    short: "Bennett University",
    org: "Bennett University",
    text: "Data structures, algorithms, AI, machine learning, databases, operating systems and networks. GPA 7.7.",
  },
  {
    when: "2023",
    title: "Three certifications",
    short: "The fundamentals, properly",
    org: "Foundations",
    text: "The fundamentals, properly.",
    links: [
      { label: "Data Structures", sub: "UC San Diego", href: "https://www.coursera.org/verify/8THU48LUYCSE" },
      { label: "Using Git for Distributed Development", sub: "The Linux Foundation", href: "https://www.coursera.org/verify/KRATMM4CST3T" },
      { label: "Design Patterns", sub: "University of Alberta", href: "https://www.coursera.org/verify/MV89FH53G8YA" },
    ],
  },
  {
    when: "2024",
    title: "Deep learning and NLP",
    short: "Two DeepLearning.AI courses",
    org: "DeepLearning.AI",
    text: "Two specialisation courses, then a research paper.",
    links: [
      { label: "Improving Deep Neural Networks", sub: "DeepLearning.AI", href: "https://www.coursera.org/verify/GO55F28EYD05" },
      { label: "NLP with Classification and Vector Spaces", sub: "DeepLearning.AI", href: "https://www.coursera.org/verify/RZKQFZRKDQE1" },
    ],
  },
  {
    when: "Research",
    title: "A research paper",
    short: "Spotting hidden orders in crypto markets",
    org: "Co-author",
    text: "Deep-learning-based detection of iceberg orders in cryptocurrency markets: a real-time system for predicting market behaviour and spotting hidden orders.",
  },
  {
    when: "Dec 2024",
    title: "Third runner-up",
    short: "Smart India Hackathon",
    org: "Smart India Hackathon 2024",
    text: "Placed third runner-up at one of India's largest national hackathons, held at Bennett University.",
  },
  {
    when: "Feb 2026 — Sep 2026",
    title: "AI engineering intern",
    short: "Trangile Services",
    org: "Trangile Services",
    text: "Applied AI in production:",
    points: [
      "A vision-based service that turns purchase orders and scans into schema-validated JSON.",
      "YOLO detection and image-classification models for KYC documents.",
      "MCP servers and tools that let an agent plan, call tools and stream results.",
      "Workflow automation with Playwright and Selenium, and secure APIs with JWT auth.",
    ],
  },
];

/** The journey on the home page, most important first. `type` says plainly what each step is. */
export type Step = {
  id: "internship" | "degree" | "paper" | "hackathon" | "courses" | "school";
  type: string;
  when: string;
  title: string;
  where: string;
  line?: string;
  built?: { name: string; text: string; stack: string; slug?: string }[];
  figure?: { value: string; label: string };
  topics?: string[];
  links?: { label: string; sub: string; href: string }[];
};

export const path: Step[] = [
  {
    id: "internship",
    type: "Internship",
    when: "Feb 2026 to Sep 2026",
    title: "AI engineering intern",
    where: "Trangile Services, Noida",
    built: [
      { name: "Document AI", text: "Built a service that turns purchase-order scans into schema-validated JSON.", stack: "Qwen3-VL, vLLM, FastAPI, MongoDB", slug: "po-extraction" },
      { name: "Computer vision", text: "Trained and deployed two models that find cheques and passbooks in photos and tell them apart.", stack: "YOLO, PyTorch, OCR", slug: "kyc-vision" },
      { name: "AI agents", text: "Built MCP servers that let a language model plan a task and call real tools.", stack: "MCP, FastMCP, Python", slug: "mcp-agent" },
      { name: "Secure backend", text: "Added login and data validation to the APIs, and automated browser work.", stack: "JWT, MongoDB, Playwright, Selenium" },
    ],
  },
  {
    id: "degree",
    type: "Degree",
    when: "Sep 2022 to May 2026",
    title: "B.Tech in Computer Science",
    where: "Bennett University",
    figure: { value: "7.7", label: "GPA" },
    topics: ["Artificial intelligence", "Machine learning", "Data structures", "Algorithms", "Databases", "Operating systems", "Networks"],
  },
  {
    id: "paper",
    type: "Research paper",
    when: "Co-author",
    title: "Finding hidden orders in crypto markets",
    where: "Deep learning, in real time",
    line: "Big traders hide a large order by showing only its tip. The model learns to spot the rest.",
    topics: ["Deep Learning-Based Detection of Iceberg Orders in Cryptocurrency Markets"],
  },
  {
    id: "hackathon",
    type: "Hackathon",
    when: "Dec 2024",
    title: "Third runner-up",
    where: "Smart India Hackathon 2024",
    line: "One of India's largest national hackathons.",
  },
  {
    id: "courses",
    type: "Courses",
    when: "2023 and 2024",
    title: "Five certified courses",
    where: "On Coursera",
    links: [
      { label: "Improving Deep Neural Networks", sub: "DeepLearning.AI", href: "https://www.coursera.org/verify/GO55F28EYD05" },
      { label: "NLP with Classification and Vector Spaces", sub: "DeepLearning.AI", href: "https://www.coursera.org/verify/RZKQFZRKDQE1" },
      { label: "Data Structures", sub: "UC San Diego", href: "https://www.coursera.org/verify/8THU48LUYCSE" },
      { label: "Design Patterns", sub: "University of Alberta", href: "https://www.coursera.org/verify/MV89FH53G8YA" },
      { label: "Using Git for Distributed Development", sub: "The Linux Foundation", href: "https://www.coursera.org/verify/KRATMM4CST3T" },
    ],
  },
  {
    id: "school",
    type: "School",
    when: "Apr 2020 to Mar 2021",
    title: "Class XII, Science",
    where: "Amol Chand Public School",
    line: "Maths is what pulled me toward computer science.",
    figure: { value: "80%", label: "CBSE board" },
    topics: ["Physics", "Chemistry", "Maths"],
  },
];
