import React, { useEffect } from 'react';
import { FileText } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { combPaper, cvPdf } from '@/data/featuredResearch';

export const Research = () => {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#ultrafast-experiments') document.getElementById('ultrafast-experiments')?.scrollIntoView();
  }, [hash]);

  const selectedWork = [
    {
      type: 'Journal article',
      title: combPaper.title,
      meta: `${combPaper.authors} · ${combPaper.citation}`,
      url: combPaper.url,
      status: 'Published · 2026',
      statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      type: 'Ultrafast experiment',
      id: 'ultrafast-experiments',
      title: 'Femtosecond pump–probe spectroscopy',
      meta: 'Time-resolved measurements of nonlinear optical materials, alongside Z-scan and ultrafast pulse characterization.',
      status: 'Experimental research',
      statusClass: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      type: 'Manuscript',
      title: 'Hybrid odd–even supermode solitons induced by competing nonlocal nonlinearities',
      meta: 'Nonlinear supermode dynamics and spatially structured states under competing interactions.',
      status: 'In progress',
      statusClass: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      type: 'Research program',
      title: 'Programmable multimode quantum correlations across multiple frequency combs',
      meta: 'Dissipation and pump-profile engineering for programmable multimode quantum correlations.',
      status: 'Active',
      statusClass: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  ];

  return (
    <div className="dynamic-surface min-h-screen">
      <section className="dynamic-dark text-white py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="accent-light-text text-xs font-extrabold uppercase tracking-[.18em] mb-3">Research</div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight max-w-4xl leading-[1.02]">Light at the quantum limit, across many modes.</h1>
          <p className="mt-6 text-lg text-slate-400 max-w-3xl leading-relaxed">
            My work lives around nonlinear interactions, multimode quantum correlations, squeezing and integrated photonic systems — with experiments and theory constantly informing one another.
          </p>

          <div className="grid md:grid-cols-4 gap-3 mt-10">
            {[
              ['Multimode quantum optics','Squeezing, entanglement and correlations across synthetic frequency dimensions.'],
              ['Nonlinear interactions','χ² / χ³ processes, cascaded mixing, Kerr physics and nonlinear cavities.'],
              ['Integrated photonics','Compact platforms for controlling frequency, loss, mode structure and quantum states.'],
              ['Ultrafast experiments','Pulse characterization, pump–probe measurements and nonlinear material response.'],
            ].map(([title,text]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                <h3 className="font-bold text-white text-sm">{title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mt-2">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="accent-text text-xs font-extrabold uppercase tracking-[.16em] mb-2">My work</div>
          <h2 className="text-4xl font-black tracking-tight text-slate-900">Selected papers & projects</h2>
          <p className="text-slate-500 mt-3 max-w-3xl">Published work and ongoing projects in quantum and ultrafast nonlinear optics.</p>

          <div className="space-y-4 mt-8">
            {selectedWork.map((work) => (
              <article key={work.title} id={work.id} className="dynamic-card scroll-mt-24 grid md:grid-cols-[130px_1fr_auto] gap-5 items-start bg-white border border-slate-200 rounded-2xl p-6">
                <div className="accent-text text-[10px] font-extrabold uppercase tracking-[.13em]">{work.type}</div>
                <div>
                  <h3 className="font-bold text-slate-900">{work.url ? <a href={work.url} className="underline underline-offset-4">{work.title}</a> : work.title}</h3>
                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">{work.meta}</p>
                </div>
                <span className={cn('text-[10px] font-bold px-2.5 py-1 rounded-full border whitespace-nowrap', work.statusClass)}>{work.status}</span>
              </article>
            ))}
          </div>

          <div className="dynamic-card mt-10 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row gap-5 md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2"><FileText size={18} className="accent-text" /><h3 className="font-bold text-lg">Curriculum Vitae</h3></div>
              <p className="text-sm text-slate-500 mt-2 max-w-3xl">Education, research experience, publications, awards, technical skills and creative work.</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/cv" className="accent-text text-sm font-bold">View CV online</Link>
              <a href={cvPdf} download className="inline-flex justify-center px-5 py-2.5 rounded-full text-white text-sm font-bold accent-gradient">Download CV (PDF)</a>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
