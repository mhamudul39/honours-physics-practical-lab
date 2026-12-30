import React from 'react';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useAppNavigate } from '../utils/navigationContext';

const STEP_BY_STEP_ITEMS = [
  {
    step: '1',
    title: 'Choose an experiment',
    detail:
      'Browse the course-wise list on the home page or use the search bar to open your required practical.',
  },
  {
    step: '2',
    title: 'Read the Instrument Guide and Step-by-Step Guide',
    detail:
      'Every page starts with clear explanations of each apparatus part. Click any part card to highlight it directly on the diagram.',
  },
  {
    step: '3',
    title: 'Run the simulation and take readings',
    detail:
      'Adjust sliders, switches, and the stopwatch just like in a real lab, then click Add Reading once you find the balance or observation point.',
  },
  {
    step: '4',
    title: 'Review the Data Table, Graph, and Calculation',
    detail:
      'Once you record at least 3 valid readings, the graph, step-by-step calculation, and final result with percentage error update automatically.',
  },
  {
    step: '5',
    title: 'Practice Viva and download your PDF report',
    detail:
      'Test yourself with the Viva Q&A cards before exams, and click Download PDF Report to save a clean A4 lab report straight to your device.',
  },
];

export const AboutPage: React.FC = () => {
  const navigate = useAppNavigate();

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: 'home' | 'contact'
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigate(target);
  };

  return (
    <div
      data-testid="about-page"
      className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col overflow-x-clip"
    >
      <SiteHeader activeRoute="about" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="space-y-2 border-b border-slate-800 pb-6">
          <p className="text-xs font-mono tracking-[0.16em] text-sky-400">
            PHYSICS LAB BD · ABOUT
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">
            About Honours Physics Practical Lab
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            An interactive virtual physics laboratory built for university Honours students in Bangladesh to practice instruments, take real readings, plot graphs, and prepare for exams.
          </p>
        </div>

        {/* 1. What this lab is */}
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-semibold text-slate-50">
            What is this lab?
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
            Honours Physics Practical Lab (Physics Lab BD) is a free interactive web laboratory modeled on real undergraduate lab apparatus. Instead of memorizing answers, you learn each instrument part, take accurate measurements, inspect zoomed graphs, follow step-by-step calculations, and prepare for viva exams in clear, simple English.
          </p>
        </section>

        {/* 2. Who it is for */}
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-semibold text-slate-50">
            Who is it for?
          </h2>
          <ul className="list-disc list-inside space-y-2 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
            <li>B.Sc. (Honours) Physics students across National University, public, and private universities in Bangladesh.</li>
            <li>Students who want to practice instrument handling and reading methods before entering the physical lab.</li>
            <li>Students revising formulas, graphs, calculations, and lab report structure before practical exams and viva.</li>
            <li>Teachers and lab demonstrators looking for a quick visual way to explain apparatus in class.</li>
          </ul>
        </section>

        {/* 3. How to use step by step */}
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-50">
            How to use an experiment step by step
          </h2>
          <ol className="space-y-3.5">
            {STEP_BY_STEP_ITEMS.map((item) => (
              <li
                key={item.step}
                className="flex items-start gap-3.5 rounded-lg border border-slate-800/90 bg-[#0b1120] p-3.5 sm:p-4"
              >
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-amber-500/15 border border-amber-500/35 text-amber-300 font-semibold text-sm shrink-0">
                  {item.step}
                </span>
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-[15px] font-semibold text-slate-100">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 4. Local browser storage */}
        <section className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-5 sm:p-6 space-y-2.5">
          <h2 className="text-lg font-semibold text-sky-200">
            Your readings stay saved in your browser
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
            No account or login is needed. Every reading and setting you record is automatically saved in your browser’s local storage. Even if you reload the page or return later, your readings stay right where you left them until you click Clear.
          </p>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href="/"
            onClick={(e) => handleLink(e, 'home')}
            data-testid="about-back-home"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Browse All Experiments</span>
          </a>
          <a
            href="/contact"
            onClick={(e) => handleLink(e, 'contact')}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 font-medium text-sm hover:border-amber-500/50 hover:text-amber-300 transition-colors"
          >
            <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Contact &amp; Feedback</span>
          </a>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};

export default AboutPage;
