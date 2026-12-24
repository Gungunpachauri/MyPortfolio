export type Mission = {
  slug: string;
  /** The one technical sentence on the home page card. */
  line: string;
  name: string;
  short: string;
  kind: "Internship" | "Personal build";
  color: string;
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
    kind: "Internship",
    color: "#fff3dc",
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
    kind: "Internship",
    color: "#ffe6b8",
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
    kind: "Internship",
    color: "#ffd78f",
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
    kind: "Internship",
    color: "#ffc76c",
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
    kind: "Personal build",
    color: "#ffb552",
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
    kind: "Personal build",
    color: "#ffa145",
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
    kind: "Personal build",
    color: "#fb8c3f",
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
    kind: "Personal build",
    color: "#f2783c",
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
    kind: "Personal build",
    color: "#e8683c",
    what: "Scores a résumé the way an applicant tracking system would, and explains every weak line against the job.",
    part: "In-browser auth, ATS scoring and job-matched feedback.",
    result: "Every weak line explained",
    resultNote: "Matched against the actual job description.",
    stack: ["React", "TypeScript", "Tailwind"],
    live: "https://resumind-zeta.vercel.app",
    code: "https://github.com/Gungunpachauri/ai-resume-analyzer",
  },
];
