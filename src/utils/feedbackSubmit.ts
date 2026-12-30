export const CONTACT_EMAIL = 'physicslabbd@gmail.com';
export const CONTACT_MAILTO_HREF = `mailto:${CONTACT_EMAIL}`;
export const FORMSUBMIT_AJAX_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

export interface FeedbackSubmissionInput {
  selectedExperiment: string;
  experimentLabel: string;
  senderName?: string;
  message: string;
  pageUrl: string;
  submittedAt?: Date;
}

export interface FormSubmitPayload {
  _subject: string;
  _template: 'table';
  topic: string;
  name: string;
  message: string;
  page_url: string;
  submitted_at: string;
}

export interface FeedbackSubmitResult {
  ok: boolean;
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
): FormSubmitPayload {
  const cleanName = (input.senderName ?? '').trim();
  const cleanMessage = input.message.trim();
  const cleanTopic = input.experimentLabel.trim() || 'General Suggestion / New Experiment';
  const submittedDate = input.submittedAt ?? new Date();

  return {
    _subject: buildFeedbackSubject(input.selectedExperiment, cleanTopic),
    _template: 'table',
    topic: cleanTopic,
    name: cleanName || 'Not provided',
    message: cleanMessage,
    page_url: input.pageUrl,
    submitted_at: formatSubmissionTimestamp(submittedDate),
  };
}

export function isFormSubmitAccepted(
  responseOk: boolean,
  body: unknown
): boolean {
  if (!responseOk || !body || typeof body !== 'object') {
    return false;
  }
  const success = (body as { success?: unknown }).success;
  return success === true || success === 'true';
}

export async function submitFeedback(
  input: FeedbackSubmissionInput,
  fetchImpl: typeof fetch = fetch
): Promise<FeedbackSubmitResult> {
  const payload = buildFeedbackPayload(input);

  try {
    const response = await fetchImpl(FORMSUBMIT_AJAX_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (isFormSubmitAccepted(response.ok, data)) {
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
      error:
        serverMessage
          ? `Could not send your message (${serverMessage}). Your text has been kept below—please try again or email ${CONTACT_EMAIL}.`
          : `Could not send your message right now. Your text has been kept below—please try again or email ${CONTACT_EMAIL}.`,
    };
  } catch {
    return {
      ok: false,
      error: `Network error while sending your message. Your text has been kept below—please check your connection and try again, or email ${CONTACT_EMAIL}.`,
    };
  }
}
