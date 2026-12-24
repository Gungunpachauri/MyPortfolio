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
