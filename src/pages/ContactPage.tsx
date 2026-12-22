import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Send } from 'lucide-react';
import { getReadyExperiments } from '../data/experimentsRegistry';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useAppNavigate } from '../utils/navigationContext';

export const ContactPage: React.FC = () => {
  const navigate = useAppNavigate();
  const readyExperiments = useMemo(() => getReadyExperiments(), []);

  const [selectedExperiment, setSelectedExperiment] = useState<string>('general');
  const [senderName, setSenderName] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<{
    experimentLabel: string;
    message: string;
  } | null>(null);

  const handleHomeLink = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigate('home');
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setErrorMsg('Please write at least 5 characters describing the mistake or suggestion.');
      return;
    }
    setErrorMsg(null);
    const matched = readyExperiments.find((exp) => exp.id === selectedExperiment);
    const experimentLabel = matched
      ? matched.englishName
      : 'General Suggestion / New Experiment';
    setSubmittedNote({ experimentLabel, message: trimmed });
    setMessage('');
    setSenderName('');
  };

  return (
    <div
      data-testid="contact-page"
      className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col overflow-x-clip"
    >
      <SiteHeader activeRoute="contact" />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="space-y-2 border-b border-slate-800 pb-6">
          <p className="text-xs font-mono tracking-[0.16em] text-sky-400">
            PHYSICS LAB BD · CONTACT &amp; FEEDBACK
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">
            Report a mistake or send a suggestion
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Found an error in a formula, graph, guide, or simulation? Want to request a new Honours Physics experiment? Let us know using the form below.
          </p>
        </div>

        <section
          id="feedback"
          className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-7 space-y-5 scroll-mt-24"
        >
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-50">
              Feedback &amp; Bug Report Form
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Select the experiment and briefly describe what needs fixing so we can address it quickly.
            </p>
          </div>

          {submittedNote ? (
            <div
              data-testid="feedback-submitted-banner"
              role="status"
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-emerald-200">
                    Thank you! Your feedback has been noted.
                  </p>
                  <p className="text-xs text-slate-300">
                    Topic: <span className="font-medium text-slate-100">{submittedNote.experimentLabel}</span>
                  </p>
                  <p className="text-xs text-slate-300 bg-[#0b1120] border border-slate-800 rounded px-3 py-2 mt-2">
                    {submittedNote.message}
                  </p>
                  <p className="text-[11px] text-slate-400 pt-1">
                    Note: This form currently works as a local preview; direct email delivery will be connected soon.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedNote(null)}
                className="inline-flex items-center px-4 py-2 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-200 hover:border-amber-500/50 hover:text-amber-300 transition-colors cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              data-testid="contact-feedback-form"
              className="space-y-4"
              noValidate
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="feedback-experiment"
                  className="block text-xs sm:text-sm font-medium text-slate-200"
                >
                  Which experiment or topic?
                </label>
                <select
                  id="feedback-experiment"
                  value={selectedExperiment}
                  onChange={(e) => setSelectedExperiment(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-700 bg-[#0b1120] text-sm text-slate-100 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/40"
                >
                  <option value="general">General Suggestion / New Experiment</option>
                  {readyExperiments.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.englishName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="feedback-name"
                  className="block text-xs sm:text-sm font-medium text-slate-200"
                >
                  Your name or college/university (optional)
                </label>
                <input
                  id="feedback-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="e.g., Rafi · Department of Physics"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-700 bg-[#0b1120] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/40"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="feedback-message"
                  className="block text-xs sm:text-sm font-medium text-slate-200"
                >
                  Details of the mistake or suggestion *
                </label>
                <textarea
                  id="feedback-message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Describe which step, formula, or graph has an issue, or what we should improve..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-[#0b1120] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/40"
                />
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  data-testid="feedback-validation-error"
                  className="text-xs sm:text-sm text-amber-300"
                >
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-slate-400">
                  * Preview form — direct email delivery will be added soon.
                </p>
                <button
                  type="submit"
                  data-testid="feedback-submit-btn"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Send Feedback</span>
                </button>
              </div>
            </form>
          )}
        </section>

        <div>
          <a
            href="/"
            onClick={handleHomeLink}
            data-testid="contact-back-home"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 font-medium text-sm hover:border-amber-500/50 hover:text-amber-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </a>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};

export default ContactPage;
