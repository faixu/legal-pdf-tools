import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Shield, FileText, Eye, Lock, Download, Settings, Search, Layers } from 'lucide-react';
import type { RouteConfig, InternalLink } from '../types';
import { SEO } from './SEO';
import { PdfWorkspace } from './PdfWorkspace';

interface PageLayoutProps {
  route: RouteConfig;
  children?: React.ReactNode;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  bates: <FileText className="w-5 h-5" />,
  redaction: <Eye className="w-5 h-5" />,
  metadata: <Lock className="w-5 h-5" />,
  batch: <Layers className="w-5 h-5" />,
};

function TrustBadge() {
  return (
    <div className="trust-badge print-hidden">
      <Shield className="trust-badge-icon" />
      <span>100% Client-Side — Files Never Leave Your Browser</span>
    </div>
  );
}

function HeroSection({ route }: { route: RouteConfig }) {
  return (
    <header className="section bg-white border-b border-nordic-border">
      <div className="container-page">
        <div className="max-w-4xl mx-auto text-center">
          <TrustBadge />
          <h1 className="text-editorial-h1 text-nordic-heading mt-6 mb-4 text-balance">{route.h1}</h1>
          <p className="text-editorial-body text-nordic-body max-w-2xl mx-auto leading-relaxed">{route.intro}</p>
        </div>
      </div>
    </header>
  );
}

function HowItWorksSection() {
  const steps = [
    { number: '01', title: 'Upload PDFs', description: 'Drag & drop or click to select PDF files (up to 50 MB each). No upload — files stay in your browser.' },
    { number: '02', title: 'Configure', description: 'Set Bates format, draw redaction boxes, or review metadata. Live preview shows exact results.' },
    { number: '03', title: 'Process', description: 'Click to apply. Bates stamps burn in, redactions flatten permanently, metadata strips completely.' },
    { number: '04', title: 'Download', description: 'Get your processed PDFs instantly. Click "Try Another File" to start fresh with a clean state.' },
  ];

  return (
    <section className="section bg-nordic-off-white border-y border-nordic-border" aria-labelledby="how-it-works">
      <div className="container-page">
        <h2 id="how-it-works" className="text-editorial-h2 text-nordic-heading text-center mb-12">How It Works (Zero-Upload Security)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => (
            <div key={step.number} className="card p-6 text-center relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-12 bg-nordic-accent-navy text-white rounded-full flex items-center justify-center font-bold text-lg">
                {step.number}
              </div>
              <div className="mt-6">
                <h3 className="text-nordic-heading font-medium mb-2">{step.title}</h3>
                <p className="text-nordic-body text-nordic-muted text-sm">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSection({ route }: { route: RouteConfig }) {
  return (
    <section className="section bg-white" aria-labelledby="faqs">
      <div className="container-page">
        <h2 id="faqs" className="text-editorial-h2 text-nordic-heading text-center mb-12">Frequently Asked Questions</h2>
        <div className="max-w-3xl mx-auto space-y-4">
          {route.faqs.map((faq, index) => (
            <details key={index} className="card group">
              <summary className="p-4 flex items-center justify-between cursor-pointer list-none text-nordic-heading font-medium">
                {faq.question}
                <ChevronRight className="w-5 h-5 text-nordic-muted transition-transform duration-editorial group-open:rotate-90 flex-shrink-0 ml-4" />
              </summary>
              <div className="px-4 pb-4 text-nordic-body text-nordic-muted animate-slide-down">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function InternalLinksSection({ route }: { route: RouteConfig }) {
  return (
    <section className="section bg-nordic-off-white border-y border-nordic-border" aria-labelledby="related-tools">
      <div className="container-page">
        <h2 id="related-tools" className="text-editorial-h2 text-nordic-heading text-center mb-12">Related Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {route.internalLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="card-hover p-5 text-center group"
            >
              <div className="w-12 h-12 mx-auto mb-3 bg-nordic-accent-navy/10 rounded-editorial-lg flex items-center justify-center group-hover:bg-nordic-accent-navy/20 transition-colors">
                {ICON_MAP[link.path.split('/')[1]] || <Settings className="w-6 h-6 text-nordic-accent-navy" />}
              </div>
              <h3 className="text-nordic-heading font-medium mb-1">{link.label}</h3>
              <p className="text-nordic-caption text-nordic-muted">{link.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonTable({ title, rows }: { title: string; rows: Array<{ feature: string; local: string; cloud: string }> }) {
  return (
    <section className="section bg-white border-y border-nordic-border" aria-labelledby="comparison">
      <div className="container-page">
        <h2 id="comparison" className="text-editorial-h2 text-nordic-heading text-center mb-8">{title}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-nordic-border">
                <th className="text-left p-3 font-medium text-nordic-heading">Feature</th>
                <th className="text-center p-3 font-medium text-emerald-700">This Tool (Local)</th>
                <th className="text-center p-3 font-medium text-nordic-accent-crimson">Cloud Alternative</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index} className={`${index % 2 === 0 ? 'bg-nordic-off-white' : 'bg-white'} border-b border-nordic-border/50`}>
                  <td className="p-3 text-nordic-heading font-medium">{row.feature}</td>
                  <td className="p-3 text-center text-emerald-700 font-medium">{row.local}</td>
                  <td className="p-3 text-center text-nordic-accent-crimson">{row.cloud}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function PageLayout({ route, children }: PageLayoutProps) {
  const presetMap: Record<string, 'full' | 'bates' | 'redaction' | 'metadata' | 'batch'> = {
    '/': 'full',
    '/bates-numbering': 'bates',
    '/pdf-redaction': 'redaction',
    '/batch-bates-stamp': 'batch',
    '/remove-pdf-metadata': 'metadata',
    '/bates-numbering-discovery': 'bates',
    '/foia-redaction-tool': 'redaction',
    '/dsar-redaction-tool': 'redaction',
    '/redact-medical-records': 'redaction',
    '/court-exhibit-stamping': 'bates',
    '/adobe-acrobat-bates-alternative': 'full',
    '/redactable-alternative': 'redaction',
  };

  const defaultBatesConfigMap: Record<string, Partial<import('../types').BatesConfig>> = {
    '/bates-numbering-discovery': { prefix: 'PROD-', zeroPadding: 6, secondaryStamp: 'CONFIDENTIAL', secondaryStampEnabled: true },
    '/court-exhibit-stamping': { prefix: 'EXH-', placement: 'top-right' },
  };

  const defaultRedactionConfigMap: Record<string, Partial<import('../types').RedactionConfig>> = {
    '/foia-redaction-tool': { defaultReasonCode: 'FOIA (b)(6)' },
    '/dsar-redaction-tool': { defaultReasonCode: 'PII' },
    '/redact-medical-records': { defaultReasonCode: 'HIPAA PHI' },
  };

  return (
    <>
      <SEO route={route} />
      <div className="min-h-screen flex flex-col">
        <HeroSection route={route} />
        <main className="flex-1">
          {children || (
            <>
              <PdfWorkspace
                preset={presetMap[route.path] || 'full'}
                defaultBatesConfig={defaultBatesConfigMap[route.path]}
                defaultRedactionConfig={defaultRedactionConfigMap[route.path]}
              />
              <HowItWorksSection />
              <FAQSection route={route} />
              <InternalLinksSection route={route} />
            </>
          )}
          {route.path === '/adobe-acrobat-bates-alternative' && (
            <ComparisonTable
              title="Local Browser Tool vs. Adobe Acrobat Pro"
              rows={[
                { feature: 'Annual Cost', local: 'Free forever', cloud: '$239.88/year' },
                { feature: 'Installation', local: 'Zero (runs in browser)', cloud: '2 GB+ desktop install' },
                { feature: 'Internet Required', local: 'No (works offline)', cloud: 'Yes (subscription validation)' },
                { feature: 'Bates Numbering', local: 'Full featured + live preview', cloud: 'Full featured' },
                { feature: 'Permanent Redaction', local: 'Burn-in flattening + PII detection', cloud: 'Manual only' },
                { feature: 'Metadata Stripping', local: 'One-click complete strip', cloud: 'Manual per-field' },
                { feature: 'Data Privacy', local: 'Files never leave browser', cloud: 'Uploads to Adobe Cloud' },
                { feature: 'Team Licensing', local: 'Unlimited users free', cloud: 'Per-seat subscription' },
              ]}
            />
          )}
          {route.path === '/redactable-alternative' && (
            <ComparisonTable
              title="Local Browser Tool vs. Redactable"
              rows={[
                { feature: 'Monthly Cost', local: 'Free forever', cloud: '$49+/month/seat' },
                { feature: 'Data Upload', local: 'Zero — 100% local', cloud: 'Required (cloud processing)' },
                { feature: 'Redaction Method', local: 'Burn-in flattening (200+ DPI)', cloud: 'Burn-in flattening' },
                { feature: 'PII Auto-Detection', local: 'SSN, Email, Phone, DOB, CC + custom', cloud: 'Limited patterns' },
                { feature: 'Reason Codes', local: 'FOIA, HIPAA, Privilege, Custom', cloud: 'Basic labels only' },
                { feature: 'User Licensing', local: 'Unlimited users free', cloud: 'Per-seat pricing' },
                { feature: 'Offline Use', local: 'Full functionality', cloud: 'Not available' },
                { feature: 'Audit Trail', local: 'Browser history only', cloud: 'Cloud audit logs' },
              ]}
            />
          )}
        </main>
        <footer className="border-t border-nordic-border bg-nordic-off-white py-8">
          <div className="container-page text-center">
            <p className="text-nordic-caption text-nordic-muted">
              Legal PDF Tool — Free, local, privacy-first PDF processing for legal professionals.
            </p>
            <p className="text-nordic-caption text-nordic-muted mt-1">
              No accounts · No tracking · No server uploads · Works offline
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}