export interface PDFFile {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount?: number;
  previewUrl?: string;
  metadata?: PDFMetadata;
  pages?: PDFPage[];
}

export interface PDFMetadata {
  Title?: string;
  Author?: string;
  Subject?: string;
  Keywords?: string;
  Creator?: string;
  Producer?: string;
  CreationDate?: Date;
  ModDate?: Date;
  xmpMetadata?: string;
}

export interface PDFPage {
  pageNumber: number;
  width: number;
  height: number;
  viewport: PDFViewport;
  textContent?: TextItem[];
}

export interface PDFViewport {
  width: number;
  height: number;
  scale: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
}

export interface TextItem {
  str: string;
  transform: number[];
  width: number;
  height: number;
  fontName: string;
  fontSize: number;
  color?: string;
}

export interface BatesConfig {
  prefix: string;
  suffix: string;
  startNumber: number;
  zeroPadding: number;
  placement: BatesPlacement;
  margin: { x: number; y: number };
  fontSize: number;
  fontColor: BatesFontColor;
  secondaryStamp?: string;
  secondaryStampEnabled: boolean;
}

export type BatesPlacement =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type BatesFontColor = 'black' | 'navy' | 'red' | 'gray';

export interface RedactionConfig {
  boxes: RedactionBox[];
  reasonCodesEnabled: boolean;
  defaultReasonCode: ReasonCode;
  piiDetectionEnabled: boolean;
  piiPatterns: PIIPattern[];
  customKeywords: string[];
}

export interface RedactionBox {
  id: string;
  pageNumber: number;
  x: number;
  y: number;
  width: number;
  height: number;
  reasonCode?: ReasonCode;
  label?: string;
  color: string;
}

export type ReasonCode =
  | 'REDACTED'
  | 'PRIVILEGED'
  | 'FOIA (b)(4)'
  | 'FOIA (b)(6)'
  | 'FOIA (b)(7)(C)'
  | 'HIPAA PHI'
  | 'PII'
  | 'CONFIDENTIAL'
  | 'ATTORNEY-CLIENT'
  | 'WORK PRODUCT'
  | 'CUSTOM';

export interface PIIPattern {
  id: string;
  name: string;
  pattern: RegExp;
  enabled: boolean;
  reasonCode: ReasonCode;
}

export interface ProcessingResult {
  success: boolean;
  blob?: Blob;
  filename?: string;
  error?: string;
  pageCount?: number;
  processingTime?: number;
}

export interface WorkspaceMode {
  id: string;
  name: string;
  description: string;
  icon: string;
  defaultConfig: Partial<BatesConfig> | Partial<RedactionConfig>;
  tabs: ('bates' | 'redaction' | 'metadata' | 'batch')[];
}

export interface RouteConfig {
  path: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  preset: string;
  faqs: FAQ[];
  internalLinks: InternalLink[];
  jsonLd: JSONLDData;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface InternalLink {
  path: string;
  label: string;
  description: string;
}

export interface JSONLDData {
  softwareApplication: SoftwareApplicationData;
  faqPage: FAQPageData;
}

export interface SoftwareApplicationData {
  '@context': string;
  '@type': string;
  name: string;
  applicationCategory: string;
  operatingSystem: string;
  offers: OfferData;
  description: string;
  url: string;
}

export interface OfferData {
  '@type': string;
  price: string;
  priceCurrency: string;
  availability: string;
}

export interface FAQPageData {
  '@context': string;
  '@type': string;
  mainEntity: FAQData[];
}

export interface FAQData {
  '@type': string;
  name: string;
  acceptedAnswer: {
    '@type': string;
    text: string;
  };
}

export interface SiteConfig {
  siteUrl: string;
  siteName: string;
  defaultTitle: string;
  defaultDescription: string;
  twitterHandle?: string;
  ogImage?: string;
}