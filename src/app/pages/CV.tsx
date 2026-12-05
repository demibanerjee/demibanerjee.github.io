import React from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { cvPdf } from '@/data/featuredResearch';

export const CV = () => (
  <section className="min-h-screen bg-slate-50 py-12 md:py-16">
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="accent-text text-xs font-extrabold uppercase tracking-[.16em]">Debasmita Banerjee</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-900">Curriculum Vitae</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a href={cvPdf} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800">
            <ExternalLink size={16} aria-hidden="true" /> Open PDF
          </a>
          <a href={cvPdf} download className="dynamic-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white">
            <Download size={16} aria-hidden="true" /> Download PDF
          </a>
        </div>
      </header>
      <iframe src={cvPdf} title="Debasmita Banerjee’s CV" className="h-[76vh] min-h-[32rem] w-full rounded-2xl border border-slate-200 bg-white shadow-sm" />
    </div>
  </section>
);
