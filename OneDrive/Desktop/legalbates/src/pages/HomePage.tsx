import React from 'react';
import { FileText, Eye, Lock, Layers, ArrowRight, Shield, CheckCircle } from 'lucide-react';

export default function HomePage() {
  const features = [
    {
      icon: FileText,
      title: 'Bates Numbering',
      description: 'Add sequential Bates stamps with live preview. Custom prefix, suffix, padding, 6-position placement, and optional secondary stamps.',
      href: '/bates-numbering',
    },
    {
      icon: Eye,
      title: 'Permanent Redaction',
      description: 'True burn-in flattening at 200+ DPI. Manual boxes + auto PII detection (SSN, email, phone, DOB). FOIA, HIPAA, privilege reason codes.',
      href: '/pdf-redaction',
    },
    {
      icon: Lock,
      title: 'Metadata Sanitizer',
      description: 'Strip all document info (Title, Author, Keywords, timestamps) and XMP metadata with one click before court filing.',
      href: '/remove-pdf-metadata',
    },
    {
      icon: Layers,
      title: 'Batch Processing',
      description: 'Process 50+ PDFs in sequence. Drag to reorder, continuous numbering across files, merged or individual output.',
      href: '/batch-bates-stamp',
    },
  ];

  const guarantees = [
    'Zero server uploads — all processing in browser RAM',
    'No accounts, no tracking, no analytics',
    'Works completely offline after first load',
    'Standard PDF output compatible with all viewers',
    'Free forever — no watermarks, no limits',
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, index) => (
          <a
            key={feature.title}
            href={feature.href}
            className="card-hover p-6 group"
          >
            <div className="w-12 h-12 bg-nordic-accent-navy/10 rounded-editorial-lg flex items-center justify-center mb-4 group-hover:bg-nordic-accent-navy/20 transition-colors">
              <feature.icon className="w-6 h-6 text-nordic-accent-navy" />
            </div>
            <h3 className="text-nordic-heading font-medium mb-2">{feature.title}</h3>
            <p className="text-nordic-body text-nordic-muted text-sm mb-4">{feature.description}</p>
            <span className="text-nordic-accent-navy font-medium text-sm flex items-center gap-1">
              Try it now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </a>
        ))}
      </div>

      <div className="card p-6 md:p-8">
        <h2 className="text-editorial-h2 text-nordic-heading text-center mb-8">Privacy & Security Guarantees</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {guarantees.map((guarantee, index) => (
            <div key={index} className="flex items-start gap-3 text-center md:text-left">
              <CheckCircle className="w-6 h-6 flex-shrink-0 text-emerald-600 mt-0.5" />
              <p className="text-nordic-body text-nordic-muted">{guarantee}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-nordic-off-white border border-nordic-border rounded-editorial-lg p-6 md:p-8 text-center">
        <h2 className="text-editorial-h2 text-nordic-heading mb-4">Ready to Process Your Legal PDFs?</h2>
        <p className="text-nordic-body text-nordic-muted mb-6 max-w-2xl mx-auto">
          Choose a tool above or start with the full workspace below. No installation, no account, no data leaves your browser.
        </p>
        <a href="/bates-numbering" className="btn-primary inline-flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Start Bates Numbering
        </a>
      </div>
    </div>
  );
}