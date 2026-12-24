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
