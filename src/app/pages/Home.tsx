import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { combPaper, cvPdf } from '@/data/featuredResearch';
import { OpticsHeroCanvas } from '@/app/components/OpticsHeroCanvas';
import { PressTracker, ResearchTracker, useHomeTrackers } from '@/app/components/HomeTrackers';
import profileImg from '@/assets/debasmita-hero.webp';
import researchSwarmPreview from '@/assets/researchswarm-preview.svg';

const Portrait = ({ large = false }: { large?: boolean }) => (
  <div
    className={large
      ? 'relative size-56 shrink-0 overflow-hidden rounded-full border-2 border-white bg-[#e6e5dd] shadow-lg ring-4 ring-slate-200/70 sm:size-64 lg:size-72'
      : 'relative size-32 shrink-0 overflow-hidden rounded-full border-2 border-white/60 bg-[#e6e5dd] shadow-lg ring-4 ring-white/10 sm:size-36 md:size-40'}
  >
    <div
      aria-hidden="true"
      className="absolute inset-0 scale-110 bg-cover bg-top opacity-65 blur-lg"
      style={{ backgroundImage: `url(${profileImg})` }}
    />
    <img
      src={profileImg}
      alt="Debasmita Banerjee"
      width="640"
      height="853"
      loading={large ? 'lazy' : 'eager'}
      fetchPriority={large ? 'auto' : 'high'}
      className="absolute top-0 left-1/2 h-auto w-[86%] max-w-none -translate-x-1/2 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]"
    />
  </div>
);

export const Home = () => {
  const { hash } = useLocation();
  const expanded = hash.length > 1;
  const { feeds, status: trackerStatus } = useHomeTrackers(expanded);
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView();
      if (hash === '#about') document.getElementById('about-heading')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [expanded, hash]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const now = Date.now();
      titleRef.current?.style.setProperty('--current-hue', ((now * 0.02) % 360).toString());
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!titleRef.current) return;
    const rect = titleRef.current.getBoundingClientRect();
    titleRef.current.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    titleRef.current.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  const updates = [
    {
      tag: 'Experiment',
      title: 'Pump–probe is alive.',
      text: 'The setup is working; the next phase is systematic wavelength-dependent sample measurements and extracting the physics cleanly.',
    },
    {
      tag: 'Theory',
      title: 'Connecting polarization and quadratures.',
      text: 'Building the polarization-resolved Hamiltonian through Langevin dynamics, squeezing observables and hybrid entanglement tests.',
    },
    {
      tag: 'Research',
      title: 'Long-range multimode quantum correlations.',
      text: 'Working on long-range multipartite correlations across multiple frequency-comb sectors and how to engineer them.',
    },
  ];

  const learning = [
    ['ψ', 'Photon statistics', 'Sub- and super-Poissonian light, number noise and squeezing.', 'deep dive'],
    ['X', 'Quadrature ↔ number squeezing', 'Exact operator identities versus bright-field linearization.', 'working'],
    ['S', 'Polarization squeezing', 'Stokes operators, Kerr cavities, bifurcations and hybrid variables.', 'reading'],
    ['τ', 'Ultrafast pulse retrieval', 'What GRENOUILLE/FROG reveals beyond an autocorrelation trace.', 'lab'],
  ];

  return (
    <div className="flex flex-col">
      <section aria-labelledby="hero-name" className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-slate-950 text-white">
        <OpticsHeroCanvas />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(2,6,23,.72)_0%,rgba(2,6,23,.3)_62%,transparent_100%)] pointer-events-none" />

        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center gap-4 px-5 pt-9 pb-40 text-center pointer-events-none sm:px-8 md:gap-5 md:pt-12">
          <Portrait />
          <div>
          <motion.div initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="flex justify-center">
            <div aria-hidden="true"
              ref={titleRef}
              onMouseMove={handleMouseMove}
              className="relative mb-3 bg-clip-text text-sm font-extrabold uppercase tracking-[.18em] text-transparent select-none pointer-events-auto sm:text-base"
              style={{
                '--mouse-x': '-9999px',
                '--mouse-y': '-9999px',
                '--current-hue': '0',
                backgroundImage: `
                  radial-gradient(circle 150px at var(--mouse-x) var(--mouse-y),
                    hsla(var(--current-hue),100%,60%,1) 0%,
                    hsla(var(--current-hue),100%,60%,0) 100%),
                  linear-gradient(to bottom right,#ffffff,#cbd5e1)
                `,
                backgroundRepeat: 'no-repeat',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
              } as React.CSSProperties}
            >
              LIGHT & MATTER INTERACTION
            </div>
          </motion.div>

          <h1 id="hero-name" className="text-4xl font-black leading-none tracking-tight text-white sm:text-5xl lg:text-6xl">Debasmita Banerjee</h1>
          <div className="mx-auto mt-4 mb-6 max-w-xl space-y-1 text-base leading-relaxed text-slate-100 lg:text-lg">
            <p>PhD candidate at CREOL, University of Central Florida.</p>
            <p>I study how nonlinear optics can generate and control quantum correlations in light.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/#about" aria-controls="homepage-details" aria-expanded={expanded} className="pointer-events-auto inline-flex items-center rounded-full px-5 py-3 text-sm font-bold text-white dynamic-primary focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">Learn more <span aria-hidden="true" className="ml-2">↓</span></Link>
            <Link to="/research" className="pointer-events-auto rounded-full border border-white/45 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Selected Research</Link>
            <Link to="/#independent-projects" className="pointer-events-auto rounded-full border border-white/45 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Independent Projects</Link>
            <a href={cvPdf} download className="pointer-events-auto rounded-full border border-white/45 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Download CV <span className="text-xs">(PDF)</span></a>
          </div>
          </div>
        </div>
      </section>

      <div id="homepage-details" hidden={!expanded}>
      <section id="about" aria-labelledby="about-heading" className="scroll-mt-20 border-t border-slate-200 bg-white py-16 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-5 sm:px-8 md:flex-row md:gap-12 lg:gap-16">
          <Portrait large />
          <div className="max-w-3xl">
            <div className="accent-text mb-3 text-xs font-extrabold uppercase tracking-[.16em]">A little about me</div>
            <h2 id="about-heading" tabIndex={-1} className="mb-5 text-4xl font-black tracking-tight text-slate-900 md:text-5xl">Physicist. Artist. Lifelong learner.</h2>
            <div className="space-y-4 text-lg leading-relaxed text-slate-600">
              <p>I go by Demi. Before joining CREOL, I earned my master’s in electrical engineering at the University of Southern California.</p>
              <p>My PhD takes me between theory and the lab. I model quantum correlations across optical frequency combs and use femtosecond pulses to measure how materials respond to light. Outside the lab, I like finding ways to turn those ideas into illustrations and interactive simulations.</p>
            </div>
            <div className="mt-7 flex flex-wrap gap-2 text-sm font-semibold">
              <Link to="/research" className="accent-text underline underline-offset-4">Explore my research</Link>
              <span className="px-2 text-slate-400" aria-hidden="true">·</span>
              <Link to="/#independent-projects" className="accent-text underline underline-offset-4">See my independent projects</Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="selected-work" className="py-16 md:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 id="selected-work" className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 mb-6">Selected research</h2>
          <div className="grid md:grid-cols-[1.3fr_1fr] gap-5">
            <article className="dynamic-card rounded-2xl border border-slate-200 p-6">
              <p className="accent-text text-xs font-bold mb-2">{combPaper.citation}</p>
              <h3 className="text-xl font-bold text-slate-900">{combPaper.title}</h3>
              <figure className="mt-4">
                <img src={`${import.meta.env.BASE_URL}multi-comb-schematic.svg`} alt="Diagram of a shared idler coupling three spectrally separated groups of comb lines" width="600" height="190" className="w-full rounded-xl" />
                <figcaption className="mt-2 text-xs text-slate-500">Concept sketch: one shared idler couples distinct frequency combs.</figcaption>
              </figure>
              <p className="mt-4 text-sm text-slate-700 leading-relaxed">We showed theoretically that a shared idler can link widely separated frequency bands, generating quantum squeezing and entanglement. I contributed to the simulations.</p>
              <a href={combPaper.url} className="inline-block mt-4 accent-text font-bold text-sm">Read the published paper →</a>
            </article>
            <article className="dynamic-card rounded-2xl border border-slate-200 p-6">
              <p className="accent-text text-xs font-bold mb-2">Ultrafast experiments</p>
              <h3 className="text-xl font-bold text-slate-900">Femtosecond pump–probe spectroscopy</h3>
              <p className="mt-3 text-sm text-slate-700 leading-relaxed">I use a short pump pulse to excite a sample and a delayed probe pulse to track how its optical response evolves. Changing the delay lets me resolve dynamics too fast for a detector to capture directly.</p>
              <Link to="/research#ultrafast-experiments" className="inline-block mt-4 accent-text font-bold text-sm">Explore the research →</Link>
            </article>
          </div>
        </div>
      </section>

      <section id="independent-projects" className="py-20 bg-white border-t border-slate-200 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="accent-text text-xs font-extrabold uppercase tracking-[.16em] mb-3">Independent projects</div>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 mb-8">Beyond the lab.</h2>
          <article className="dynamic-card rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-sm grid md:grid-cols-[1.15fr_1fr] items-center">
            <a href="https://demibanerjee.github.io/researchswarm/" target="_blank" rel="noopener noreferrer" aria-label="Explore the ResearchSwarm website" className="block bg-slate-50 p-4 md:p-6">
              <img src={researchSwarmPreview} alt="Illustrated ResearchSwarm website preview with spectral optical wavefields and research search interface" loading="lazy" className="w-full rounded-xl border border-slate-200 shadow-sm transition-transform duration-300 hover:scale-[1.02]" />
            </a>
            <div className="p-6 md:p-9">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="dynamic-chip text-xs font-semibold px-3 py-1 rounded-full">Founder & developer</span>
                <span className="text-xs font-medium text-slate-500 px-2 py-1">Open source · 2026–present</span>
              </div>
              <h3 className="text-3xl font-black tracking-tight text-slate-900 mb-3">ResearchSwarm</h3>
              <p className="text-slate-600 leading-relaxed mb-4">A nature-inspired discovery platform for research opportunities in optics, photonics and quantum science. Adaptive scout and forager agents explore academic sources and publicly indexed social media announcements to help surface opportunities that traditional job boards miss.</p>
              <p className="text-sm text-slate-500 mb-6">Live prototype · Candidate discovery demonstrated; vacancy verification and automated publication in development.</p>
              <div className="flex flex-wrap items-center gap-4">
                <a href="https://demibanerjee.github.io/researchswarm/" target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 rounded-full text-white font-semibold text-sm dynamic-primary">Visit project ↗</a>
                <a href="https://github.com/demibanerjee/researchswarm" target="_blank" rel="noopener noreferrer" className="accent-text text-sm font-semibold">Source code ↗</a>
              </div>
            </div>
          </article>
          <article className="dynamic-card mt-6 rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-sm grid md:grid-cols-[1.15fr_1fr] items-center">
            <a href="https://demibanerjee.github.io/optics-atlas/" target="_blank" rel="noopener noreferrer" aria-label="Explore Optics Atlas" className="block bg-[#0c0c0d] p-4 md:p-6">
              <svg viewBox="0 0 560 310" role="img" aria-label="Optics Atlas illustrated preview with gold optical wavefronts and a lens on black" className="w-full rounded-xl border border-[#665331] bg-[#0c0c0d]">
                <text x="25" y="35" fontSize="15" fill="#e6c77e" fontFamily="Roboto, Arial, sans-serif">optics atlas.</text>
                <path d="M25 48H535" stroke="#423720" />
                {Array.from({length: 11}, (_, j) => <path key={j} d={'M '+Array.from({length:81},(_,i)=> (25+i*6.35)+','+(126+(j-5)*6+Math.sin(i/8+j*.13)*18*Math.sin(i*Math.PI/80))).join(' L ')} stroke={j%3===0?'#d6b66d':'#90794e'} fill="none" strokeWidth="1" />)}
                <ellipse cx="280" cy="126" rx="15" ry="65" fill="none" stroke="#d6b66d" />
                <ellipse cx="280" cy="126" rx="5" ry="65" fill="none" stroke="#ab9059" />
                <path d="M25 126H535" stroke="#d6b66d" strokeDasharray="3 6" />
                <text x="25" y="221" fontSize="24" fill="#e6c77e" fontFamily="Roboto, Arial, sans-serif">Where light meets discovery.</text>
                <rect x="25" y="237" width="510" height="25" rx="4" fill="#171613" stroke="#423720" />
                <text x="36" y="254" fontSize="11" fill="#d2b575">Search conferences, cities, topics…</text>
                <path d="M25 280H535M25 295H535" stroke="#423720" />
              </svg>
            </a>
            <div className="p-6 md:p-9">
              <div className="flex flex-wrap gap-2 mb-4"><span className="bg-[#efe4cc] text-[#695020] text-xs font-semibold px-3 py-1 rounded-full">Personal project</span><span className="text-xs font-medium text-slate-500 px-2 py-1">Open source · 2026</span></div>
              <h3 className="text-3xl font-black tracking-tight text-slate-900 mb-3">Optics Atlas</h3>
              <p className="text-slate-600 leading-relaxed mb-4">A searchable directory of US optics, photonics, laser and quantum science conferences, bringing event dates, submission deadlines and organizer links into one place.</p>
              <p className="text-sm text-slate-500 mb-6">Initial curated 2027 directory · Animated optical line drawings · In development.</p>
              <div className="flex flex-wrap items-center gap-4"><a href="https://demibanerjee.github.io/optics-atlas/" target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 rounded-full bg-[#171613] text-[#e6c77e] font-semibold text-sm">Visit project ↗</a><a href="https://github.com/demibanerjee/optics-atlas" target="_blank" rel="noopener noreferrer" className="text-[#795d29] text-sm font-semibold">Source code ↗</a></div>
            </div>
          </article>
          <article className="dynamic-card mt-6 rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-sm grid md:grid-cols-[1.15fr_1fr] items-center">
            <a href="/simulight/index.html" className="block bg-[#efedf9] p-6" aria-label="Explore SimuLight Lab">
              <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#fbf9fd]">
                <img src="/simulight/simulight-hero.webp" alt="Pastel anime researcher and optics simulation laboratory" width={800} height={300} className="w-full h-auto block" onError={(event) => { event.currentTarget.style.display = 'none'; const fallback = event.currentTarget.nextElementSibling as HTMLElement | null; if (fallback) fallback.hidden = false; }} />
                <div hidden>{/* Original vector fallback */}<svg viewBox="0 0 560 310" role="img" aria-label="Pastel Gaussian beam wavefronts" className="w-full rounded-xl">
                <text x="25" y="36" fill="#6454b8" fontSize="15" letterSpacing="3">SIMULIGHT / LAB</text>
                <path d="M25 50H535" stroke="#d5cfee"/>
                {Array.from({length:13},(_,i)=><path key={i} d={'M25 '+(65+i*10)+' Q150 '+(65+i*10)+' 280 '+(115+i*2)+' Q410 '+(65+i*10)+' 535 '+(65+i*10)} fill="none" stroke="#6454b8" opacity=".6"/>)}
                <ellipse cx="280" cy="128" rx="10" ry="65" fill="none" stroke="#6454b8"/>
                <text x="25" y="240" fill="#45358d" fontSize="38">Explore optics.</text>
                <text x="25" y="268" fill="#565d73" fontSize="13">TUTORIALS · SIMULATIONS · CODE</text>
              </svg></div>
                <div className="px-4 py-3 border-t border-slate-800 text-slate-900"><div className="font-bold text-lg">simulight.</div><div className="text-xs text-slate-600">Tutorials · Simulations · Code</div></div>
              </div>
            </a>
            <div className="p-6 md:p-9"><div className="flex flex-wrap gap-2 mb-4"><span className="dynamic-chip text-xs font-semibold px-3 py-1 rounded-full">Personal project</span><span className="text-xs text-slate-500">2026–present</span></div>
              <h3 className="text-3xl font-black tracking-tight text-slate-900 mb-3">SimuLight Lab</h3>
              <p className="text-slate-600 leading-relaxed mb-4">An evolving computational optics playground inspired by the SimuLight design challenge. Learn the theory, run guided experiments, inspect numerical source code, and explore classical, nonlinear and quantum optics.</p>
              <p className="text-sm text-slate-500 mb-6">Four guided tutorials · Interactive plots · Browser-based numerical simulation.</p>
              <div className="flex flex-wrap items-center gap-4"><a href="/simulight/index.html" className="px-5 py-2.5 rounded-full text-white font-semibold text-sm dynamic-primary">Visit project ↗</a><a href="https://github.com/demibanerjee/demibanerjee.github.io/tree/main/public/simulight" target="_blank" rel="noopener noreferrer" className="accent-text text-sm font-semibold">Source code ↗</a></div>
            </div>
          </article>
        </div>
      </section>

      <section className="py-20 dynamic-surface border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12">
          <div>
            <div className="accent-text text-xs font-extrabold uppercase tracking-[.16em] mb-2">Latest updates</div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 mb-7">What’s moving now</h2>
            <PressTracker feed={feeds.press} status={trackerStatus} />
            <div className="space-y-4">
              {updates.map((u) => (
                <article key={u.title} className="dynamic-card bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="accent-text text-[10px] font-extrabold uppercase tracking-[.13em]">{u.tag}</div>
                  <h3 className="font-bold text-lg text-slate-900 mt-2 mb-2">{u.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{u.text}</p>
                </article>
              ))}
            </div>
          </div>

          <div>
            <div className="accent-text text-xs font-extrabold uppercase tracking-[.16em] mb-2">What I’m learning</div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 mb-7">Current curiosities</h2>
            <div className="space-y-3">
              {learning.map(([icon,title,text,state]) => (
                <div key={title} className="dynamic-card bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl dynamic-chip flex items-center justify-center font-black text-lg">{icon}</div>
                  <div className="flex-1">
                    <div className="font-bold text-sm text-slate-900">{title}</div>
                    <div className="text-xs text-slate-500 mt-1">{text}</div>
                  </div>
                  <div className="accent-text text-[10px] font-extrabold uppercase tracking-wider">{state}</div>
                </div>
              ))}
            </div>
            <Link to="/lab-notes" className="inline-block mt-7 accent-text font-semibold text-sm">Follow the lab notes →</Link>
            <ResearchTracker feed={feeds.research} status={trackerStatus} />
          </div>
        </div>
      </section>
      </div>
    </div>
  );
};
