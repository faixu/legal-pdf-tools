import type { PIIPattern, ReasonCode } from '../types';

export const PII_PATTERNS: PIIPattern[] = [
  {
    id: 'ssn',
    name: 'Social Security Number (SSN)',
    pattern: /\b\d{3}-?\d{2}-?\d{4}\b/g,
    enabled: true,
    reasonCode: 'PII',
  },
  {
    id: 'email',
    name: 'Email Address',
    pattern: /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g,
    enabled: true,
    reasonCode: 'PII',
  },
  {
    id: 'phone',
    name: 'Phone Number (US)',
    pattern: /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
    enabled: true,
    reasonCode: 'PII',
  },
  {
    id: 'dob',
    name: 'Date of Birth',
    pattern: /\b(?:0?[1-9]|1[0-2])[\/\-\.](?:0?[1-9]|[12]\d|3[01])[\/\-\.](?:\d{2}|\d{4})\b/g,
    enabled: true,
    reasonCode: 'PII',
  },
  {
    id: 'credit-card',
    name: 'Credit Card Number',
    pattern: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    enabled: true,
    reasonCode: 'PII',
  },
  {
    id: 'account-number',
    name: 'Bank Account Number',
    pattern: /\b\d{8,17}\b/g,
    enabled: false,
    reasonCode: 'PII',
  },
  {
    id: 'drivers-license',
    name: 'Driver\'s License (Generic)',
    pattern: /\b[A-Z]{1,2}\d{6,8}\b/g,
    enabled: false,
    reasonCode: 'PII',
  },
  {
    id: 'passport',
    name: 'Passport Number (US)',
    pattern: /\b[A-Z]\d{8}\b/g,
    enabled: false,
    reasonCode: 'PII',
  },
  {
    id: 'medical-record',
    name: 'Medical Record Number',
    pattern: /\b(?:MRN|MR)[\s\-:]?\d{6,10}\b/gi,
    enabled: false,
    reasonCode: 'HIPAA PHI',
  },
  {
    id: 'npi',
    name: 'NPI Number',
    pattern: /\b\d{10}\b/g,
    enabled: false,
    reasonCode: 'HIPAA PHI',
  },
  {
    id: 'death',
    name: 'De-identified/Anonymized Text',
    pattern: /\b(?:REDACTED|XXXX|XXXXX|\[REDACTED\]|\(\(REDACTED\)\))\b/gi,
    enabled: false,
    reasonCode: 'REDACTED',
  },
];

export const REASON_CODES: { value: ReasonCode; label: string; description: string }[] = [
  { value: 'REDACTED', label: 'REDACTED', description: 'Standard redaction marker' },
  { value: 'PRIVILEGED', label: 'PRIVILEGED', description: 'Attorney-client or work product privilege' },
  { value: 'FOIA (b)(4)', label: 'FOIA (b)(4)', description: 'Trade secrets and commercial/financial information' },
  { value: 'FOIA (b)(6)', label: 'FOIA (b)(6)', description: 'Personal privacy information' },
  { value: 'FOIA (b)(7)(C)', label: 'FOIA (b)(7)(C)', description: 'Law enforcement personal information' },
  { value: 'HIPAA PHI', label: 'HIPAA PHI', description: 'Protected health information' },
  { value: 'PII', label: 'PII', description: 'Personally identifiable information' },
  { value: 'CONFIDENTIAL', label: 'CONFIDENTIAL', description: 'Confidential business information' },
  { value: 'ATTORNEY-CLIENT', label: 'ATTORNEY-CLIENT', description: 'Attorney-client privileged communication' },
  { value: 'WORK PRODUCT', label: 'WORK PRODUCT', description: 'Attorney work product doctrine' },
  { value: 'CUSTOM', label: 'CUSTOM', description: 'Custom reason code' },
];

export const BATES_FONT_COLORS: { value: 'black' | 'navy' | 'red' | 'gray'; label: string; hex: string }[] = [
  { value: 'black', label: 'Black', hex: '#000000' },
  { value: 'navy', label: 'Legal Navy', hex: '#1E3A5F' },
  { value: 'red', label: 'Red', hex: '#991B1B' },
  { value: 'gray', label: 'Gray', hex: '#64748B' },
];

export const BATES_PLACEMENTS: { value: string; label: string; x: 'left' | 'center' | 'right'; y: 'top' | 'bottom' }[] = [
  { value: 'top-left', label: 'Top Left', x: 'left', y: 'top' },
  { value: 'top-center', label: 'Top Center', x: 'center', y: 'top' },
  { value: 'top-right', label: 'Top Right', x: 'right', y: 'top' },
  { value: 'bottom-left', label: 'Bottom Left', x: 'left', y: 'bottom' },
  { value: 'bottom-center', label: 'Bottom Center', x: 'center', y: 'bottom' },
  { value: 'bottom-right', label: 'Bottom Right', x: 'right', y: 'bottom' },
];

export const ZERO_PADDING_OPTIONS = [3, 4, 5, 6, 7, 8];

export const FONT_SIZE_OPTIONS = [8, 9, 10, 11, 12, 14, 16, 18];

export const MARGIN_OPTIONS = [0.25, 0.5, 0.75, 1, 1.25, 1.5];

export function formatBatesNumber(config: { prefix: string; suffix: string; startNumber: number; zeroPadding: number }, index: number): string {
  const number = config.startNumber + index;
  const padded = number.toString().padStart(config.zeroPadding, '0');
  return `${config.prefix}${padded}${config.suffix}`;
}

export function getReasonCodeColor(reasonCode: ReasonCode): string {
  const crimsonCodes: ReasonCode[] = ['REDACTED', 'PII', 'HIPAA PHI', 'FOIA (b)(6)', 'FOIA (b)(7)(C)'];
  const navyCodes: ReasonCode[] = ['PRIVILEGED', 'ATTORNEY-CLIENT', 'WORK PRODUCT', 'CONFIDENTIAL', 'FOIA (b)(4)'];

  if (crimsonCodes.includes(reasonCode)) return '#991B1B';
  if (navyCodes.includes(reasonCode)) return '#1E3A5F';
  return '#991B1B';
}