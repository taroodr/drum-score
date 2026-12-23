// Inline GA4 bootstrap shared by both layouts.
//
// It also tags visits that arrive from AI assistants (ChatGPT, Perplexity,
// Gemini, Copilot, Claude, ...): their referrer or utm_source is matched
// against a list of known hosts, and the landing hit carries `ai_source`
// (e.g. "chatgpt.com"). An `ai_referral` event is sent once per session.
// Register `ai_source` as an event-scoped custom dimension in GA4 to report on it.
const AI_SOURCES = [
  "chatgpt.com",
  "chat.openai.com",
  "openai.com",
  "perplexity.ai",
  "gemini.google.com",
  "bard.google.com",
  "copilot.microsoft.com",
  "bing.com/chat",
  "claude.ai",
  "you.com",
  "phind.com",
  "poe.com",
  "deepseek.com",
  "meta.ai",
  "grok.com",
  "mistral.ai",
];

// utm_source values AI assistants add to links they cite (exact match only).
const AI_UTM_SOURCES = [
  "chatgpt.com",
  "chatgpt",
  "openai",
  "perplexity",
  "perplexity.ai",
  "copilot",
  "copilot.com",
  "gemini",
  "claude",
  "claude.ai",
];

export const GA_ID = "G-ZH793J5EM6";

export const gtagInitScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
(function () {
  var aiSource = '';
  try {
    var hosts = ${JSON.stringify(AI_SOURCES)};
    var utm = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase();
    var ref = '';
    if (document.referrer) {
      var r = new URL(document.referrer);
      if (r.hostname !== location.hostname) ref = (r.hostname + r.pathname).toLowerCase();
    }
    if (${JSON.stringify(AI_UTM_SOURCES)}.indexOf(utm) !== -1) aiSource = utm;
    for (var i = 0; i < hosts.length && !aiSource && ref; i++) {
      var h = hosts[i];
      if (ref.indexOf(h) === 0 || ref.indexOf('.' + h) !== -1) aiSource = h;
    }
  } catch (e) {}
  if (aiSource) {
    gtag('config', '${GA_ID}', { ai_source: aiSource });
    try {
      if (!sessionStorage.getItem('ai_referral_sent')) {
        sessionStorage.setItem('ai_referral_sent', '1');
        gtag('event', 'ai_referral', { ai_source: aiSource, landing_page: location.pathname });
      }
    } catch (e) {}
  } else {
    gtag('config', '${GA_ID}');
  }
})();
`;
