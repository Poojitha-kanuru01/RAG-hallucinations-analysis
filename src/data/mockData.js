export const MOCK_STATS = {
  totalDocuments: 142,
  totalDocumentsChange: "+12% this month",
  questionsAsked: 1849,
  questionsAskedChange: "+24% vs last week",
  avgFaithfulness: 94.2,
  avgFaithfulnessChange: "+2.1% improvement",
  hallucinationRate: 4.8,
  hallucinationRateChange: "-1.3% reduction",
  retrievalAccuracy: 96.5,
  retrievalAccuracyChange: "+0.8% gain",
  totalChunks: 18420,
  avgLatencyMs: 342,
};

export const MOCK_DOCUMENTS = [
  {
    id: "doc-101",
    name: "Q3_2025_Financial_Performance_Report.pdf",
    type: "PDF",
    size: "4.2 MB",
    uploadDate: "2026-08-10 14:22",
    status: "Indexed",
    chunks: 148,
    tokens: 42150,
    vectorIndex: "pinecone-prod-idx-01",
    category: "Financial",
    author: "Finance Operations",
    summary: "Comprehensive breakdown of Q3 revenue, operating expenses, cloud infra expenditure, and projected EBITDA growth.",
    contentSnippet: "Executive Summary: Total quarterly revenue grew by 18.4% YoY reaching $42.8M. Operating margin expanded to 24.2% driven by automated infrastructure optimizations..."
  },
  {
    id: "doc-102",
    name: "HNSW_Vector_Index_Optimization_Whitepaper.pdf",
    type: "PDF",
    size: "8.7 MB",
    uploadDate: "2026-08-09 11:05",
    status: "Indexed",
    chunks: 312,
    tokens: 98400,
    vectorIndex: "pinecone-prod-idx-01",
    category: "Technical Research",
    author: "AI Infrastructure Team",
    summary: "Deep dive into Hierarchical Navigable Small World graphs for high-dimensional vector similarity search with M=16, efConstruction=200.",
    contentSnippet: "We evaluate graph connectivity trade-offs in HNSW vector indices when scaling to 100M 1536-dimensional embeddings. Experimental results demonstrate a 4.2x speedup..."
  },
  {
    id: "doc-103",
    name: "Enterprise_Security_Compliance_Policy_2026.docx",
    type: "DOCX",
    size: "1.8 MB",
    uploadDate: "2026-08-08 16:40",
    status: "Indexed",
    chunks: 64,
    tokens: 18900,
    vectorIndex: "pinecone-prod-idx-01",
    category: "Compliance",
    author: "InfoSec Board",
    summary: "Mandatory SOC2 Type II, ISO 27001, and HIPAA compliance mandates for RAG text data processing and vector database encryption at rest.",
    contentSnippet: "All vector embeddings and associated text payloads must be encrypted using AES-256 GCM prior to disk persistence. Decryption keys are managed via KMS..."
  },
  {
    id: "doc-104",
    name: "LLM_Hallucination_Mitigation_Reranking_Guide.pdf",
    type: "PDF",
    size: "3.4 MB",
    uploadDate: "2026-08-07 09:15",
    status: "Indexed",
    chunks: 112,
    tokens: 34100,
    vectorIndex: "pinecone-prod-idx-01",
    category: "AI Research",
    author: "Data Science Guild",
    summary: "Methodologies for reducing LLM hallucination using bi-encoder cross-encoder hybrid reranking and NLI claim verification pipelines.",
    contentSnippet: "Hallucinations in Retrieval-Augmented Generation stem primarily from two factors: context noise inclusion and generative over-extrapolation during decoding..."
  },
  {
    id: "doc-105",
    name: "Product_Roadmap_Q4_2026_Architecture.md",
    type: "MD",
    size: "640 KB",
    uploadDate: "2026-08-06 18:30",
    status: "Indexed",
    chunks: 38,
    tokens: 11200,
    vectorIndex: "pinecone-prod-idx-01",
    category: "Product Spec",
    author: "Product Strategy",
    summary: "Strategic roadmap for multi-modal vector search, real-time hallucination guardrails, and hybrid dense-sparse retrieval.",
    contentSnippet: "Milestone 1: Implement BM25 + BGE-M3 hybrid sparse-dense retriever with reciprocal rank fusion (RRF). Milestone 2: Deploy real-time self-consistency checkers..."
  },
  {
    id: "doc-106",
    name: "Customer_Support_SLA_Terms_v4.txt",
    type: "TXT",
    size: "240 KB",
    uploadDate: "2026-08-05 13:12",
    status: "Indexed",
    chunks: 18,
    tokens: 4900,
    vectorIndex: "pinecone-prod-idx-01",
    category: "Legal",
    author: "Legal Dept",
    summary: "Standard Service Level Agreements covering 99.99% uptime, P0 issue response under 15 minutes, and maintenance schedules.",
    contentSnippet: "1. Service Availability: Provider guarantees 99.99% monthly operational uptime for API endpoints, excluding scheduled maintenance windows announced 7 days prior..."
  },
  {
    id: "doc-107",
    name: "Biomedical_Clinical_Trial_Analysis_Draft.pdf",
    type: "PDF",
    size: "12.4 MB",
    uploadDate: "2026-08-11 10:02",
    status: "Processing",
    chunks: 0,
    tokens: 0,
    vectorIndex: "pinecone-prod-idx-01",
    category: "Healthcare",
    author: "BioLab Analytics",
    summary: "Phase III double-blind study on efficacy of synthetic peptide inhibitors in oncology applications.",
    contentSnippet: "Currently extracting text layout and chunking document into 512-token segments..."
  },
  {
    id: "doc-108",
    name: "Legacy_Mainframe_Migration_Log_2023.txt",
    type: "TXT",
    size: "5.1 MB",
    uploadDate: "2026-08-04 15:50",
    status: "Error",
    chunks: 0,
    tokens: 0,
    vectorIndex: "pinecone-prod-idx-01",
    category: "DevOps",
    author: "System Engineering",
    summary: "System logs from DB2 migration to PostgreSQL cloud instance.",
    contentSnippet: "Error: Encoding mismatch detected (ISO-8859-1 format not supported by default utf-8 vector parser)."
  }
];

export const MOCK_RECENT_QUESTIONS = [
  {
    id: "q-301",
    question: "What was the Q3 2025 revenue growth percentage and total operating margin?",
    timestamp: "10 mins ago",
    document: "Q3_2025_Financial_Performance_Report.pdf",
    faithfulnessScore: 98.2,
    hallucinationRisk: "Low",
    verdict: "Supported",
    similarityScore: 0.942,
    chunksRetrieved: 4,
    answer: "According to the Q3 2025 Financial Performance Report, quarterly revenue grew by 18.4% YoY reaching $42.8M, while operating margin expanded to 24.2% [1].",
    citations: [
      { id: "1", chunkId: "chunk-101-04", documentName: "Q3_2025_Financial_Performance_Report.pdf", text: "Total quarterly revenue grew by 18.4% YoY reaching $42.8M. Operating margin expanded to 24.2% driven by automated infrastructure optimizations.", similarity: 0.942 }
    ]
  },
  {
    id: "q-302",
    question: "How does the HNSW graph handle vector dimensionality scaling to 100 million items?",
    timestamp: "42 mins ago",
    document: "HNSW_Vector_Index_Optimization_Whitepaper.pdf",
    faithfulnessScore: 92.5,
    hallucinationRisk: "Low",
    verdict: "Supported",
    similarityScore: 0.895,
    chunksRetrieved: 6,
    answer: "The whitepaper outlines scaling to 100M 1536-dimensional embeddings using parameter configuration M=16 and efConstruction=200, achieving a 4.2x query speedup with minimal recall degradation [1][2].",
    citations: [
      { id: "1", chunkId: "chunk-102-12", documentName: "HNSW_Vector_Index_Optimization_Whitepaper.pdf", text: "We evaluate graph connectivity trade-offs in HNSW vector indices when scaling to 100M 1536-dimensional embeddings.", similarity: 0.895 },
      { id: "2", chunkId: "chunk-102-13", documentName: "HNSW_Vector_Index_Optimization_Whitepaper.pdf", text: "Optimal parameters were found at M=16 and efConstruction=200, maintaining 96.8% recall at 100M vector scale.", similarity: 0.867 }
    ]
  },
  {
    id: "q-303",
    question: "Does our SOC2 compliance policy permit storing unencrypted embeddings in public S3 buckets?",
    timestamp: "2 hours ago",
    document: "Enterprise_Security_Compliance_Policy_2026.docx",
    faithfulnessScore: 99.0,
    hallucinationRisk: "Low",
    verdict: "Supported",
    similarityScore: 0.961,
    chunksRetrieved: 3,
    answer: "No. The policy strictly mandates that all vector embeddings and associated text payloads must be encrypted using AES-256 GCM prior to disk persistence, prohibiting unencrypted public bucket storage [1].",
    citations: [
      { id: "1", chunkId: "chunk-103-02", documentName: "Enterprise_Security_Compliance_Policy_2026.docx", text: "All vector embeddings and associated text payloads must be encrypted using AES-256 GCM prior to disk persistence. Decryption keys are managed via KMS.", similarity: 0.961 }
    ]
  },
  {
    id: "q-304",
    question: "What is the guaranteed uptime and support refund percentage for SLA violations in P0 incidents?",
    timestamp: "4 hours ago",
    document: "Customer_Support_SLA_Terms_v4.txt",
    faithfulnessScore: 74.2,
    hallucinationRisk: "High",
    verdict: "Unsupported Claim Detected",
    similarityScore: 0.720,
    chunksRetrieved: 5,
    answer: "The SLA guarantees 99.99% operational uptime [1]. However, the response claims a 50% cash refund for P0 outages exceeding 1 hour, which is NOT stated anywhere in the source document [UNSUPPORTED].",
    citations: [
      { id: "1", chunkId: "chunk-106-01", documentName: "Customer_Support_SLA_Terms_v4.txt", text: "Service Availability: Provider guarantees 99.99% monthly operational uptime for API endpoints.", similarity: 0.910 }
    ]
  }
];

export const MOCK_HALLUCINATION_DEEP_DIVE = {
  queryId: "q-304",
  query: "What is the guaranteed uptime and support refund percentage for SLA violations in P0 incidents?",
  targetDocument: "Customer_Support_SLA_Terms_v4.txt",
  generatedAnswer: "Provider guarantees 99.99% monthly operational uptime for API endpoints excluding scheduled maintenance. In the event of a P0 incident lasting over 1 hour, customers receive an automatic 50% cash refund on their monthly billing.",
  metrics: {
    faithfulnessScore: 74.2,
    hallucinationScore: 25.8,
    contextRecall: 68.0,
    contextPrecision: 82.5,
    verdict: "CONTRADICTED / UNGROUNDED CLAIMS DETECTED",
    riskLevel: "HIGH"
  },
  claims: [
    {
      id: "claim-1",
      claimText: "Provider guarantees 99.99% monthly operational uptime for API endpoints.",
      status: "Supported",
      confidence: 0.98,
      matchedChunkId: "chunk-106-01",
      sourceQuote: "Service Availability: Provider guarantees 99.99% monthly operational uptime for API endpoints, excluding scheduled maintenance windows announced 7 days prior.",
      explanation: "Direct semantic and factual match found in source chunk 106-01."
    },
    {
      id: "claim-2",
      claimText: "Scheduled maintenance windows are excluded from the uptime calculation.",
      status: "Supported",
      confidence: 0.95,
      matchedChunkId: "chunk-106-01",
      sourceQuote: "...excluding scheduled maintenance windows announced 7 days prior.",
      explanation: "Accurately derived from exclusion clause in chunk 106-01."
    },
    {
      id: "claim-3",
      claimText: "P0 incidents lasting over 1 hour automatically yield a 50% cash refund.",
      status: "Unsupported",
      confidence: 0.12,
      matchedChunkId: "None",
      sourceQuote: "No matching context found.",
      explanation: "HALLUCINATION: The document specifies service credits for downtime but never mentions '50% cash refund' or '1 hour threshold'."
    },
    {
      id: "claim-4",
      claimText: "Refunds are processed automatically to customer monthly billing.",
      status: "Contradicted",
      confidence: 0.08,
      matchedChunkId: "chunk-106-03",
      sourceQuote: "All service credit requests must be submitted manually via written ticket within 30 days of the incident.",
      explanation: "CONTRADICTION: Source explicitly requires manual ticket submission within 30 days, contradicting automatic credit claims."
    }
  ],
  retrievedContext: [
    {
      chunkId: "chunk-106-01",
      text: "1. Service Availability: Provider guarantees 99.99% monthly operational uptime for API endpoints, excluding scheduled maintenance windows announced 7 days prior.",
      similarity: 0.910
    },
    {
      chunkId: "chunk-106-03",
      text: "3. Service Credit Claims: All service credit requests must be submitted manually via written ticket to support@provider.com within 30 days of the reported incident.",
      similarity: 0.842
    },
    {
      chunkId: "chunk-106-04",
      text: "4. Maximum Credit Cap: Total aggregate service credits issued in any single calendar month shall not exceed 20% of the customer's net monthly subscription fee.",
      similarity: 0.785
    }
  ]
};

export const MOCK_RETRIEVAL_ANALYTICS = {
  selectedQuery: "What is the recommended HNSW efConstruction parameter for high recall search?",
  topKChunks: [
    {
      rank: 1,
      chunkId: "chunk-102-13",
      docName: "HNSW_Vector_Index_Optimization_Whitepaper.pdf",
      denseSimilarity: 0.895,
      sparseScore: 0.742,
      hybridRRF: 0.941,
      rerankScore: 0.968,
      isRelevant: true,
      latencyMs: 12,
      content: "Optimal parameters were found at M=16 and efConstruction=200, maintaining 96.8% recall at 100M vector scale with an average query latency under 15ms."
    },
    {
      rank: 2,
      chunkId: "chunk-102-14",
      docName: "HNSW_Vector_Index_Optimization_Whitepaper.pdf",
      denseSimilarity: 0.841,
      sparseScore: 0.680,
      hybridRRF: 0.875,
      rerankScore: 0.912,
      isRelevant: true,
      latencyMs: 14,
      content: "Increasing efConstruction beyond 200 yields diminishing recall gains (+0.3%) while doubling index build time and memory overhead."
    },
    {
      rank: 3,
      chunkId: "chunk-102-02",
      docName: "HNSW_Vector_Index_Optimization_Whitepaper.pdf",
      denseSimilarity: 0.762,
      sparseScore: 0.520,
      hybridRRF: 0.720,
      rerankScore: 0.785,
      isRelevant: true,
      latencyMs: 11,
      content: "HNSW builds a multi-layer graph structure where layer 0 contains all data vectors and higher layers contain exponentially fewer skip elements."
    },
    {
      rank: 4,
      chunkId: "chunk-105-02",
      docName: "Product_Roadmap_Q4_2026_Architecture.md",
      denseSimilarity: 0.650,
      sparseScore: 0.410,
      hybridRRF: 0.590,
      rerankScore: 0.420,
      isRelevant: false,
      latencyMs: 18,
      content: "Milestone 2: Implement BM25 + BGE-M3 hybrid sparse-dense retriever with reciprocal rank fusion for legal document querying."
    },
    {
      rank: 5,
      chunkId: "chunk-101-08",
      docName: "Q3_2025_Financial_Performance_Report.pdf",
      denseSimilarity: 0.420,
      sparseScore: 0.150,
      hybridRRF: 0.310,
      rerankScore: 0.110,
      isRelevant: false,
      latencyMs: 15,
      content: "Capital expenditures for GPU cluster acquisition totaled $14.2M in Q3, allocated across 256 H100 nodes."
    }
  ],
  latencyBreakdown: {
    hnswSearchMs: 12,
    sparseKeywordMs: 8,
    hybridRrfMs: 4,
    cohereRerankMs: 24,
    totalRetrievalMs: 48
  },
  rerankerImpact: {
    precisionAt1Before: 72.5,
    precisionAt1After: 94.8,
    ndcgAt5Before: 0.78,
    ndcgAt5After: 0.93
  }
};

export const MOCK_EVALUATIONS = [
  {
    id: "eval-001",
    testSuite: "Financial QA Benchmark v2",
    question: "What was Q3 revenue growth YoY?",
    expectedAnswer: "Revenue grew by 18.4% YoY to $42.8M.",
    generatedAnswer: "Q3 revenue increased 18.4% YoY reaching $42.8M.",
    faithfulness: 100.0,
    relevance: 98.5,
    hallucinationScore: 0.0,
    citationAccuracy: 100.0,
    status: "Passed"
  },
  {
    id: "eval-002",
    testSuite: "Financial QA Benchmark v2",
    question: "What is the projected operating margin for Q4?",
    expectedAnswer: "Operating margin projected at 25.5% for Q4.",
    generatedAnswer: "Operating margin was 24.2% in Q3, with Q4 expected to hit 25.5%.",
    faithfulness: 96.0,
    relevance: 95.0,
    hallucinationScore: 4.0,
    citationAccuracy: 95.0,
    status: "Passed"
  },
  {
    id: "eval-003",
    testSuite: "Security Compliance Suite",
    question: "Are unencrypted vector embeddings allowed on disk?",
    expectedAnswer: "No, all embeddings must be encrypted using AES-256 GCM.",
    generatedAnswer: "Unencrypted embeddings are permitted in private VPCs.",
    faithfulness: 42.0,
    relevance: 60.0,
    hallucinationScore: 58.0,
    citationAccuracy: 35.0,
    status: "Failed"
  },
  {
    id: "eval-004",
    testSuite: "HNSW Tech Spec Suite",
    question: "What is the recommended M parameter value for HNSW graph building?",
    expectedAnswer: "M=16 for standard 1536-dimensional embeddings.",
    generatedAnswer: "The paper recommends M=16 as optimal balance between memory and recall.",
    faithfulness: 99.0,
    relevance: 99.0,
    hallucinationScore: 1.0,
    citationAccuracy: 98.0,
    status: "Passed"
  },
  {
    id: "eval-005",
    testSuite: "Legal & SLA SLA Suite",
    question: "What is the written notice requirement for maintenance?",
    expectedAnswer: "7 days prior written notification is required.",
    generatedAnswer: "Maintenance requires 24 hours prior email notification.",
    faithfulness: 68.0,
    relevance: 75.0,
    hallucinationScore: 32.0,
    citationAccuracy: 60.0,
    status: "Flagged"
  }
];

export const MOCK_CHART_TIMELINE = [
  { date: "Aug 01", faithfulness: 89.2, hallucination: 10.8, latency: 480, questions: 120 },
  { date: "Aug 02", faithfulness: 90.5, hallucination: 9.5, latency: 450, questions: 145 },
  { date: "Aug 03", faithfulness: 91.8, hallucination: 8.2, latency: 410, questions: 160 },
  { date: "Aug 04", faithfulness: 92.4, hallucination: 7.6, latency: 390, questions: 190 },
  { date: "Aug 05", faithfulness: 93.1, hallucination: 6.9, latency: 370, questions: 210 },
  { date: "Aug 06", faithfulness: 93.8, hallucination: 6.2, latency: 355, questions: 230 },
  { date: "Aug 07", faithfulness: 94.2, hallucination: 5.8, latency: 342, questions: 250 },
  { date: "Aug 08", faithfulness: 94.5, hallucination: 5.5, latency: 338, questions: 265 },
  { date: "Aug 09", faithfulness: 94.8, hallucination: 5.2, latency: 330, questions: 280 },
  { date: "Aug 10", faithfulness: 95.2, hallucination: 4.8, latency: 325, questions: 299 },
];

export const MOCK_RETRIEVAL_DISTRIBUTION = [
  { scoreRange: "0.95 - 1.00", count: 480, label: "Very High Relevance" },
  { scoreRange: "0.85 - 0.94", count: 850, label: "High Relevance" },
  { scoreRange: "0.75 - 0.84", count: 320, label: "Moderate Grounding" },
  { scoreRange: "0.65 - 0.74", count: 120, label: "Weak Signal" },
  { scoreRange: "< 0.65", count: 45, label: "Filtered Noise" },
];
