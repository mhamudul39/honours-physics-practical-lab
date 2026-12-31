export const CONTACT_EMAIL = 'physicslabbd@gmail.com';
export const CONTACT_MAILTO_HREF = `mailto:${CONTACT_EMAIL}`;
export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
export const WEB3FORMS_ACCESS_KEY = 'c69bd844-4f4e-4b66-9f59-08af0e7546da';
export const WEB3FORMS_FROM_NAME = 'Physics Lab BD Feedback';
export const FEEDBACK_SLOW_NOTICE_MS = 5_000;
export const FEEDBACK_TIMEOUT_MS = 30_000;
export const FEEDBACK_SLOW_NOTICE_TEXT =
  'Still sending... this can take a little while, please keep this page open.';
export const FEEDBACK_TIMEOUT_MESSAGE =
  'This is taking longer than usual. Your text has been kept above—please try again in a moment, or email us directly at physicslabbd@gmail.com.';

export interface FeedbackSubmissionInput {
  selectedExperiment: string;
  experimentLabel: string;
  senderName?: string;
  message: string;
  pageUrl: string;
  submittedAt?: Date;
}

export interface Web3FormsPayload {
  access_key: string;
  subject: string;
  from_name: string;
  topic: string;
  name: string;
  message: string;
  page_url: string;
  submitted_at: string;
}

export interface FeedbackSubmitResult {
  ok: boolean;
  timedOut?: boolean;
  error?: string;
}

export function buildFeedbackSubject(
  selectedExperiment: string,
  experimentLabel: string
): string {
  if (selectedExperiment === 'general') {
    return 'Physics Lab BD - Feedback';
  }
  const cleanLabel = experimentLabel.trim();
  return cleanLabel
    ? `Physics Lab BD - Bug Report - ${cleanLabel}`
    : 'Physics Lab BD - Bug Report';
}

export function buildFeedbackMailtoHref(input: {
  selectedExperiment: string;
  experimentLabel: string;
  senderName?: string;
  message: string;
}): string {
  const cleanTopic = input.experimentLabel.trim() || 'General Suggestion / New Experiment';
  const subject = buildFeedbackSubject(input.selectedExperiment, cleanTopic);
  const cleanName = (input.senderName ?? '').trim();
  const cleanMessage = input.message.trim();

  const bodyLines = [`Topic: ${cleanTopic}`];
  if (cleanName) {
    bodyLines.push(`Name: ${cleanName}`);
  }
  if (cleanMessage) {
    bodyLines.push('', cleanMessage);
  }
  const body = bodyLines.join('\n');

  return `${CONTACT_MAILTO_HREF}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function formatSubmissionTimestamp(date: Date = new Date()): string {
  const localFormatted = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    hour12: false,
  }).format(date);
  return `${localFormatted} (${date.toISOString()})`;
}

export function buildFeedbackPayload(
  input: FeedbackSubmissionInput
): Web3FormsPayload {
  const cleanName = (input.senderName ?? '').trim();
  const cleanMessage = input.message.trim();
  const cleanTopic = input.experimentLabel.trim() || 'General Suggestion / New Experiment';
  const submittedDate = input.submittedAt ?? new Date();

  return {
    access_key: WEB3FORMS_ACCESS_KEY,
    subject: `Physics Lab BD - Bug Report - ${cleanTopic}`,
    from_name: WEB3FORMS_FROM_NAME,
    topic: cleanTopic,
    name: cleanName || 'Not provided',
    message: cleanMessage,
    page_url: input.pageUrl,
    submitted_at: formatSubmissionTimestamp(submittedDate),
  };
}

export function isWeb3FormsAccepted(
  responseOk: boolean,
  body: unknown
): boolean {
  if (!responseOk || !body || typeof body !== 'object') {
    return false;
  }
  return (body as { success?: unknown }).success === true;
}

export async function submitFeedback(
  input: FeedbackSubmissionInput,
  fetchImpl?: typeof fetch,
  timeoutMs: number = FEEDBACK_TIMEOUT_MS
): Promise<FeedbackSubmitResult> {
  const payload = buildFeedbackPayload(input);
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const requestInit: RequestInit = {
    method: 'POST',
    mode: 'cors',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal: controller.signal,
  };

  try {
    const response = fetchImpl
      ? await fetchImpl(WEB3FORMS_ENDPOINT, requestInit)
      : await globalThis.fetch(WEB3FORMS_ENDPOINT, requestInit);

    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (isWeb3FormsAccepted(response.ok, data)) {
      return { ok: true };
    }

    const serverMessage =
      data &&
      typeof data === 'object' &&
      typeof (data as { message?: unknown }).message === 'string' &&
      (data as { message: string }).message.trim().length > 0
        ? (data as { message: string }).message.trim()
        : null;

    return {
      ok: false,
      error: serverMessage
        ? `Could not send your message (${serverMessage}). Your text has been kept above—please try again or email ${CONTACT_EMAIL}.`
        : !response.ok
          ? `Could not send your message (HTTP ${response.status}). Your text has been kept above—please try again or email ${CONTACT_EMAIL}.`
          : `Could not send your message right now. Your text has been kept above—please try again or email ${CONTACT_EMAIL}.`,
    };
  } catch (err) {
    const isAbortError =
      timedOut ||
      (err instanceof DOMException && err.name === 'AbortError') ||
      (Boolean(err) &&
        typeof err === 'object' &&
        (err as { name?: unknown }).name === 'AbortError');

    if (isAbortError) {
      return {
        ok: false,
        timedOut: true,
        error: FEEDBACK_TIMEOUT_MESSAGE,
      };
    }

    return {
      ok: false,
      error: `Network error while sending your message. Your text has been kept above—please check your connection and try again, or email ${CONTACT_EMAIL}.`,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
