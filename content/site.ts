/**
 * Everything the site says, in one place. Copied from the old portfolio's
 * CMS; edit here to change the site.
 */

export const profile = {
  first: "Gungun",
  last: "Pachauri",
  role: "AI Engineer",
  status: "Open to AI / ML roles",
  location: "Noida, India",
  email: "gungunpachauri13@gmail.com",
  github: "https://github.com/gungunpachauri",
  linkedin: "https://www.linkedin.com/in/gungun-pachauri-843405244/",
  builds: ["LLM products", "vision models", "retrieval systems", "agent tools"],
  short:
    "AI engineer and Computer Science graduate from Bennett University. I completed an AI engineering internship at Trangile Services, and I build LLM products, computer vision, RAG systems and agent tools.",
  bio: [
    "I'm an AI engineer. I graduated from Bennett University with a B.Tech in Computer Science in May 2026, and I'm open to AI and ML roles.",
    "I was an AI engineering intern at Trangile Services from February 2026 until 30 September 2026. There I built a vision-based document-extraction service, trained and deployed detection and classification models for KYC documents, and built MCP servers that let models plan and call real tools. The internship has ended.",
    "I also build LLM products of my own, and I co-authored a research paper on detecting iceberg orders in crypto markets with deep learning.",
  ],
};

/** "I build AI that can ...": the strongest work first, each word with the tech behind it. */
export const verbs = [
  { word: "act", tech: "AI agents", from: "Internship", proof: "An LLM plans the task, calls real tools through MCP servers and streams back the result.", link: "MCP agent toolkit", href: "/missions/mcp-agent" },
  { word: "talk", tech: "LLM analytics", from: "Internship", proof: "Ask business data a question in plain language. Get the chart and the reasoning behind it.", link: "Analytics assistant", href: "/missions/analytics-assistant" },
  { word: "read", tech: "Hybrid RAG", from: "My own build", proof: "Answers with citations, and a guardrail that never looks past the page you're on.", link: "Bunko", href: "/missions/bunko" },
  { word: "see", tech: "Computer vision", from: "Internship", proof: "A YOLO detector and a PyTorch classifier, trained and deployed in one pipeline.", link: "KYC vision", href: "/missions/kyc-vision" },
];

export type Mission = {
  slug: string;
  /** The one technical sentence on the home page card. */
  line: string;
  name: string;
  short: string;
  orbit: "inner" | "outer";
  kind: "Internship" | "Personal build";
  color: string;
  colorDeep: string;
  size: number;
  ring?: boolean;
  what: string;
  part: string;
  result: string;
  resultNote: string;
  stack: string[];
  live?: string;
  code?: string;
};

/** Internship work is named for what it does, never by client or product name. */
/* card colours run from white-hot to ember, like the light around the hole */
export const missions: Mission[] = [
  {
    slug: "analytics-assistant",
    line: "LLM-powered natural-language analytics over governed metrics, returning charts with the reasoning behind them.",
    name: "Analytics assistant",
    short: "Ask data in plain language",
    orbit: "inner",
    kind: "Internship",
    color: "#fff3dc",
    colorDeep: "#174f7a",
    size: 0.62,
    what: "Ask the business a question in plain language and get back the chart, the figure and the reason behind it, without waiting on an analyst.",
    part: "Worked on it during my AI internship.",
    result: "A chart in seconds",
    resultNote: "Answers come from the same governed numbers finance uses.",
    stack: ["LLMs", "Analytics", "Python"],
  },
  {
    slug: "po-extraction",
    line: "Vision-language document extraction on layered microservices, with vLLM inference and schema-validated JSON output.",
    name: "PO extraction",
    short: "Scans to validated JSON",
    orbit: "inner",
    kind: "Internship",
    color: "#ffe6b8",
    colorDeep: "#7a3410",
    size: 0.55,
    what: "Turns purchase-order PDFs and scanned images into schema-validated JSON with a vision-language model.",
    part: "Built the service on layered microservices that keep API routing, business logic, parsing and AI inference apart, so LLM and GPU memory stay under control.",
    result: "Scans in, clean data out",
    resultNote: "Served through vLLM behind FastAPI, stored in MongoDB.",
    stack: ["Qwen3-VL", "vLLM", "FastAPI", "MongoDB"],
  },
  {
    slug: "kyc-vision",
    line: "Multi-stage computer vision pipeline: YOLO object detection, image classification, then OCR field extraction.",
    name: "KYC vision",
    short: "Reads bank documents from photos",
    orbit: "inner",
    kind: "Internship",
    color: "#ffd78f",
    colorDeep: "#12604c",
    size: 0.58,
    what: "Finds bank documents in a phone photo, crops them, tells a cheque from a passbook and reads the fields.",
    part: "Trained and deployed a YOLO detector and an image classifier, and wired them into the crop, classify and extract pipeline.",
    result: "From photo to fields",
    resultNote: "Two models in one pipeline, from raw photo to structured fields.",
    stack: ["YOLO", "PyTorch", "Computer vision", "OCR"],
  },
  {
    slug: "mcp-agent",
    line: "Agentic tool-calling loop over MCP servers, with multi-step planning and streamed output from any OpenAI-compatible LLM.",
    name: "MCP agent toolkit",
    short: "Models that use real tools",
    orbit: "inner",
    kind: "Internship",
    color: "#ffc76c",
    colorDeep: "#4f2580",
    size: 0.52,
    ring: true,
    what: "Lets a model plan a task, call real tools through MCP servers and stream the results back, with any OpenAI-compatible model.",
    part: "Built and integrated the MCP servers and tools into the agent loop.",
    result: "Plans, acts, reports back",
    resultNote: "Works with any OpenAI-compatible model.",
    stack: ["MCP", "FastMCP", "Python", "LLMs"],
  },
  {
    slug: "bunko",
    line: "Hybrid RAG with citation grounding and a guardrail that limits retrieval to the pages you've read.",
    name: "Bunko",
    short: "A 3D world for reading",
    orbit: "outer",
    kind: "Personal build",
    color: "#ffb552",
    colorDeep: "#4f2380",
    size: 0.8,
    ring: true,
    what: "A 3D library you walk through, with an AI that answers only from the pages you've already read.",
    part: "Hybrid retrieval with citations, and a guard that blocks anything past your bookmark.",
    result: "0 of 18 spoilers",
    resultNote: "An unguarded model gave 3 spoilers on the same 18 questions.",
    stack: ["Hybrid RAG", "Citations", "3D web"],
    live: "https://bunko-nine.vercel.app",
    code: "https://github.com/Gungunpachauri/bunko",
  },
  {
    slug: "receipt-oracle",
    line: "Vision-language model fine-tuned with QLoRA on 11k+ auto-labelled images, lifting entity precision from 45% to 90%.",
    name: "Receipt Oracle",
    short: "A fine-tuned vision model",
    orbit: "outer",
    kind: "Personal build",
    color: "#ffa145",
    colorDeep: "#7a4e10",
    size: 0.68,
    what: "Turns messy document photos, handwriting included, into clean, validated JSON.",
    part: "Auto-labelled 11k+ images with no hand labels, fine-tuned Qwen3-VL-8B with QLoRA on one GPU, and served it with vLLM and FastAPI.",
    result: "45% to 90% precision",
    resultNote: "Entity precision on unseen documents. Hardest layout: 9/25 → 17/25 fully correct. About 7 seconds per document.",
    stack: ["Qwen3-VL-8B", "QLoRA", "vLLM", "FastAPI", "React"],
  },
  {
    slug: "leadscout",
    line: "Web-crawling pipeline with contact verification and explainable, evidence-backed lead scoring.",
    name: "LeadScout",
    short: "Explainable lead scoring",
    orbit: "outer",
    kind: "Personal build",
    color: "#fb8c3f",
    colorDeep: "#145a3e",
    size: 0.6,
    what: "Finds the businesses worth buying: crawls each site, verifies contacts and ranks every lead by acquisition fit.",
    part: "Every point in a score is backed by evidence from the company's own site.",
    result: "Every score explained",
    resultNote: "Reachability, fit, buy-box and data confidence, each with sources.",
    stack: ["Web crawling", "Gemini", "Scoring"],
    live: "https://leadscout-liart.vercel.app",
    code: "https://github.com/Gungunpachauri/leadscout",
  },
  {
    slug: "prepwise",
    line: "Real-time voice agent that generates technical interview questions and returns structured LLM feedback.",
    name: "PrepWise",
    short: "An AI interviewer",
    orbit: "outer",
    kind: "Personal build",
    color: "#f2783c",
    colorDeep: "#342a8f",
    size: 0.6,
    ring: true,
    what: "Mock technical interviews with a real-time AI voice interviewer, and structured feedback when the call ends.",
    part: "Voice call, generated questions and feedback, built on Next.js.",
    result: "Practice on demand",
    resultNote: "A real-time voice interview, any time.",
    stack: ["Next.js", "Tailwind", "shadcn/ui", "OpenAI"],
    live: "https://prepwise-nine-ecru.vercel.app",
    code: "https://github.com/Gungunpachauri/Prepwise",
  },
  {
    slug: "resumind",
    line: "ATS-style résumé scoring with job-description matching and line-level AI feedback.",
    name: "Resumind",
    short: "Résumé analyser",
    orbit: "outer",
    kind: "Personal build",
    color: "#e8683c",
    colorDeep: "#7a2a20",
    size: 0.55,
    what: "Scores a résumé the way an applicant tracking system would, and explains every weak line against the job.",
    part: "In-browser auth, ATS scoring and job-matched feedback.",
    result: "Every weak line explained",
    resultNote: "Matched against the actual job description.",
    stack: ["React", "TypeScript", "Tailwind"],
    live: "https://resumind-zeta.vercel.app",
    code: "https://github.com/Gungunpachauri/ai-resume-analyzer",
  },
];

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

/** `top` is what the home page shows; the résumé lists everything. */
export const skills = [
  {
    id: "ai",
    top: ["LLMs", "RAG", "Fine-tuning / QLoRA", "Computer vision", "LangGraph", "PyTorch", "vLLM"],
    label: "AI & machine learning",
    color: "#ffcf8a",
    items: ["LLMs", "RAG", "Prompt engineering", "LangChain", "LangGraph", "Hugging Face", "OpenAI", "Fine-tuning / QLoRA", "Embeddings", "Vector DBs", "NLP", "Computer vision", "OCR", "YOLO", "Object detection", "Segmentation", "Image classification", "Qwen", "vLLM", "PyTorch", "TensorFlow", "scikit-learn", "NumPy", "Polars", "PySpark", "MLflow", "Matplotlib"],
  },
  {
    id: "backend",
    top: ["Python", "FastAPI", "FastMCP", "Node.js", "Kafka", "MongoDB", "MySQL"],
    label: "Backend & data",
    color: "#8fd0ff",
    items: ["Python", "FastAPI", "Flask", "Node.js", "Express", "FastMCP", "REST APIs", "JWT & RBAC", "Kafka", "Redis caching", "IMAP & SMTP", "C++", "MongoDB", "MySQL"],
  },
  {
    id: "frontend",
    top: ["React", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"],
    label: "Frontend",
    color: "#ffa3cf",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "shadcn/ui", "HTML & CSS"],
  },
  {
    id: "ops",
    top: ["AWS", "Docker", "Vercel", "Git & GitHub", "Playwright"],
    label: "Cloud, tooling & testing",
    color: "#9df0d0",
    items: ["AWS", "Docker", "Vercel", "Git & GitHub", "Postman", "Playwright", "Selenium", "DSA", "Agile & Scrum"],
  },
];

/** Where each skill was used, by project name. Its ball is bigger the more there are. */
export const usedIn: Record<string, string[]> = {
  LLMs: ["Analytics assistant", "MCP agent toolkit", "PrepWise", "LeadScout", "Multi-agent system"],
  RAG: ["Bunko"],
  "Fine-tuning / QLoRA": ["Receipt Oracle"],
  "Computer vision": ["KYC vision", "PO extraction", "Receipt Oracle"],
  LangGraph: ["Bunko"],
  PyTorch: ["KYC vision", "Receipt Oracle"],
  vLLM: ["PO extraction", "Receipt Oracle"],
  Python: ["Analytics assistant", "MCP agent toolkit", "Receipt Oracle", "Bunko", "Churn prediction", "Multi-agent system"],
  FastAPI: ["PO extraction", "Receipt Oracle", "Bunko"],
  FastMCP: ["MCP agent toolkit"],
  "Node.js": ["Churn prediction"],
  MongoDB: ["PO extraction"],
  React: ["Receipt Oracle", "Resumind", "Elevatr"],
  "Next.js": ["Bunko", "PrepWise", "Elevatr", "Churn prediction"],
  TypeScript: ["Receipt Oracle", "Bunko", "Resumind", "Elevatr"],
  "Tailwind CSS": ["PrepWise", "Resumind", "Elevatr"],
  "shadcn/ui": ["PrepWise", "Resumind"],
  Docker: ["Receipt Oracle", "Bunko", "Churn prediction"],
  Vercel: ["Bunko", "LeadScout", "PrepWise", "Resumind", "Elevatr"],
  "Git & GitHub": ["Bunko", "LeadScout", "PrepWise", "Resumind", "Elevatr", "AfterThought"],
  Playwright: ["Internship automation"],
};

export const quests: { name: string; kind: string; short: string; text: string; stack: string[]; live?: string; code: string }[] = [
  {
    name: "Elevatr",
    short: "Pitch your startup and get noticed",
    kind: "Web platform",
    text: "A Next.js 15 platform where founders submit startup ideas for pitch competitions, browse other pitches and get noticed.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind"],
    live: "https://elevatr-six.vercel.app",
    code: "https://github.com/Gungunpachauri/Elevatr",
  },
  {
    name: "AfterThought",
    short: "Sticky notes for ChatGPT answers",
    kind: "Browser extension",
    text: "A Manifest V3 Chrome extension for attaching categorised notes to parts of ChatGPT responses, with flashcards, search and Markdown or Anki export.",
    stack: ["JavaScript", "Chrome APIs"],
    code: "https://github.com/Gungunpachauri/afterthought",
  },
  {
    name: "Churn prediction",
    short: "Spots customers about to leave",
    kind: "MLOps pipeline",
    text: "An end-to-end MLOps pipeline that predicts telecom churn and turns risk scores into who to save, what to do and what it's worth.",
    stack: ["Python", "Docker", "Next.js", "Node.js"],
    code: "https://github.com/Gungunpachauri/customer-churn-mlops-pipeline",
  },
  {
    name: "Multi-agent system",
    short: "AI agents working as a team",
    kind: "Agents",
    text: "A multi-agent AI system built on Google's Agent Development Kit.",
    stack: ["Python", "Google ADK", "LLMs"],
    code: "https://github.com/Gungunpachauri/Multi-Agent-AI-System-Using-Google-ADK",
  },
];
