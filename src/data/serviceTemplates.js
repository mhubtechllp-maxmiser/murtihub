// ============================================================================
// DRAFT TEMPLATES — ADMIN USE ONLY
// ============================================================================
// These are starting drafts aligned to Government / PSU AI-ML tenders
// (e.g. GeM category "AI, ML & Deep Learning as a Service"). They are NEVER
// rendered on the public site directly. An admin loads them into the editor,
// removes anything the firm cannot actually deliver, and only then saves.
// ============================================================================

export const suggestedServices = [
  {
    title: 'AI / ML Solution Development',
    tags: ['Machine Learning', 'Deep Learning', 'MLOps'],
    description:
      'Design, development and deployment of custom machine learning and deep learning models for prediction, classification, recommendation and anomaly detection.',
    longDescription:
      'We take a problem from data assessment to production: data preparation, model selection and training, evaluation against agreed metrics, deployment, and ongoing monitoring and retraining.',
    capabilities: [
      'Data assessment, cleaning and labelling',
      'Model training, fine-tuning and evaluation',
      'Model deployment as secure APIs',
      'Monitoring, drift detection and retraining',
    ],
    technologies: ['Python', 'PyTorch', 'scikit-learn', 'FastAPI'],
  },
  {
    title: 'Generative AI, Chatbots & Indic Language AI',
    tags: ['LLM', 'RAG', 'Hindi / English'],
    description:
      'Conversational assistants and document question-answering systems built on large language models, with support for Hindi and English.',
    longDescription:
      'Retrieval-augmented generation (RAG) over an organisation’s own documents, citizen and employee help-desk bots, and summarisation, translation and drafting tools, deployable on-premise where data must not leave the premises.',
    capabilities: [
      'Hindi and English input and output',
      'Retrieval over internal documents and policies',
      'On-premise / open-weight model deployment option',
      'Guardrails, audit logging and human review',
    ],
    technologies: ['LLMs', 'Vector databases', 'LangChain', 'Python'],
  },
  {
    title: 'Document AI & Intelligent OCR',
    tags: ['OCR', 'Data Extraction', 'Workflow'],
    description:
      'Automated extraction of data from scanned forms, applications, invoices and records, including Hindi and English documents.',
    longDescription:
      'Digitisation pipelines that classify documents, extract structured fields, validate them against business rules and push them into existing systems, with a human verification step for low-confidence results.',
    capabilities: [
      'Bilingual OCR for printed documents',
      'Field extraction and validation rules',
      'Human-in-the-loop verification queue',
      'Integration with existing databases and ERPs',
    ],
    technologies: ['OCR engines', 'Computer Vision', 'Python'],
  },
  {
    title: 'Data Analytics & Dashboards',
    tags: ['Analytics', 'BI', 'Reporting'],
    description:
      'Data pipelines, MIS reports and decision-support dashboards that turn operational data into monitored indicators.',
    longDescription:
      'We consolidate data from multiple sources, build reliable pipelines, and deliver dashboards and scheduled reports for management review, with role-based access.',
    capabilities: [
      'Data integration from multiple sources',
      'KPI dashboards and MIS reports',
      'Role-based access to reports',
      'Predictive analytics on historical data',
    ],
    technologies: ['SQL', 'Python', 'BI tools'],
  },
  {
    title: 'AI Integration with Existing Systems',
    tags: ['Integration', 'APIs', 'Modernisation'],
    description:
      'Integration of AI capabilities and third-party AI modules into existing web portals, ERPs and line-of-business applications.',
    longDescription:
      'We wrap models and pre-built AI services behind secure, documented APIs and connect them to the applications staff already use, so adoption does not require replacing existing systems.',
    capabilities: [
      'REST API design and documentation',
      'Integration with portals, ERPs and databases',
      'Single sign-on and role-based access',
      'Logging and audit trails',
    ],
    technologies: ['Node.js', 'Python', 'REST', 'Docker'],
  },
  {
    title: 'Web & Application Development',
    tags: ['Web Portals', 'Mobile', 'CMS'],
    description:
      'Secure, accessible web portals, admin panels and applications that host AI features and serve end users.',
    longDescription:
      'Responsive portals and applications with content management, role-based administration and bilingual interfaces, built to accessibility and security guidelines.',
    capabilities: [
      'Bilingual (Hindi / English) interfaces',
      'Accessibility-focused design',
      'Admin panels and content management',
      'Secure authentication and authorisation',
    ],
    technologies: ['React', 'Node.js', 'MongoDB', 'PostgreSQL'],
  },
  {
    title: 'Support, Maintenance & On-site Resources',
    tags: ['AMC', 'On-site', 'SLA'],
    description:
      'Post-deployment support, annual maintenance and deployment of skilled resources at the client location.',
    longDescription:
      'Defined support windows and response times, preventive maintenance, model retraining, and on-site engineers for projects that require resources at the client office.',
    capabilities: [
      'Annual Maintenance Contracts (AMC)',
      'On-site resource deployment',
      'Agreed response and resolution times',
      'Knowledge transfer and user training',
    ],
    technologies: [],
  },
];

export const suggestedDeliveryCapabilities = {
  title: 'How We Deliver for Government & Enterprise',
  intro:
    'Engagement, deployment and security options we offer to public sector and enterprise clients.',
  groups: [
    {
      title: 'Language Support',
      items: [
        'Hindi and English input and output',
        'Bilingual user interfaces and reports',
        'Additional Indian languages on request',
      ],
    },
    {
      title: 'Deployment Options',
      items: [
        'On-premise in the client data centre',
        'Government community cloud / MeitY-empanelled cloud providers',
        'Hybrid deployment with data residency in India',
      ],
    },
    {
      title: 'Engagement Models',
      items: [
        'Fixed-scope, milestone-based project delivery',
        'On-site resource deployment at client location',
        'Annual maintenance and support contracts',
      ],
    },
    {
      title: 'Security & Quality Practices',
      items: [
        'Secure development with mandatory code review',
        'Role-based access control and audit logging',
        'Support for third-party security audit before go-live',
        'Documentation, source code and knowledge transfer at handover',
      ],
    },
  ],
};
