import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTACT_EMAIL,
  CONTACT_MAILTO_HREF,
  FEEDBACK_SLOW_NOTICE_MS,
  FEEDBACK_SLOW_NOTICE_TEXT,
  FEEDBACK_TIMEOUT_MESSAGE,
  FEEDBACK_TIMEOUT_MS,
  FORMSUBMIT_AJAX_ENDPOINT,
  buildFeedbackMailtoHref,
  buildFeedbackPayload,
  buildFeedbackSubject,
  isFormSubmitAccepted,
  submitFeedback,
} from './feedbackSubmit';

test('constants target physicslabbd@gmail.com, FormSubmit AJAX endpoint, and 5s/90s timing thresholds', () => {
  assert.equal(CONTACT_EMAIL, 'physicslabbd@gmail.com');
  assert.equal(CONTACT_MAILTO_HREF, 'mailto:physicslabbd@gmail.com');
  assert.equal(
    FORMSUBMIT_AJAX_ENDPOINT,
    'https://formsubmit.co/ajax/physicslabbd@gmail.com'
  );
  assert.equal(FEEDBACK_SLOW_NOTICE_MS, 5000);
  assert.equal(FEEDBACK_TIMEOUT_MS, 90000);
  assert.equal(
    FEEDBACK_SLOW_NOTICE_TEXT,
    'Still sending... this can take a little while, please keep this page open.'
  );
  assert.equal(
    FEEDBACK_TIMEOUT_MESSAGE,
    'This is taking longer than usual. Your message may still arrive. Please wait a minute before trying again, or email us directly at physicslabbd@gmail.com.'
  );
});

test('buildFeedbackSubject selects Feedback for general topic and Bug Report for specific experiments', () => {
  assert.equal(
    buildFeedbackSubject('general', 'General Suggestion / New Experiment'),
    'Physics Lab BD - Feedback'
  );
  assert.equal(
    buildFeedbackSubject('digital-logic-families', 'Digital Logic Families'),
    'Physics Lab BD - Bug Report - Digital Logic Families'
  );
});

test('buildFeedbackPayload includes topic, message, page_url, submitted_at, name, and subject without _captcha', () => {
  const fixedDate = new Date('2026-12-30T09:15:00.000Z');
  const payload = buildFeedbackPayload({
    selectedExperiment: 'ic-555-timer',
    experimentLabel: 'IC 555 Timer (Astable & Monostable)',
    senderName: '  Rafi · DU  ',
    message: '  Duty cycle label has a typo in step 3.  ',
    pageUrl: 'https://physicslabbd.example/contact#feedback',
    submittedAt: fixedDate,
  });

  assert.equal(
    payload._subject,
    'Physics Lab BD - Bug Report - IC 555 Timer (Astable & Monostable)'
  );
  assert.equal(payload._template, 'table');
  assert.equal('_captcha' in payload, false);
  assert.equal(payload.topic, 'IC 555 Timer (Astable & Monostable)');
  assert.equal(payload.name, 'Rafi · DU');
  assert.equal(payload.message, 'Duty cycle label has a typo in step 3.');
  assert.equal(payload.page_url, 'https://physicslabbd.example/contact#feedback');
  assert.ok(payload.submitted_at.includes('2026-12-30T09:15:00.000Z'));
});

test('buildFeedbackMailtoHref prefills subject and body with topic and typed message', () => {
  const href = buildFeedbackMailtoHref({
    selectedExperiment: 'magnetoresistance',
    experimentLabel: 'Magnetoresistance',
    senderName: 'Nadia',
    message: 'Graph tick label overlaps at 0.6 T.',
  });

  assert.ok(href.startsWith('mailto:physicslabbd@gmail.com?subject='));
  const query = href.slice('mailto:physicslabbd@gmail.com?'.length);
  const parts = Object.fromEntries(
    query.split('&').map((kv) => {
      const [k, v = ''] = kv.split('=');
      return [k, decodeURIComponent(v)];
    })
  );
  assert.equal(parts.subject, 'Physics Lab BD - Bug Report - Magnetoresistance');
  assert.ok(parts.body.includes('Topic: Magnetoresistance'));
  assert.ok(parts.body.includes('Name: Nadia'));
  assert.ok(parts.body.includes('Graph tick label overlaps at 0.6 T.'));
  assert.ok(!href.includes('+'), 'mailto href should encode spaces as %20 instead of +');
});

test('isFormSubmitAccepted returns true only when HTTP ok and FormSubmit success is true/"true"', () => {
  assert.equal(isFormSubmitAccepted(true, { success: 'true' }), true);
  assert.equal(isFormSubmitAccepted(true, { success: true }), true);
  assert.equal(isFormSubmitAccepted(true, { success: 'false' }), false);
  assert.equal(isFormSubmitAccepted(true, { success: false }), false);
  assert.equal(isFormSubmitAccepted(true, {}), false);
  assert.equal(isFormSubmitAccepted(false, { success: 'true' }), false);
  assert.equal(isFormSubmitAccepted(true, null), false);
});

test('submitFeedback POSTs exact JSON without _captcha and handles acceptance, rejection, timeout abort, and network failure', async () => {
  let capturedUrl = '';
  let capturedInit: RequestInit | undefined;

  const acceptedFetch: typeof fetch = async (input, init) => {
    capturedUrl = String(input);
    capturedInit = init;
    return new Response(
      JSON.stringify({ success: 'true', message: 'The form was submitted successfully.' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const okRes = await submitFeedback(
    {
      selectedExperiment: 'general',
      experimentLabel: 'General Suggestion / New Experiment',
      message: 'Please add Hall Effect experiment.',
      pageUrl: 'http://localhost:3000/contact',
      submittedAt: new Date('2026-12-30T09:20:00.000Z'),
    },
    acceptedFetch
  );

  assert.equal(okRes.ok, true);
  assert.equal(capturedUrl, FORMSUBMIT_AJAX_ENDPOINT);
  assert.equal(capturedInit?.method, 'POST');
  assert.deepEqual(capturedInit?.headers, {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  });
  assert.ok(capturedInit?.signal instanceof AbortSignal);
  const parsedBody = JSON.parse(String(capturedInit?.body));
  assert.equal(parsedBody._subject, 'Physics Lab BD - Feedback');
  assert.equal('_captcha' in parsedBody, false);
  assert.equal(parsedBody.topic, 'General Suggestion / New Experiment');
  assert.equal(parsedBody.message, 'Please add Hall Effect experiment.');
  assert.equal(parsedBody.page_url, 'http://localhost:3000/contact');
  assert.ok(parsedBody.submitted_at.includes('2026-12-30T09:20:00.000Z'));

  const rejectedFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({ success: 'false', message: 'Submission blocked' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  const rejectedRes = await submitFeedback(
    {
      selectedExperiment: 'general',
      experimentLabel: 'General Suggestion / New Experiment',
      message: 'Testing rejection handling.',
      pageUrl: 'http://localhost:3000/contact',
    },
    rejectedFetch
  );
  assert.equal(rejectedRes.ok, false);
  assert.ok(rejectedRes.error?.includes('Submission blocked'));

  let abortFired = false;
  const hangingFetch: typeof fetch = (_input, init) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        abortFired = true;
        reject(new DOMException('The operation was aborted.', 'AbortError'));
      });
    });

  const timeoutRes = await submitFeedback(
    {
      selectedExperiment: 'general',
      experimentLabel: 'General Suggestion / New Experiment',
      message: 'Testing 60s abort timeout.',
      pageUrl: 'http://localhost:3000/contact',
    },
    hangingFetch,
    40
  );
  assert.equal(abortFired, true);
  assert.equal(timeoutRes.ok, false);
  assert.equal(timeoutRes.timedOut, true);
  assert.equal(timeoutRes.error, FEEDBACK_TIMEOUT_MESSAGE);

  const networkFailFetch: typeof fetch = async () => {
    throw new TypeError('Failed to fetch');
  };

  const networkRes = await submitFeedback(
    {
      selectedExperiment: 'general',
      experimentLabel: 'General Suggestion / New Experiment',
      message: 'Testing offline error.',
      pageUrl: 'http://localhost:3000/contact',
    },
    networkFailFetch
  );
  assert.equal(networkRes.ok, false);
  assert.ok(networkRes.error?.includes(CONTACT_EMAIL));
});
