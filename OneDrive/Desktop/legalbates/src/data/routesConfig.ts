import type { RouteConfig, FAQ, InternalLink } from '../types';

export const SITE_CONFIG = {
  siteUrl: import.meta.env.VITE_SITE_URL || 'https://legal-bates-tool.vercel.app',
  siteName: 'Legal PDF Tool',
  defaultTitle: 'Free Legal PDF Bates Stamping & Redaction (No Upload)',
  defaultDescription: 'Browser-based Bates numbering, permanent PDF redaction, and metadata sanitization. 100% client-side — files never leave your browser.',
  twitterHandle: '@legalpdftool',
};

function createSoftwareApplication(route: RouteConfig) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: route.title.split(' | ')[0],
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any (Web Browser)',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
    description: route.description,
    url: `${SITE_CONFIG.siteUrl}${route.path}`,
  };
}

function createFAQPage(route: RouteConfig) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: route.faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

const commonFAQs: FAQ[] = [
  {
    question: 'Is my PDF data uploaded to any server?',
    answer: 'No. All PDF processing happens entirely in your browser using WebAssembly. Your files never leave your device — there are zero server uploads, zero external API calls, and zero third-party tracking.',
  },
  {
    question: 'What is the maximum file size?',
    answer: 'Each PDF file can be up to 50 MB. For larger files, consider splitting them before processing.',
  },
  {
    question: 'Does this work offline?',
    answer: 'Yes, once the page is loaded, all functionality works completely offline. No internet connection is required for PDF processing.',
  },
  {
    question: 'Are redactions truly permanent?',
    answer: 'Yes. Redaction uses burn-in flattening: each page is rasterized at 200+ DPI, opaque black boxes are painted directly onto the bitmap, and the PDF is rebuilt from flattened images. Underlying text cannot be highlighted, copied, or extracted.',
  },
];

const batesFAQs: FAQ[] = [
  ...commonFAQs,
  {
    question: 'Can I apply different Bates formats to different files?',
    answer: 'In batch mode, Bates numbers increment sequentially across all files with a single format. For different formats per file, process them individually.',
  },
  {
    question: 'What Bates placement options are available?',
    answer: 'Six positions: Top Left, Top Center, Top Right, Bottom Left, Bottom Center, Bottom Right — with adjustable margins.',
  },
  {
    question: 'Can I add a secondary stamp like "CONFIDENTIAL"?',
    answer: "Yes, enable the secondary stamp option and enter custom text (e.g., CONFIDENTIAL, ATTORNEYS' EYES ONLY, DRAFT).",
  },
];

const redactionFAQs: FAQ[] = [
  ...commonFAQs,
  {
    question: 'What PII patterns are automatically detected?',
    answer: 'Built-in detection for SSN, Email, Phone Numbers, Date of Birth, and Credit Card/Account Numbers. Custom keywords can also be added.',
  },
  {
    question: 'Can I add reason codes to redactions?',
    answer: 'Yes. Enable reason codes to label each redaction with standards like REDACTED, PRIVILEGED, FOIA (b)(4)/(b)(6)/(b)(7)(C), HIPAA PHI, PII, CONFIDENTIAL, ATTORNEY-CLIENT, or WORK PRODUCT.',
  },
  {
    question: 'How does manual redaction work?',
    answer: 'Click and drag on the live PDF preview to draw redaction boxes. Adjust or delete individual boxes before applying. All redactions are burned in permanently.',
  },
];

const metadataFAQs: FAQ[] = [
  ...commonFAQs,
  {
    question: 'What metadata fields are removed?',
    answer: 'Title, Author, Subject, Keywords, Creator, Producer, Creation Date, Modification Date, and all XMP metadata streams.',
  },
  {
    question: 'Why should I strip metadata before court filing?',
    answer: 'PDF metadata can reveal author names, software versions, revision history, and timestamps that may be privileged or strategically sensitive in legal proceedings.',
  },
  {
    question: 'Does this remove hidden layers or annotations?',
    answer: 'This tool strips document info fields and XMP metadata. For hidden layers, annotations, or embedded files, use the redaction tool to burn those areas permanently.',
  },
];

const internalLinks: InternalLink[] = [
  { path: '/bates-numbering', label: 'Bates Numbering', description: 'Add sequential Bates stamps to PDFs' },
  { path: '/pdf-redaction', label: 'PDF Redaction', description: 'Permanently redact sensitive content' },
  { path: '/remove-pdf-metadata', label: 'Metadata Stripper', description: 'Remove hidden document metadata' },
  { path: '/batch-bates-stamp', label: 'Batch Bates Stamp', description: 'Number multiple PDFs in sequence' },
  { path: '/bates-numbering-discovery', label: 'Discovery Bates', description: 'Bates numbering for legal discovery' },
  { path: '/foia-redaction-tool', label: 'FOIA Redaction', description: 'Redact with FOIA exemption codes' },
  { path: '/dsar-redaction-tool', label: 'DSAR Redaction', description: 'Redact PII for GDPR/DSAR requests' },
  { path: '/redact-medical-records', label: 'Medical Records', description: 'HIPAA-compliant PHI redaction' },
  { path: '/court-exhibit-stamping', label: 'Court Exhibits', description: 'Stamp and number court exhibits' },
  { path: '/adobe-acrobat-bates-alternative', label: 'vs. Adobe Acrobat', description: 'Free alternative to Acrobat Bates' },
  { path: '/redactable-alternative', label: 'vs. Redactable', description: 'Free alternative to Redactable' },
];

export const ROUTES: RouteConfig[] = [
  {
    path: '/',
    title: 'Free Legal PDF Bates Stamping & Redaction (No Upload) | Legal PDF Tool',
    description: 'Browser-based Bates numbering, permanent PDF redaction, and metadata sanitization. 100% client-side — files never leave your browser. Free, no signup required.',
    h1: 'Browser-Based Bates Numbering & Permanent PDF Redaction',
    intro: 'Process legal PDFs entirely in your browser. Add Bates numbers, permanently redact sensitive content, and strip metadata — all with zero server uploads.',
    preset: 'full',
    faqs: [
      ...commonFAQs.slice(0, 3),
      {
        question: 'What tools are included?',
        answer: 'Three tools in one: Bates Numbering (with live preview), Permanent Redaction (burn-in flattening with PII detection), and Metadata Sanitizer (strips all document info and XMP).',
      },
    ],
    internalLinks,
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: commonFAQs.slice(0, 3) } as RouteConfig),
    },
  },
  {
    path: '/bates-numbering',
    title: 'Free Online Bates Stamping Tool for PDF — 100% Local | Legal PDF Tool',
    description: 'Add Bates numbers to PDFs locally in your browser. Live preview, custom prefix/suffix, 6-position placement, secondary stamps. Zero uploads, free forever.',
    h1: 'Add Bates Numbers to PDFs Locally in Your Browser',
    intro: 'Stamp PDFs with sequential Bates numbers — EXH-00001, PROD-000001, or your custom format. Real-time preview shows exact placement before processing.',
    preset: 'bates',
    faqs: batesFAQs,
    internalLinks: internalLinks.filter(l => l.path !== '/bates-numbering'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: batesFAQs } as RouteConfig),
    },
  },
  {
    path: '/pdf-redaction',
    title: 'Permanent PDF Redaction Tool — Local, Zero Upload | Legal PDF Tool',
    description: 'Permanently redact PDFs without uploading files. Burn-in flattening, PII auto-detection, reason codes (FOIA, HIPAA, Privilege). 100% client-side, free.',
    h1: 'Permanently Redact PDFs Without Uploading Files',
    intro: 'True permanent redaction via burn-in flattening. Draw boxes manually or auto-detect SSN, emails, phones, DOB, and credit cards. Add FOIA, HIPAA, or privilege reason codes.',
    preset: 'redaction',
    faqs: redactionFAQs,
    internalLinks: internalLinks.filter(l => l.path !== '/pdf-redaction'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: redactionFAQs } as RouteConfig),
    },
  },
  {
    path: '/batch-bates-stamp',
    title: 'Batch Bates Stamp Multiple PDFs Free (In-Browser) | Legal PDF Tool',
    description: 'Batch Bates number multiple PDFs in sequence — merged or individual output. Drag to reorder, continuous numbering across files. 100% local, no server.',
    h1: 'Batch Bates Number Multiple PDFs in Sequence',
    intro: 'Upload multiple PDFs, reorder by drag-and-drop, and apply continuous Bates numbering across all files. Output as a single merged PDF or individual sequentially numbered files.',
    preset: 'batch',
    faqs: [
      ...commonFAQs.slice(0, 3),
      {
        question: 'Can I reorder files before batch stamping?',
        answer: 'Yes. Drag and drop files in the file list to set the processing order. Bates numbers will increment continuously in that sequence.',
      },
      {
        question: 'What output options are available?',
        answer: 'Choose between a single merged PDF with continuous numbering, or individual PDFs each starting where the previous left off.',
      },
      {
        question: 'Is there a limit on batch files?',
        answer: 'Up to 50 files per batch, each up to 50 MB. Total processing time scales with page count.',
      },
    ],
    internalLinks: internalLinks.filter(l => l.path !== '/batch-bates-stamp'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: [] as import('../types').FAQ[] } as RouteConfig),
    },
  },
  {
    path: '/remove-pdf-metadata',
    title: 'PDF Metadata Stripper for Legal Filings — Zero Upload | Legal PDF Tool',
    description: 'Strip hidden PDF metadata before court filing. Removes Title, Author, Keywords, XMP, timestamps. 100% client-side, free, no tracking.',
    h1: 'Strip Hidden PDF Metadata Before Court Filing',
    intro: 'PDFs embed author names, software versions, creation dates, and revision history. Remove all document info fields and XMP metadata with one click — locally in your browser.',
    preset: 'metadata',
    faqs: metadataFAQs,
    internalLinks: internalLinks.filter(l => l.path !== '/remove-pdf-metadata'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: metadataFAQs } as RouteConfig),
    },
  },
  {
    path: '/bates-numbering-discovery',
    title: 'Bates Numbering for Legal Discovery — Free & Local | Legal PDF Tool',
    description: 'Bates numbering for legal discovery production. PROD- prefix, 6-digit padding, CONFIDENTIAL stamp. Batch sequential across production sets. Zero uploads.',
    h1: 'Bates Numbering & Production Prep for Discovery',
    intro: 'Production-ready Bates stamping for discovery. Default PROD- prefix with 6-digit zero padding, CONFIDENTIAL secondary stamp, bottom-right placement. Process entire production sets sequentially.',
    preset: 'bates',
    faqs: [
      ...commonFAQs.slice(0, 3),
      {
        question: 'What are the discovery defaults?',
        answer: 'PROD- prefix, 6-digit zero padding (PROD-000001), CONFIDENTIAL secondary stamp, bottom-right placement — optimized for Federal Rules of Civil Procedure production.',
      },
      {
        question: 'Can I process multiple production volumes?',
        answer: 'Yes. Use batch mode to upload entire production sets. Files process in order with continuous numbering across volumes.',
      },
      {
        question: 'Does this meet court requirements?',
        answer: 'The output meets standard Bates formatting requirements. Always verify with your local court rules and opposing counsel\'s specifications.',
      },
    ],
    internalLinks: internalLinks.filter(l => l.path !== '/bates-numbering-discovery'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: [] as import('../types').FAQ[] } as RouteConfig),
    },
  },
  {
    path: '/foia-redaction-tool',
    title: 'Free FOIA Redaction Tool — Local PDF Redaction | Legal PDF Tool',
    description: 'FOIA PDF redaction with exemption reason codes (b)(4), (b)(6), (b)(7)(C). Burn-in flattening, PII detection. 100% client-side, no cloud upload.',
    h1: 'FOIA PDF Redaction with Exemption Reason Codes',
    intro: 'Redact FOIA responses with proper exemption citations. Built-in reason codes for (b)(4) trade secrets, (b)(6) personal privacy, (b)(7)(C) law enforcement privacy. Permanent burn-in redaction.',
    preset: 'redaction',
    faqs: [
      ...commonFAQs.slice(0, 3),
      {
        question: 'Which FOIA exemptions are supported?',
        answer: 'Pre-configured reason codes for Exemption (b)(4) Trade Secrets, (b)(6) Personal Privacy, and (b)(7)(C) Law Enforcement Privacy. Custom codes can be added.',
      },
      {
        question: 'Can I redact Vaughn index entries?',
        answer: 'Yes. Each redaction box can be labeled with its corresponding exemption. The burned-in PDF shows reason codes directly on redaction boxes.',
      },
      {
        question: 'Is this suitable for agency use?',
        answer: 'Designed for FOIA processors. No data leaves the browser — suitable for processing sensitive or classified-adjacent material on air-gapped or restricted networks.',
      },
    ],
    internalLinks: internalLinks.filter(l => l.path !== '/foia-redaction-tool'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: [] as import('../types').FAQ[] } as RouteConfig),
    },
  },
  {
    path: '/dsar-redaction-tool',
    title: 'DSAR Document Redaction Tool — 100% Client-Side | Legal PDF Tool',
    description: 'Redact third-party PII for DSAR & GDPR requests. Auto-detects emails, phones, DOB, SSN. Permanent burn-in redaction. Zero uploads, GDPR-compliant.',
    h1: 'Redact Third-Party PII for DSAR & GDPR Requests',
    intro: 'Data Subject Access Requests require redacting third-party personal data. Auto-detect and permanently redact emails, phone numbers, dates of birth, SSNs, and custom identifiers — all locally.',
    preset: 'redaction',
    faqs: [
      ...commonFAQs.slice(0, 3),
      {
        question: 'What PII is auto-detected for DSAR?',
        answer: 'Email addresses, phone numbers, dates of birth, Social Security Numbers, and any custom keywords you specify (employee IDs, case numbers, etc.).',
      },
      {
        question: 'Can I verify redactions before downloading?',
        answer: 'Yes. Live preview shows every redaction box with reason codes. Click through pages to verify all third-party data is covered before burning in.',
      },
      {
        question: 'Is this GDPR Article 15 compliant?',
        answer: 'The tool enables compliant redaction by permanently removing third-party PII. The local-only architecture means no processor/sub-processor relationships — you remain the sole controller.',
      },
    ],
    internalLinks: internalLinks.filter(l => l.path !== '/dsar-redaction-tool'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: [] as import('../types').FAQ[] } as RouteConfig),
    },
  },
  {
    path: '/redact-medical-records',
    title: 'Redact Medical Records PDF Locally (No Server Upload) | Legal PDF Tool',
    description: 'Permanently redact PHI from medical records PDFs. HIPAA-compliant burn-in redaction. Auto-detects SSN, DOB, phone, MRN, NPI. 100% client-side, free.',
    h1: 'Permanently Redact PHI from Medical Records PDFs',
    intro: 'HIPAA-compliant medical record redaction. Auto-detect PHI including SSN, DOB, phone, Medical Record Numbers, and NPIs. Burn-in flattening ensures PHI cannot be recovered. Zero cloud exposure.',
    preset: 'redaction',
    faqs: [
      ...commonFAQs.slice(0, 3),
      {
        question: 'What PHI patterns are detected?',
        answer: 'SSN, Date of Birth, Phone Numbers, Medical Record Numbers (MRN/MR), NPI numbers, and custom keywords like patient names or facility codes.',
      },
      {
        question: 'Is the HIPAA PHI reason code included?',
        answer: 'Yes. Select HIPAA PHI as the reason code to label redactions with the proper HIPAA designation directly on the burned-in boxes.',
      },
      {
        question: 'Can I use this on a hospital network?',
        answer: 'Yes. 100% client-side means no PHI ever traverses the network. Suitable for use on air-gapped or HIPAA-restricted workstations.',
      },
    ],
    internalLinks: internalLinks.filter(l => l.path !== '/redact-medical-records'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: [] as import('../types').FAQ[] } as RouteConfig),
    },
  },
  {
    path: '/court-exhibit-stamping',
    title: 'Court Exhibit Stamp & Bates Tool — Free Online | Legal PDF Tool',
    description: 'Stamp and number court exhibits locally in seconds. EXH- prefix, top-right placement, exhibit numbering. 100% browser-based, no uploads.',
    h1: 'Stamp & Number Court Exhibits Locally in Seconds',
    intro: 'Quick exhibit stamping for trial prep. EXH- prefix, top-right placement (standard exhibit position), sequential numbering. Process multiple exhibits in batch for trial binders.',
    preset: 'bates',
    faqs: [
      ...commonFAQs.slice(0, 3),
      {
        question: 'What are the exhibit defaults?',
        answer: 'EXH- prefix, 5-digit padding (EXH-00001), top-right placement — matching standard court exhibit stamping conventions.',
      },
      {
        question: 'Can I stamp hundreds of exhibits?',
        answer: 'Yes. Batch mode handles 50+ files. Drag to reorder exhibit sequence, then stamp all continuously in one operation.',
      },
      {
        question: 'Does this replace exhibit stickers?',
        answer: "Digital Bates stamping is accepted in most e-filing systems. Verify with your court's local rules for exhibit marking requirements.",
      },
    ],
    internalLinks: internalLinks.filter(l => l.path !== '/court-exhibit-stamping'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: [] as import('../types').FAQ[] } as RouteConfig),
    },
  },
  {
    path: '/adobe-acrobat-bates-alternative',
    title: 'Free Adobe Acrobat Bates Numbering Alternative | Legal PDF Tool',
    description: 'Free, local alternative to Adobe Acrobat Bates stamping. No subscription, no cloud, no account. Bates numbering, redaction, metadata strip — all in browser.',
    h1: 'A Free, Local Alternative to Adobe Acrobat Bates Stamping',
    intro: 'Adobe Acrobat Pro costs $239.88/year for Bates numbering. This tool provides the same core functionality — Bates stamping, redaction, metadata removal — 100% free, 100% local, no account needed.',
    preset: 'full',
    faqs: [
      ...commonFAQs.slice(0, 3),
      {
        question: 'How does this compare to Acrobat Pro?',
        answer: 'Acrobat: $239.88/yr, cloud-dependent, 2GB+ install. This tool: Free, zero install, works offline, same Bates/redaction/metadata features. Acrobat has OCR and form editing — this tool focuses on legal production.',
      },
      {
        question: 'Can I open the output in Acrobat?',
        answer: 'Yes. Output is standard PDF 1.7 compatible with all PDF viewers including Acrobat, Preview, Chrome, and court e-filing systems.',
      },
      {
        question: 'Is there a watermark or trial limit?',
        answer: 'No watermarks, no trial limits, no feature gates. Completely free for unlimited use.',
      },
    ],
    internalLinks: internalLinks.filter(l => l.path !== '/adobe-acrobat-bates-alternative'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: [] as import('../types').FAQ[] } as RouteConfig),
    },
  },
  {
    path: '/redactable-alternative',
    title: 'Free Local Alternative to Redactable (Zero Upload) | Legal PDF Tool',
    description: 'Free alternative to Redactable. Permanent PDF redaction without cloud uploads or per-seat pricing. Burn-in flattening, PII detection, reason codes. 100% client-side.',
    h1: 'Permanent PDF Redaction Without Cloud Uploads or Seats',
    intro: 'Redactable charges per seat/month and uploads documents to their cloud. This tool provides equivalent permanent redaction — burn-in flattening, PII auto-detection, FOIA/HIPAA reason codes — 100% free, 100% local, unlimited users.',
    preset: 'redaction',
    faqs: [
      ...commonFAQs.slice(0, 3),
      {
        question: 'How does this compare to Redactable?',
        answer: 'Redactable: $49+/mo/seat, cloud upload required, per-user licensing. This tool: Free, zero upload, unlimited users, same burn-in redaction + PII detection + reason codes. Redactable has team collaboration — this is single-user local.',
      },
      {
        question: 'Is the redaction equally permanent?',
        answer: 'Yes. Both use burn-in flattening (rasterization + rebuild). This tool renders at 200+ DPI, paints opaque black boxes on the bitmap, and rebuilds from flattened images — text cannot be recovered.',
      },
      {
        question: 'Can my whole team use this?',
        answer: 'Yes. No accounts, no licenses, no seat limits. Share the URL — everyone gets the same full functionality locally in their browser.',
      },
    ],
    internalLinks: internalLinks.filter(l => l.path !== '/redactable-alternative'),
    jsonLd: {
      softwareApplication: createSoftwareApplication({} as RouteConfig),
      faqPage: createFAQPage({ faqs: [] as import('../types').FAQ[] } as RouteConfig),
    },
  },
];

export function getRoute(path: string): RouteConfig | undefined {
  return ROUTES.find(r => r.path === path);
}

export function getAllPaths(): string[] {
  return ROUTES.map(r => r.path);
}