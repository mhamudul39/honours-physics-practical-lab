import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { getReadyExperiments } from '../data/experimentsRegistry';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import {
  CONTACT_EMAIL,
  CONTACT_MAILTO_HREF,
  FEEDBACK_SLOW_NOTICE_MS,
  FEEDBACK_SLOW_NOTICE_TEXT,
  buildFeedbackMailtoHref,
  submitFeedback,
} from '../utils/feedbackSubmit';
import { useAppNavigate } from '../utils/navigationContext';

export const ContactPage: React.FC = () => {
  const navigate = useAppNavigate();
  const readyExperiments = useMemo(() => getReadyExperiments(), []);
  const submittingRef = useRef<boolean>(false);
  const slowNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [selectedExperiment, setSelectedExperiment] = useState<string>('general');
  const [senderName, setSenderName] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSlowSending, setIsSlowSending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<{
    experimentLabel: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (slowNoticeTimerRef.current !== null) {
        clearTimeout(slowNoticeTimerRef.current);
        slowNoticeTimerRef.current = null;
      }
    };
  }, []);

  const currentExperimentLabel = useMemo(() => {
    const matched = readyExperiments.find((exp) => exp.id === selectedExperiment);
    return matched ? matched.englishName : 'General Suggestion / New Experiment';
  }, [readyExperiments, selectedExperiment]);

  const fallbackMailtoHref = useMemo(
    () =>
      buildFeedbackMailtoHref({
        selectedExperiment,
        experimentLabel: currentExperimentLabel,
        senderName,
        message,
      }),
    [selectedExperiment, currentExperimentLabel, senderName, message]
  );

  const handleHomeLink = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigate('home');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) {
      return;
    }

    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setErrorMsg('Please write at least 5 characters describing the mistake or suggestion.');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setIsSlowSending(false);
    setErrorMsg(null);

    if (slowNoticeTimerRef.current !== null) {
      clearTimeout(slowNoticeTimerRef.current);
    }
    slowNoticeTimerRef.current = setTimeout(() => {
      setIsSlowSending(true);
    }, FEEDBACK_SLOW_NOTICE_MS);

    const experimentLabel = currentExperimentLabel;

    try {
      const result = await submitFeedback({
        selectedExperiment,
        experimentLabel,
        senderName,
        message: trimmed,
        pageUrl: typeof window !== 'undefined' ? window.location.href : '',
        submittedAt: new Date(),
      });

      if (result.ok) {
        setSubmittedNote({ experimentLabel, message: trimmed });
        setMessage('');
        setSenderName('');
      } else {
        setErrorMsg(
          result.error ??
            `Could not send your message right now. Your text has been kept above—please try again or email ${CONTACT_EMAIL}.`
        );
      }
    } finally {
      if (slowNoticeTimerRef.current !== null) {
        clearTimeout(slowNoticeTimerRef.current);
        slowNoticeTimerRef.current = null;
      }
      submittingRef.current = false;
      setIsSubmitting(false);
      setIsSlowSending(false);
    }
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
          <p className="text-xs sm:text-sm text-slate-300 flex flex-wrap items-center gap-1.5 pt-1">
            <Mail className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>Or email us directly at</span>
            <a
              href={CONTACT_MAILTO_HREF}
              data-testid="contact-email-link"
              className="font-medium text-amber-300 hover:text-amber-200 underline underline-offset-4 transition-colors break-all"
            >
              {CONTACT_EMAIL}
            </a>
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
                    Thank you! Your feedback has been sent.
                  </p>
                  <p className="text-xs text-slate-300">
                    Topic: <span className="font-medium text-slate-100">{submittedNote.experimentLabel}</span>
                  </p>
                  <p className="text-xs text-slate-300 bg-[#0b1120] border border-slate-800 rounded px-3 py-2 mt-2">
                    {submittedNote.message}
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
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-700 bg-[#0b1120] text-sm text-slate-100 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/40 disabled:opacity-60"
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
                  disabled={isSubmitting}
                  placeholder="e.g., Rafi · Department of Physics"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-700 bg-[#0b1120] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/40 disabled:opacity-60"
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
                  disabled={isSubmitting}
                  placeholder="Describe which step, formula, or graph has an issue, or what we should improve..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-[#0b1120] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/40 disabled:opacity-60"
                />
              </div>

              {isSubmitting && (
                <p
                  role="status"
                  aria-live="polite"
                  data-testid="feedback-sending-status"
                  className="text-xs sm:text-sm text-sky-300"
                >
                  {isSlowSending ? FEEDBACK_SLOW_NOTICE_TEXT : 'Sending...'}
                </p>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  data-testid="feedback-validation-error"
                  className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 space-y-2"
                >
                  <p>{errorMsg}</p>
                  <a
                    href={fallbackMailtoHref}
                    data-testid="feedback-error-mailto"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-100 underline underline-offset-4"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Open prefilled email to {CONTACT_EMAIL}</span>
                  </a>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-slate-400">
                  * Required field
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="feedback-submit-btn"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Send Feedback</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          <p className="text-xs sm:text-sm text-slate-400 border-t border-slate-800 pt-4">
            Or email us directly:{' '}
            <a
              href={fallbackMailtoHref}
              data-testid="feedback-mailto-fallback"
              className="font-medium text-amber-300 hover:text-amber-200 underline underline-offset-4 transition-colors break-all"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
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
