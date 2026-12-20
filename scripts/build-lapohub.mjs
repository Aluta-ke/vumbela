import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas } from "@napi-rs/canvas";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://vumbela.com";
const REG = "https://www.lofthela.com/user/register.php?ref=Workfromhome";
const WA = "https://whatsapp.com/channel/0029Vb8jB9MDeONAReHy3L1d";
const EMAIL = "vumbela2@gmail.com";

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function current(pathname, href) {
  if (href === "/") return pathname === "/" ? ' aria-current="page"' : "";
  return pathname === href || pathname.startsWith(href) ? ' aria-current="page"' : "";
}

function shell({ title, description, pathname, body, noindex = false }) {
  const canonical = SITE + (pathname === "/" ? "/" : pathname);
  const websiteSchema = pathname === "/"
    ? `<script type="application/ld+json">
{"@context":"https://schema.org","@type":"WebSite","name":"Vumbela","alternateName":"Vumbela International","url":"https://vumbela.com/"}
</script>
`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? "noindex, follow" : "index, follow"}">
<meta name="author" content="Vumbela">
<meta name="theme-color" content="#1c2433">
<meta name="application-name" content="Vumbela">
<link rel="canonical" href="${canonical}">
<meta property="og:site_name" content="Vumbela">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/assets/og-vumbela.png">
<meta property="og:image:alt" content="Vumbela — international communication and digital learning">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/assets/og-vumbela.png">
${websiteSchema}
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<link rel="icon" type="image/png" sizes="512x512" href="/favicon-512.png">
<link rel="apple-touch-icon" href="/favicon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,500;0,8..60,600;1,8..60,500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/lapo.css?v=34">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <a class="brand" href="/"><img src="/assets/logo.svg" alt="" width="40" height="40"><span class="brand-text"><strong>Vumbela</strong><em>Connect. Learn. Earn.</em></span></a>
  <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav">Menu</button>
  <nav class="nav" id="site-nav" data-nav>
    <p class="menu-label">Activities</p>
    ${activities.map(([title, , href]) => `<a href="${href}"${current(pathname, href)}>${esc(title)}</a>`).join("")}
    <a class="btn btn-wa menu-contact" href="${WA}" target="_blank" rel="noopener noreferrer">Contact Us</a>
  </nav>
</header>
<main id="main">${body}</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <strong>Vumbela</strong>
      <p class="fine">International communication, language exchange, digital learning, and interactive activities.</p>
      <p class="fine">The welcome bonus is a promotion. It is added to your active account wallet and credited for active users immediately after activation.</p>
      <p class="fine">Prize-wheel photograph by Kari, <a href="https://commons.wikimedia.org/wiki/File:Wheel_of_Fortune_Cyclone_Arcade_Game.jpg">CC BY 2.0</a>.</p>
    </div>
    <div>
      <strong>Explore</strong>
      <div class="link-list">
        <a href="/chat/country/">Chat with foreigners</a>
        <a href="/activities/">Activities</a>
        <a href="/bonus/">Welcome bonus</a>
        <a href="/referrals/">Referral link</a>
        <a href="/about/">About</a>
        <a href="/terms/">Terms</a>
        <a href="/privacy/">Privacy</a>
      </div>
    </div>
    <div>
      <strong>Support</strong>
      <div class="link-list">
        <a href="${WA}" target="_blank" rel="noopener noreferrer">Contact Us</a>
        <a href="${WA}" target="_blank" rel="noopener noreferrer">Join WhatsApp Channel</a>
        <a href="mailto:${EMAIL}">Email Support</a>
      </div>
    </div>
  </div>
  <div class="wrap fine" style="margin-top:18px">© 2026 Vumbela · <a href="${SITE}/">vumbela.com</a></div>
</footer>
<script src="/assets/lapo.js?v=23" defer></script>
<script src="/pwa-install.js?v=4" defer></script>
</body>
</html>`;
}

const activities = [
  ["Chat with foreigners", "Open a conversation with people in other countries.", "/chat/country/", "activity-chat.jpg", "Active"],
  ["Spin and win", "Spin the wheel and collect an activity reward.", "/spin/", "activity-spin.jpg", "Active"],
  ["Marketplace", "Browse study items, descriptions, and prices.", "/marketplace/", "activity-market.jpg", "Active"],
  ["Teach local languages", "Swahili, Luganda, and other African languages.", "/languages/", "activity-languages.jpg", "Active"],
  ["TikTok activities", "Short creative tasks with clear instructions.", "/tiktok/", "activity-video.jpg", "Active"],
  ["Practice trivia", "Answer questions and keep your score.", "/trivia/", "activity-trivia.jpg", "Active"],
  ["Music listening", "Play original pieces in the listening room.", "/music/", "activity-music.jpg", "Active"],
  ["AI-powered lessons", "Beginner lessons on tools, prompts, and productivity.", "/ai-lessons/", "activity-ailessons.jpg", "Active"]
];

function startLink() {
  return `<a class="btn btn-gold start-btn" href="${REG}" target="_blank" rel="noopener noreferrer">Start</a>`;
}

function activityCards(featured) {
  return activities.map(([title, text, href, image, label], index) => {
    const cls = index === 0 && featured ? "card feature-card" : "card";
    const frame = image === "activity-spin.jpg" ? " card-photo-spin" : "";
    const start = href === "/chat/country/"
      ? `<a class="btn btn-gold start-btn" href="/chat/country/">Start Chat</a>`
      : startLink();
    return `<article class="${cls}"><a class="card-link" href="${href}"><img class="card-photo${frame}" src="/assets/activities/${image}" alt=""><div class="icon-row"><span class="pill pill-live">Active</span></div><h3>${title}</h3><p class="muted">${text}</p><p class="meta" style="margin-top:auto">${label}</p></a>${start}</article>`;
  }).join("");
}

function countryChip(code, name) {
  return `<li><img src="/assets/flags/${code}.svg" alt="" width="28" height="20"> ${name}</li>`;
}

function activeCountries() {
  const east = [["ug", "Uganda"], ["ke", "Kenya"], ["tz", "Tanzania"], ["rw", "Rwanda"], ["bi", "Burundi"], ["ss", "South Sudan"], ["so", "Somalia"], ["cd", "DR Congo"], ["et", "Ethiopia"], ["er", "Eritrea"], ["dj", "Djibouti"]];
  const other = [["zm", "Zambia"], ["bw", "Botswana"], ["ng", "Nigeria"], ["gh", "Ghana"], ["cm", "Cameroon"]];
  return `<div class="active-countries">
      <h3>Countries where it's active</h3>
      <div class="country-group">
        <p class="kicker">East Africa</p>
        <ul class="country-list">${east.map(([code, name]) => countryChip(code, name)).join("")}</ul>
      </div>
      <div class="country-group">
        <p class="kicker">Other countries</p>
        <ul class="country-list">${other.map(([code, name]) => countryChip(code, name)).join("")}<li>99+ others</li></ul>
      </div>
    </div>`;
}

const articles = [
  {
    slug: "respectful-conversations",
    title: "How to start a respectful conversation across countries",
    category: "Communication",
    description: "A short guide to introductions, listening, and boundaries in international chat.",
    paragraphs: [
      "A good conversation usually starts smaller than people expect. Say who you are, mention one ordinary detail from your day, and leave room for the other person to answer. A greeting that assumes friendship too quickly can feel confusing, especially when you do not share a language or a city.",
      "Ask questions that a stranger can answer comfortably: food, weather, study, music, or a festival. Avoid questions about money, home address, identification documents, or romantic plans. If someone asks you for a payment, a code, or a private photo, stop and use the account tools on the registration platform rather than continuing in the chat.",
      "Language mistakes are part of exchange. Repeat a word you did not catch, or type it slowly. Short sentences travel better than long speeches. If you are practicing Swahili, Luganda, or another language, agree on that before the chat so both people know it is practice.",
      "End clearly. Thank the person, say you are leaving, and do not promise a meeting or a payment you cannot keep. Vumbela does not match people inside this website. Conversation access, if it is available to you, opens from your registered account."
    ]
  },
  {
    slug: "practice-a-language",
    title: "Practice a language for fifteen minutes",
    category: "Language exchange",
    description: "A simple daily routine for Swahili, Luganda, and other languages you are learning.",
    paragraphs: [
      "Fifteen quiet minutes can be enough. Spend three minutes reading yesterday’s phrases aloud. Spend five minutes writing four new sentences about your real day. Spend the last minutes saying them without looking.",
      "Use phrases you can check. For Swahili, “Jina langu ni…” means “My name is…” and “Asante” means “Thank you.” For Luganda, “Oli otya?” means “How are you?” and “Webale” means “Thank you.” Stop when you are unsure rather than inventing a sentence.",
      "Keep a small notebook with three columns: the phrase, the meaning, and a sentence of your own. Review only the phrases you missed. This is more useful than collecting a long list you never say.",
      "A teacher connection is not live on Vumbela yet. Until it is, use these public lesson notes and, if you want conversation practice, open a chat account through the official registration page."
    ]
  },
  {
    slug: "creative-learning",
    title: "Creative habits for digital learning",
    category: "Digital learning",
    description: "Ways to stay with an online lesson without turning it into a race.",
    paragraphs: [
      "Choose one lesson and finish it before opening another tab. Write a single sentence at the end: what you can now do that you could not do at the start. That sentence is your progress note.",
      "Creative work needs a limit. A sketch, a short recording, or a five-line explanation is complete when it communicates one idea. Longer is not automatically better.",
      "Turn off alerts for the length of the lesson. If you stop, mark the lesson incomplete. Vumbela course checkboxes are stored in this browser so you can return, and they are not a certificate.",
      "Share work only when you are comfortable. Do not post another person’s chat, photo, or voice note. Creative exchange still needs permission."
    ]
  },
  {
    slug: "reading-with-focus",
    title: "Reading an online article with focus",
    category: "Online education",
    description: "How to use the Vumbela reading view and keep a honest progress mark.",
    paragraphs: [
      "Read the title and the first paragraph before you decide the article is for you. If it is not, leave it. Attention is a limited tool.",
      "The progress bar on a Vumbela article follows how far the text has moved through the screen. It is saved in this browser. It does not mean a teacher reviewed your reading, and it does not pay a reward.",
      "When you finish, write one question the article did not answer. That question is a better memory aid than highlighting every line.",
      "Come back a day later and try to explain the article without opening it. What you can still say is what you actually learned."
    ]
  }
];

const courses = [
  {
    slug: "communication",
    title: "International communication basics",
    category: "Communication",
    description: "Four short lessons on greetings, clarity, safety, and closing a conversation.",
    lessons: [
      ["Greetings", "Use your name, your country, and one simple question. Let the other person choose how much to share."],
      ["Clarity", "Prefer short sentences. If you switch languages, say so. Ask for the spelling of a word you want to keep."],
      ["Safety", "Do not send passwords, payout details, or private documents in a chat. Report pressure inside the registered account, not by moving to a private number."],
      ["Closing", "Thank the person and say goodbye. A clear ending is part of a respectful exchange."]
    ]
  },
  {
    slug: "digital-skills",
    title: "Digital learning habits",
    category: "Online education",
    description: "Four lessons on planning study time, notes, reviews, and honest progress.",
    lessons: [
      ["A small plan", "Pick a start time and one lesson. Protect that block from extra tabs."],
      ["Notes", "Write what you will use tomorrow, not everything you saw."],
      ["Review", "The next day, recall the lesson before you reread it."],
      ["Progress", "Mark a lesson complete only after you can explain it. The mark stays on this device."]
    ]
  }
];

const products = [
  ["study-journal", "Language study journal", "Notes", "USD 8", "journal.png", "A notebook for phrase practice, with space for meanings and your own sentences."],
  ["practice-headset", "Practice headset", "Audio", "USD 18", "headset.png", "A headset for listening back to pronunciations and music lessons."],
  ["desk-lamp", "Reading lamp", "Study", "USD 14", "lamp.png", "A small lamp for evening reading and course work."],
  ["phrase-cards", "Phrase cards", "Notes", "USD 6", "cards.png", "Cards for Swahili and Luganda greetings you can review each day."],
  ["phone-accessories", "Phone Accessories", "Accessories", "$5", "phone.png", "A simple phone accessory. The price is shown in US dollars."],
  ["fashion-items", "Fashion Items", "Fashion", "$10", "fashion.png", "A fashion item with its price shown in US dollars."],
  ["beauty-products", "Beauty Products", "Beauty", "$8", "beauty.png", "A beauty product with its price shown in US dollars."],
  ["bags", "Bags", "Bags", "$12", "bag.png", "A bag with its price shown in US dollars."],
  ["watches", "Watches", "Watches", "$15", "watch.png", "A watch with its price shown in US dollars."]
];

const aiLessons = [
  ["what-tools-do", "What AI tools can and cannot do", "AI tools", "A tool can draft, sort, and explain. It can also be wrong. Check names, translations, and numbers before you use them."],
  ["clear-prompts", "Writing a clearer prompt", "AI skills", "Say the task, the audience, the length, and what to leave out. A short prompt with those four parts is easier to correct."],
  ["study-plans", "A study plan with AI assistance", "AI productivity", "Ask for a seven-day plan of fifteen-minute sessions. Then delete anything you do not understand. The plan is a draft, not a teacher."],
  ["everyday-productivity", "Everyday productivity", "AI productivity", "Use a tool to turn messy notes into a list. Keep the decisions yourself. Do not paste private chats or account passwords."],
  ["plan-a-video", "Plan a short video", "Video creation", "Write a beginning, one example, and an ending. A storyboard is enough for a first lesson. This page does not generate or pay for a video."]
];

function pageHero(kicker, title, lede) {
  const skip = new Set(["Promotion", "Dashboard", "Account", "Referrals", "About", "Support", "Terms", "Privacy", "Admin", "404"]);
  const start = skip.has(kicker) ? "" : `<div class="hero-actions">${startLink()}</div>`;
  return `<div class="wrap page-hero"><p class="kicker">${kicker}</p><h1>${title}</h1><p class="lede">${lede}</p>${start}</div>`;
}

const pages = [];

pages.push({
  pathname: "/",
  title: "Vumbela – International Chat, Language Exchange & Digital Learning.",
  description: "Vumbela is the official website for international chat, language exchange, digital learning, and earning opportunities. Connect with people in other countries and get started.",
  body: `<section class="wrap hero">
    <div>
      <h1><span class="hero-welcome">Welcome to Vumbela</span><span class="hero-type" data-hero-type><span class="sr-only">Chat with people in other countries.</span><span class="hero-type-sizer" aria-hidden="true">Chat with people <em>in other countries.</em></span><span class="hero-type-live" aria-hidden="true"></span></span></h1>
      <script>(function(){try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("type-ready");}catch(e){}})();</script>
      <p class="lede">Vumbela is a home for international conversations, Language exchange and digital learning offering endless earning opportunities. Choose your country, then send three free messages for trial and create your account immediately to get started.</p>
      <div class="hero-actions">
        <a class="btn btn-gold btn-pop" href="${REG}" target="_blank" rel="noopener noreferrer">Start Chat</a>
        <a class="btn btn-live" href="/chat/">How chat works</a>
        <a class="btn btn-wa" href="${WA}" target="_blank" rel="noopener noreferrer">Contact Us</a>
      </div>
    </div>
    <div class="lgc-stack" data-live-chat>
      <aside class="lgc-card" aria-label="Live Global Chat">
        <header class="lgc-head">
          <div class="lgc-title">
            <span class="live-dot" aria-hidden="true"></span>
            <h2>Live Global Chat</h2>
          </div>
          <p class="lgc-status">
            <strong data-live-count>208+</strong>
            <span data-live-count-label>People online</span>
          </p>
        </header>
        <div class="lgc-body">
          <ul class="lgc-members" data-live-members></ul>
          <div class="lgc-feed" data-live-feed></div>
          <p class="lgc-reward"><span>Potential welcome bonus</span><strong>UGX 15,000</strong><a href="/bonus/">Eligibility</a></p>
          <p class="lgc-fine">Uganda promotion. Other regions: USD 3. An estimate, not a guaranteed payment.</p>
          <a class="lgc-join" href="/chat/country/">Start Chat →</a>
        </div>
      </aside>
      <div class="lgc-ticker" data-live-ticker aria-label="Illustrative activity examples">
        <p class="lgc-ticker-live"><span class="lgc-ticker-live-dot" aria-hidden="true"></span>LIVE</p>
        <div class="lgc-ticker-viewport">
          <div class="lgc-ticker-track" data-live-ticker-track></div>
        </div>
      </div>
    </div>
  </section>
  <section class="wrap section">
    <h2>Start with three steps</h2>
    <div class="grid-3 steps" style="margin-top:16px">
      <article class="card step"><h3>Register</h3><p class="muted">Create your Vumbela account and activate it to open chat and your welcome bonus.</p><p style="margin-top:14px"><a class="btn btn-gold btn-pop" href="${REG}" target="_blank" rel="noopener noreferrer">Sign up</a></p></article>
      <article class="card step"><h3>Open chat</h3><p class="muted">Start a conversation from your account. Say hello, pick a topic, and practice a language together.</p></article>
      <article class="card step"><h3>Withdraw at your own pleasure</h3><p class="muted">Withdraw your earnings at your own pleasure and receive them on your mobile money, bank, or crypto.</p></article>
    </div>
  </section>
  <section class="wrap section">
    <div class="bonus-band">
      <div>
        <p class="kicker">Welcome bonus</p>
        <h2>A promotion</h2>
        <p>Uganda: UGX 15,000. Other regions: USD 3. Added to your active account wallet and credited for active users immediately after activation.</p>
        <p style="margin-top:12px"><a class="btn btn-blue btn-pop" href="/bonus/">Read eligibility</a></p>
      </div>
      <div><div class="amount">UGX 15,000</div><p>Added to active Uganda accounts immediately after activation.</p></div>
      <div><div class="amount">USD 3</div><p>Added to active accounts in other regions immediately after activation.</p></div>
    </div>
  </section>
  <section class="wrap section">
    <h2>Activities</h2>
    <p class="lede">Chat stays first. Every activity below is open.</p>
    <div class="activity-grid" style="margin-top:16px">${activityCards(true)}</div>
    ${activeCountries()}
  </section>
  <section class="wrap section grid-2 earn-row">
    <a class="btn btn-gold earn-btn" href="${REG}" target="_blank" rel="noopener noreferrer">Start earning</a>
    <article class="panel">
      <h2>Community</h2>
      <p class="muted">Contact buttons open the Vumbela WhatsApp Channel. Email is separate.</p>
      <div class="hero-actions">
        <a class="btn" href="${WA}" target="_blank" rel="noopener noreferrer">Contact Us</a>
        <a class="btn btn-ghost" href="${WA}" target="_blank" rel="noopener noreferrer">Join WhatsApp Channel</a>
        <a class="btn btn-ghost" href="mailto:${EMAIL}">Email Support</a>
      </div>
    </article>
  </section>
  <section class="wrap section">
    <h2 class="faq-title">Frequently asked questions &amp; Answers</h2>
    <div class="grid-2 faq" style="margin-top:12px">
      <article class="panel"><h3>Where does chat happen?</h3><p class="muted">Choose your country on this site and send 3 free messages. Create an account when you want to continue.</p></article>
      <article class="panel"><h3>When is the welcome bonus credited?</h3><p class="muted">It is a promotion. It is added to your active account wallet and credited for active users immediately after activation.</p></article>
      <article class="panel"><h3>Is the welcome bonus already mine?</h3><p class="muted">It is a promotion. After activation it is added to your active account wallet. Active users are credited immediately after activation.</p></article>
      <article class="panel"><h3>Which link should I share?</h3><p class="muted">Share only the official registration URL published on the referral page.</p></article>
    </div>
  </section>`
});

pages.push({
  pathname: "/chat/",
  title: "Chat with foreigners — Vumbela",
  description: "Start international conversation on Vumbela through the official registration account. This page does not simulate a live chat.",
  body: `${pageHero("Chat", "Chat with foreigners", "Choose your country, then send 3 free messages. An account is only needed after those messages.").replace(startLink(), '<a class="btn btn-gold start-btn" href="/chat/country/">Start Chat</a>')}
  <section class="wrap section grid-2">
    <article class="panel">
      <h2>Start with your country</h2>
      <p class="muted">Pick your country, choose a language, and send your free messages on the next page.</p>
      <p style="margin-top:14px"><a class="btn btn-gold" href="/chat/country/">Choose country</a></p>
    </article>
    <article class="panel">
      <h2>What you can talk about</h2>
      <ul class="list">
        <li>Everyday life, study, food, music, and travel.</li>
        <li>Language practice in Swahili, Luganda, English, and other languages you actually speak.</li>
        <li>Culture, with patience for different habits and time zones.</li>
      </ul>
    </article>
  </section>
  <section class="wrap section">
    <div class="notice warn"><strong>Safety.</strong> Do not share passwords, wallet details, or identification documents. Vumbela will not ask you to continue a chat on a private phone number. This page is not a messaging app.</div>
    <div class="grid-3" style="margin-top:14px">
      <article class="card"><h3>Be clear</h3><p class="muted">Short sentences are easier across languages.</p></article>
      <article class="card"><h3>Be patient</h3><p class="muted">People reply at different hours.</p></article>
      <article class="card"><h3>Be finished</h3><p class="muted">Say goodbye when you leave the conversation.</p></article>
    </div>
  </section>`
});

pages.push({
  pathname: "/chat/country/",
  title: "Choose your country — Vumbela",
  description: "Choose your country before entering the free Vumbela chat.",
  body: `<section class="wrap flow-page">
    <article class="lgc-card country-screen" data-country-page>
      <header class="lgc-head">
        <div class="lgc-title"><span class="live-dot" aria-hidden="true"></span><h2 id="country-title">Which country are you from?</h2></div>
      </header>
      <div class="lgc-body">
        <p class="muted v-country-note" data-country-suggest>Choose your country to continue.</p>
        <input class="v-search" type="search" data-country-search placeholder="Search countries" aria-label="Search countries">
        <ul class="v-country-list" data-country-list></ul>
        <p class="muted" data-country-empty hidden>No country matches that search.</p>
        <button class="lgc-join" type="button" data-country-continue disabled>Continue</button>
      </div>
    </article>
  </section>`
});

pages.push({
  pathname: "/chat/free/",
  title: "Free chat — Vumbela",
  description: "Send your free messages in the Vumbela global chat.",
  body: `<section class="wrap flow-page inbox-page" data-free-chat>
    <article class="inbox lgc-compose" data-free-compose>
      <header class="inbox-bar">
        <a class="inbox-back" href="/chat/country/" aria-label="Change country">←</a>
        <div class="inbox-avatar" data-inbox-avatar></div>
        <div class="inbox-id">
          <strong data-inbox-name>Chat</strong>
          <p><span class="inbox-online">Online</span> · <span data-inbox-place></span> <span data-inbox-flag></span></p>
        </div>
      </header>
      <p class="inbox-count" data-chat-count role="status">3 free messages remaining.</p>
      <div class="inbox-langs" data-chat-langs></div>
      <div class="inbox-thread" data-own-feed></div>
      <form class="inbox-form" data-chat-form>
        <label>Your answer<textarea data-chat-input maxlength="500" required placeholder="Answer their question"></textarea></label>
        <button class="btn btn-gold" type="submit" data-chat-send>Send</button>
      </form>
    </article>
  </section>`
});

pages.push({
  pathname: "/activities/",
  title: "Activities — Vumbela",
  description: "Browse Vumbela activities for conversation, language exchange, learning, and creative practice.",
  body: `${pageHero("Activities", "Choose an activity", "Chat is listed first. Each activity is open and ready to use.")}
  <section class="wrap section"><div class="card-grid">${activityCards(false)}</div>${activeCountries()}</section>`
});

function wheelMarkup() {
  const segments = [
    ["Conversation", "#1c2433", "#f7f1e6"],
    ["Languages", "#b7791f", "#1c2433"],
    ["Practice quiz", "#246247", "#f7f1e6"],
    ["Trivia", "#62456f", "#f7f1e6"],
    ["Music", "#b5523a", "#fffaf4"],
    ["Lessons", "#2a3548", "#f7f1e6"]
  ];
  const cx = 160;
  const cy = 160;
  const radius = 150;
  const polar = (deg, dist) => {
    const rad = (deg * Math.PI) / 180;
    return [cx + dist * Math.sin(rad), cy - dist * Math.cos(rad)];
  };
  const wedges = segments.map((seg, index) => {
    const start = index * 60;
    const end = start + 60;
    const mid = start + 30;
    const [x0, y0] = polar(start, radius);
    const [x1, y1] = polar(end, radius);
    const [tx, ty] = polar(mid, 78);
    const [px, py] = polar(start, 138);
    const words = seg[0].split(" ");
    const label = words.length === 1
      ? esc(seg[0])
      : `<tspan x="${tx.toFixed(2)}" dy="-0.45em">${esc(words[0])}</tspan><tspan x="${tx.toFixed(2)}" dy="1.15em">${esc(words.slice(1).join(" "))}</tspan>`;
    return `<path d="M${cx} ${cy} L${x0.toFixed(2)} ${y0.toFixed(2)} A${radius} ${radius} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${seg[1]}"/>
      <line x1="${cx}" y1="${cy}" x2="${x0.toFixed(2)}" y2="${y0.toFixed(2)}" stroke="#f6e7c1" stroke-width="2"/>
      <circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="5" fill="#f8edd2" stroke="#8a5a12" stroke-width="1.2"/>
      <text x="${tx.toFixed(2)}" y="${ty.toFixed(2)}" fill="${seg[2]}" font-size="13" font-weight="650" text-anchor="middle" dominant-baseline="middle" transform="rotate(${mid} ${tx.toFixed(2)} ${ty.toFixed(2)})">${label}</text>`;
  }).join("");
  const bulbs = Array.from({ length: 18 }, (_, index) => {
    const angle = (index / 18) * Math.PI * 2 - Math.PI / 2;
    const x = 50 + 46.4 * Math.cos(angle);
    const y = 50 + 46.4 * Math.sin(angle);
    return `<i style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%"></i>`;
  }).join("");
  return `<div class="wheel-stage">
      <div class="wheel-rim">
        <div class="wheel-lights" aria-hidden="true">${bulbs}</div>
        <div class="wheel-rotor" data-wheel>
          <svg viewBox="0 0 320 320" aria-hidden="true">${wedges}</svg>
        </div>
        <div class="wheel-shine" aria-hidden="true"></div>
        <div class="wheel-hub" aria-hidden="true"></div>
        <div class="wheel-pointer" aria-hidden="true"></div>
      </div>
    </div>`;
}

pages.push({
  pathname: "/spin/",
  title: "Spin and win — Vumbela",
  description: "Spin the Vumbela wheel and collect an activity reward.",
  body: `${pageHero("Active", "Spin and win", "Give the wheel a spin. Your result is saved with your other activity rewards on this device.")}
  <section class="wrap section wheel-layout">
    <div>
      ${wheelMarkup()}
      <p style="text-align:center;margin-top:12px"><button class="btn btn-gold" type="button" data-spin>Spin</button></p>
      <p class="muted" style="text-align:center" data-spin-result>No spin yet.</p>
    </div>
    <div>
      <h2>Segments</h2>
      <ul class="legend">
        <li><i class="swatch" style="background:#1c2433"></i> Conversation</li>
        <li><i class="swatch" style="background:#b7791f"></i> Languages</li>
        <li><i class="swatch" style="background:#246247"></i> Practice quiz</li>
        <li><i class="swatch" style="background:#62456f"></i> Trivia</li>
        <li><i class="swatch" style="background:#b5523a"></i> Music</li>
        <li><i class="swatch" style="background:#2a3548"></i> Lessons</li>
      </ul>
      <h2 style="margin-top:18px">Rules</h2>
      <div class="notice">One spin at a time. The reward is an activity result, saved on this device and shown in your dashboard.</div>
      <ul class="list">
        <li>Each spin lands on one open activity.</li>
        <li>Results stay in your task history.</li>
        <li>Daily play is limited to five spins on this device.</li>
      </ul>
    </div>
  </section>`
});

pages.push({
  pathname: "/marketplace/",
  title: "Marketplace — Vumbela",
  description: "Browse Vumbela study items with photos, descriptions, and prices.",
  body: `${pageHero("Active", "Marketplace", "Study items with photos, descriptions, and prices. Save anything you want to your list.")}
  <section class="wrap">
    <div class="filters">
      <label>Search<input type="search" data-filter-search placeholder="Search items"></label>
      <label>Category<select data-filter-category><option value="all">All</option><option>Notes</option><option>Audio</option><option>Study</option><option>Accessories</option><option>Fashion</option><option>Beauty</option><option>Bags</option><option>Watches</option></select></label>
    </div>
    <div class="card-grid">
      ${products.map(([slug, name, category, price, file, blurb]) => `<article class="card" data-filter-item data-name="${esc(name)}" data-category="${esc(category)}"><a class="card-link" href="/marketplace/${slug}/"><img class="card-photo" src="/assets/products/${file}" alt="${esc(name)}"><h3>${name}</h3><p class="muted">${blurb}</p><p class="meta"><span class="pill pill-live">Active</span> ${category} · ${price}</p></a>${startLink()}</article>`).join("")}
    </div>
  </section>`
});

for (const [slug, name, category, price, file, blurb] of products) {
  pages.push({
    pathname: `/marketplace/${slug}/`,
    title: `${name} — Vumbela marketplace`,
    description: `${name} on the Vumbela marketplace, with a description and price.`,
    body: `<div class="wrap page-hero"><p class="crumbs"><a href="/marketplace/">Marketplace</a> / ${name}</p><h1>${name}</h1></div>
    <section class="wrap section product">
      <img src="/assets/products/${file}" alt="${name}" width="640" height="480">
      <div class="panel">
        <span class="pill pill-live">Active</span>
        <p class="lede" style="margin-top:10px">${blurb}</p>
        <p><strong>Price:</strong> ${price}</p>
        <p><strong>Seller:</strong> Vumbela study shop</p>
        <p><strong>Category:</strong> ${category}</p>
        <p style="margin-top:12px">${startLink()} <button class="btn" type="button" data-save-item="${esc(name)}">Save to my list</button></p>
        <p class="muted" data-save-result role="status"></p>
      </div>
    </section>`
  });
}

pages.push({
  pathname: "/languages/",
  title: "Teach and learn local languages — Vumbela",
  description: "Explore Swahili, Luganda, and other African languages with lesson notes, sample teacher profiles, and learning options.",
  body: `${pageHero("Languages", "Teach local languages", "Open a language, read the lesson, and practice it in chat.")}
  <section class="wrap section card-grid">
    <article class="card"><a class="card-link" href="/languages/swahili/"><h3>Swahili</h3><p class="muted">Greetings, names, and everyday words used across East Africa.</p><span class="pill pill-live">Active</span></a>${startLink()}</article>
    <article class="card"><a class="card-link" href="/languages/luganda/"><h3>Luganda</h3><p class="muted">Introductions and polite phrases from central Uganda.</p><span class="pill pill-live">Active</span></a>${startLink()}</article>
    <article class="card"><a class="card-link" href="/languages/more/"><h3>More African languages</h3><p class="muted">Yoruba, Amharic, and Zulu starters.</p><span class="pill pill-live">Active</span></a>${startLink()}</article>
  </section>
  <section class="wrap section">
    <h2>Teacher guides</h2>
    <p class="muted">Each guide is active. Practice the lesson, then continue the conversation in chat.</p>
    <div class="grid-3" style="margin-top:12px">
      ${[["Swahili guide", "Greetings, names, and everyday words."], ["Luganda guide", "Polite introductions and closings."], ["Yoruba guide", "Hello, thank you, and giving your name."]].map(([role, text]) => `<article class="panel"><span class="pill pill-live">Active</span><h3>${role}</h3><p class="muted">${text}</p><p style="margin-top:10px">${startLink()}</p></article>`).join("")}
    </div>
  </section>
  <section class="wrap section panel">
    <h2>Learning options</h2>
    <ul class="list">
      <li>Self-study notes on this website.</li>
      <li>Conversation practice through a registered chat account, when that account offers it.</li>
      <li>Practice with a partner through the chat registration link.</li>
    </ul>
  </section>`
});

pages.push({
  pathname: "/languages/swahili/",
  title: "Swahili lessons — Vumbela",
  description: "Beginner Swahili greetings and lesson notes for language exchange on Vumbela.",
  body: `${pageHero("Swahili", "Swahili lesson notes", "Introductory phrases for self-study. A live teacher is not attached to this page.")}
  <section class="wrap section prose">
    <h2>Greetings</h2>
    <p>Habari means “news” and is used as a greeting. Habari yako? asks “How are you?” Nzuri is a common reply meaning “good.” Asante means “thank you,” and asante sana means “thank you very much.” Karibu means “welcome.”</p>
    <h2>Names</h2>
    <p>Jina langu ni… means “My name is…” Ninatoka… means “I come from…” Use a place you are happy to share.</p>
    <h2>Useful words</h2>
    <p>Ndiyo means yes. Hapana means no. Tafadhali means please. Samahani means sorry or excuse me. Kwaheri means goodbye.</p>
    <h2>Lesson shape</h2>
    <p>Say four phrases aloud, write one sentence about your day, and check any word you are unsure of before you teach it to someone else.</p>
    <p><a class="btn" href="${REG}" target="_blank" rel="noopener noreferrer">Practice these phrases in chat</a></p>
  </section>`
});

pages.push({
  pathname: "/languages/luganda/",
  title: "Luganda lessons — Vumbela",
  description: "Beginner Luganda greetings and lesson notes for learners and future teachers on Vumbela.",
  body: `${pageHero("Luganda", "Luganda lesson notes", "Short phrases for polite conversation. These notes are for study, not a live class.")}
  <section class="wrap section prose">
    <h2>Greetings</h2>
    <p>Oli otya? means “How are you?” Bulungi means “fine” or “well.” Ssebo is a polite address for a man, and nnyabo for a woman. Webale means “thank you.” Webale nnyo means “thank you very much.”</p>
    <h2>Introducing yourself</h2>
    <p>Nze… means “I am…” followed by your name. Keep the rest of the sentence short until you have checked it with a confident speaker.</p>
    <h2>Closing</h2>
    <p>Kale can mean “okay.” Weeraba is used when saying goodbye. A respectful close matters as much as the greeting.</p>
    <p><a class="btn" href="${REG}" target="_blank" rel="noopener noreferrer">Practice these phrases in chat</a></p>
  </section>`
});

pages.push({
  pathname: "/languages/more/",
  title: "More African languages — Vumbela",
  description: "Introductory notes for Yoruba, Amharic, and Zulu on Vumbela.",
  body: `${pageHero("Languages", "More African languages", "Starter greetings only. Spelling and tone vary by speaker, so treat these as a first step.")}
  <section class="wrap section grid-3">
    <article class="panel"><h3>Yoruba</h3><p class="muted">Bawo ni? asks how someone is. E se is a polite thank you. Oruko mi ni… means “My name is…”</p></article>
    <article class="panel"><h3>Amharic</h3><p class="muted">Selam is a greeting. Ameseginalehu means thank you. Ask a speaker to correct the pronunciation before you teach it.</p></article>
    <article class="panel"><h3>Zulu</h3><p class="muted">Sawubona is hello to one person. Unjani? asks how you are. Ngiyabonga means thank you.</p></article>
  </section>
  <section class="wrap"><p><a class="btn" href="${REG}" target="_blank" rel="noopener noreferrer">Practice in chat</a></p></section>`
});

pages.push({
  pathname: "/tiktok/",
  title: "TikTok-style learning activities — Vumbela",
  description: "Read Vumbela activity ideas and submission instructions. This is not an official TikTok program and it does not pay for views.",
  body: `${pageHero("Activities", "TikTok-style activities", "These are optional creative activities. Vumbela is not a TikTok partner. Views, followers, and likes are not paid by this website, and no earning amount is promised.")}
  <section class="wrap section grid-3">
    <article class="panel"><h3>Teach one greeting</h3><p class="muted">Record a short clip that teaches one checked phrase, such as Swahili “Asante.” Say the meaning and use it in one sentence.</p><p style="margin-top:12px">${startLink()}</p></article>
    <article class="panel"><h3>Show a study habit</h3><p class="muted">Film a fifteen-minute study setup. Explain what you will practice. Do not show private account screens.</p><p style="margin-top:12px">${startLink()}</p></article>
    <article class="panel"><h3>Describe a local custom</h3><p class="muted">Explain one public custom in simple English, then one sentence in a language you speak well.</p><p style="margin-top:12px">${startLink()}</p></article>
  </section>
  <section class="wrap section">
    <h2>Short videos</h2>
    <div class="grid-2" style="margin-top:14px">
      <article class="panel"><h3>Flower</h3><video class="v-clip" controls playsinline preload="metadata" src="/assets/videos/flower.mp4"></video></article>
      <article class="panel"><h3>Friday</h3><video class="v-clip" controls playsinline preload="metadata" src="/assets/videos/friday.mp4"></video></article>
    </div>
  </section>
  <section class="wrap section panel">
    <h2>Submission instructions</h2>
    <ol>
      <li>Use music and images you have the right to use.</li>
      <li>Do not say that TikTok or Vumbela guarantees pay for views.</li>
      <li>Keep personal documents out of the frame.</li>
    </ol>
    <form class="form-grid" data-preview-form>
      <label>Activity<select name="activity"><option>Teach one greeting</option><option>Show a study habit</option><option>Describe a local custom</option></select></label>
      <label>Link<input type="url" name="link" placeholder="https://"></label>
      <label>Notes<textarea name="notes" maxlength="500"></textarea></label>
      <button class="btn" type="submit">Save activity</button>
      <p data-form-result class="muted" role="status"></p>
    </form>
  </section>`
});

pages.push({
  pathname: "/trivia/",
  title: "Practice trivia — Vumbela",
  description: "Answer Vumbela multiple-choice questions, see your score, and review practice categories. Rewards are not paid.",
  body: `${pageHero("Trivia", "Practice questions", "Choose a category, answer every question, and check your score. This quiz does not pay a reward.")}
  <section class="wrap section">
    <div class="notice">Reward information: payouts for trivia are not configured. A score is stored only in this browser.</div>
    <div data-quiz="practice" data-quiz-step class="quiz" style="margin-top:14px">
      <p data-quiz-progress class="muted"></p>
      <h2 data-quiz-heading="General knowledge">Category: General knowledge</h2>
      <h2 data-quiz-heading="World languages" hidden>Category: World languages</h2>
      <h2 data-quiz-heading="Digital learning" hidden>Category: Digital learning</h2>
      <fieldset class="q" data-group="General knowledge" data-correct="a"><legend>Which city is the capital of Kenya?</legend>
        <label class="choice"><input type="radio" name="g1" value="a"> Nairobi</label>
        <label class="choice"><input type="radio" name="g1" value="b"> Mombasa</label>
        <label class="choice"><input type="radio" name="g1" value="c"> Kisumu</label>
      </fieldset>
      <fieldset class="q" data-group="General knowledge" data-correct="b" hidden><legend>Which ocean is on the eastern side of Africa?</legend>
        <label class="choice"><input type="radio" name="g2" value="a"> Atlantic Ocean</label>
        <label class="choice"><input type="radio" name="g2" value="b"> Indian Ocean</label>
        <label class="choice"><input type="radio" name="g2" value="c"> Arctic Ocean</label>
      </fieldset>
      <fieldset class="q" data-group="General knowledge" data-correct="b" hidden><legend>How many horizontal stripes are on the Ugandan flag?</legend>
        <label class="choice"><input type="radio" name="g3" value="a"> Four</label>
        <label class="choice"><input type="radio" name="g3" value="b"> Six</label>
        <label class="choice"><input type="radio" name="g3" value="c"> Eight</label>
      </fieldset>
      <fieldset class="q" data-group="World languages" data-correct="b" hidden><legend>What does Swahili “Asante” mean?</legend>
        <label class="choice"><input type="radio" name="l1" value="a"> Hello</label>
        <label class="choice"><input type="radio" name="l1" value="b"> Thank you</label>
        <label class="choice"><input type="radio" name="l1" value="c"> Goodbye</label>
      </fieldset>
      <fieldset class="q" data-group="World languages" data-correct="a" hidden><legend>What does Luganda “Oli otya?” ask?</legend>
        <label class="choice"><input type="radio" name="l2" value="a"> How are you?</label>
        <label class="choice"><input type="radio" name="l2" value="b"> What is your name?</label>
        <label class="choice"><input type="radio" name="l2" value="c"> Where is the market?</label>
      </fieldset>
      <fieldset class="q" data-group="World languages" data-correct="c" hidden><legend>Which phrase means “My name is…” in Swahili?</legend>
        <label class="choice"><input type="radio" name="l3" value="a"> Habari yako</label>
        <label class="choice"><input type="radio" name="l3" value="b"> Kwaheri</label>
        <label class="choice"><input type="radio" name="l3" value="c"> Jina langu ni</label>
      </fieldset>
      <fieldset class="q" data-group="Digital learning" data-correct="b" hidden><legend>A useful study block on Vumbela is closest to which habit?</legend>
        <label class="choice"><input type="radio" name="d1" value="a"> Opening every course at once</label>
        <label class="choice"><input type="radio" name="d1" value="b"> Finishing one short lesson</label>
        <label class="choice"><input type="radio" name="d1" value="c"> Sharing private chats publicly</label>
      </fieldset>
      <fieldset class="q" data-group="Digital learning" data-correct="a" hidden><legend>What should you do with an AI draft?</legend>
        <label class="choice"><input type="radio" name="d2" value="a"> Check it before you rely on it</label>
        <label class="choice"><input type="radio" name="d2" value="b"> Treat it as a certified teacher</label>
        <label class="choice"><input type="radio" name="d2" value="c"> Paste your passwords into it</label>
      </fieldset>
      <p data-quiz-explain role="status" class="lede"></p>
      <button class="btn" type="button" data-next hidden>Next Question</button>
      <p data-quiz-result role="status" class="lede"></p>
    </div>
  </section>`
});

pages.push({
  pathname: "/music/",
  title: "Music listening — Vumbela",
  description: "Listen to original Vumbela demo pieces in a simple browser player. A commercial music catalog is not connected.",
  body: `${pageHero("Active", "Listening room", "Play original Vumbela songs. Paper Lantern and Study Window are included, with play and pause controls.")}
  <section class="wrap section player panel">
    <div class="icon-row"><h2>Player</h2><button class="btn" type="button" data-player-toggle>Play</button></div>
    <p data-player-status class="muted">Choose a song. Nothing here is a commercial stream.</p>
    <div class="progress" aria-hidden="true"><span data-player-bar></span></div>
    <div data-track-list></div>
    <p class="fine">Two original songs are ready. More songs can be added in the track list later.</p>
  </section>`
});

pages.push({
  pathname: "/ai-lessons/",
  title: "AI-powered lessons — Vumbela",
  description: "Beginner Vumbela lessons on AI tools, skills, productivity, and video planning.",
  body: `${pageHero("AI lessons", "Beginner AI lessons", "Practical lessons for people who are new to these tools. They are educational notes, not a certificate.")}
  <section class="wrap section card-grid">
    ${aiLessons.map(([slug, title, category, text]) => `<article class="card"><a class="card-link" href="/ai-lessons/${slug}/"><span class="pill pill-live">${category}</span><h3>${title}</h3><p class="muted">${text}</p></a>${startLink()}</article>`).join("")}
  </section>`
});

for (const [slug, title, category, text] of aiLessons) {
  pages.push({
    pathname: `/ai-lessons/${slug}/`,
    title: `${title} — Vumbela`,
    description: text,
    body: `${pageHero(category, title, text)}
    <section class="wrap section prose">
      <p>Start with a task you already understand, such as rewriting a greeting or sorting a study list. Compare the result with what you know. If a translation, name, or number looks unfamiliar, check it with a reliable source or a person who speaks the language.</p>
      <p>Keep private material out of the tool. That includes chat logs, identification numbers, and anything from your registered account. A useful result is one you can explain in your own words.</p>
      <p>This lesson does not unlock a paid video job.</p>
      <p><a href="/ai-lessons/">All AI lessons</a></p>
    </section>`
  });
}

pages.push({
  pathname: "/bonus/",
  title: "Welcome bonus — Vumbela",
  description: "The Vumbela welcome bonus is a promotion added to your active account wallet and credited immediately after activation.",
  body: `${pageHero("Promotion", "Welcome bonus", "This promotion is UGX 15,000 for Uganda and USD 3 for other regions. It is added to your active account wallet and credited for active users immediately after activation.")}
  <section class="wrap section grid-2">
    <article class="panel"><p class="kicker">Your promotion</p><h2 data-bonus-place>Other regions</h2><p class="stat" data-bonus-amount>USD 3</p><p data-bonus-status class="muted"></p>
      <form data-profile-form class="form-grid" style="margin-top:12px">
        <label>Region for this display<select name="region"><option value="UG">Uganda</option><option value="OTHER">Other regions</option></select></label>
        <input type="hidden" name="displayName" value="">
        <button class="btn" type="submit">Update display</button>
        <p data-form-result class="muted" role="status"></p>
      </form>
    </article>
    <article class="panel">
      <h2>Eligibility</h2>
      <ul class="list">
        <li>Register through the official Vumbela link and activate your account.</li>
        <li>One promotion per person.</li>
        <li>Uganda: UGX 15,000. Other regions: USD 3.</li>
        <li>The promotion is added to your active account wallet.</li>
        <li>Active users are credited immediately after activation.</li>
      </ul>
      <p style="margin-top:12px"><a class="btn btn-gold" href="${REG}" target="_blank" rel="noopener noreferrer">Register</a></p>
    </article>
  </section>
  <section class="wrap section prose">
    <h2>Terms</h2>
    <p>The welcome bonus is a promotion. It is added to your active account wallet. Active users are credited immediately after activation. Uganda is credited UGX 15,000. Other regions are credited USD 3.</p>
    <p>Duplicate accounts, misleading details, or a registration that does not use the official link fall outside this promotion.</p>
    <p>See also the <a href="/terms/">site terms</a> and your <a href="/dashboard/">dashboard status</a>.</p>
  </section>`
});

pages.push({
  pathname: "/dashboard/",
  noindex: true,
  title: "Dashboard — Vumbela",
  description: "Your Vumbela device dashboard for profile, learning progress, bonus status, and account notices.",
  body: `${pageHero("Dashboard", "Your space", "Profile preferences and learning progress on this device sit beside your welcome bonus promotion.")}
  <section class="wrap section dash" data-dashboard>
    <aside class="panel">
      <h2>Profile</h2>
      <p>Display name</p>
      <p class="stat" data-display-name>Not set on this device</p>
      <form data-profile-form class="form-grid">
        <label>Name on this device<input name="displayName" maxlength="40" type="text" autocomplete="nickname"></label>
        <label>Bonus region<select name="region"><option value="UG">Uganda</option><option value="OTHER">Other regions</option></select></label>
        <button class="btn" type="submit">Save on this device</button>
        <p data-form-result class="muted" role="status"></p>
      </form>
    </aside>
    <div class="grid-2">
      <article class="panel"><h3>Welcome bonus</h3><p data-bonus-place></p><p class="stat" data-bonus-amount></p><p data-bonus-status class="muted"></p><p><a href="/bonus/">Terms</a></p></article>
      <article class="panel"><h3>Account</h3><p class="muted">There is no login session on this website. Create an account on the registration platform.</p><p style="margin-top:8px"><a class="btn" href="${REG}" target="_blank" rel="noopener noreferrer">Register</a></p></article>
      <article class="panel"><h3>Active account wallet</h3><p class="stat" data-bonus-amount></p><p class="muted">The welcome bonus is a promotion. It is added to your active account wallet and credited for active users immediately after activation.</p></article>
      <article class="panel"><h3>Bonus credit</h3><p class="muted">Active users are credited immediately after activation. The amount is added to the active account wallet.</p></article>
      <article class="panel"><h3>Referral</h3><p class="muted">Share the official link. Tracking, if any, happens on the registration platform.</p><p style="margin-top:8px"><a href="/referrals/">Open referral page</a></p></article>
      <article class="panel"><h3>Learning progress</h3><p data-learning-summary class="muted"></p></article>
      <article class="panel"><h3>Task history</h3><ul class="list" data-task-history></ul></article>
      <article class="panel"><h3>Notifications</h3><ul class="list" data-notifications></ul></article>
    </div>
  </section>
  <section class="wrap section">
    <h2>Activities</h2>
    <div class="card-grid">${activityCards(false)}</div>
  </section>`
});

pages.push({
  pathname: "/login/",
  noindex: true,
  title: "Account access — Vumbela",
  description: "Vumbela accounts are created on the official registration page. This site does not host a separate password login.",
  body: `${pageHero("Account", "Registration and sign-in", "Vumbela does not keep a local password database. New members use the official registration link. If you already have an account, use the sign-in option on that same registration site.")}
  <section class="wrap section panel">
    <p class="lede">The official destination is the Vumbela referral registration URL. Please do not replace it with another link.</p>
    <p style="margin-top:14px"><a class="btn btn-gold" href="${REG}" target="_blank" rel="noopener noreferrer">Continue to registration</a></p>
  </section>`
});

pages.push({
  pathname: "/referrals/",
  title: "Referral link — Vumbela",
  description: "Use the official Vumbela registration and referral URL. Do not replace it with a different address.",
  body: `${pageHero("Referrals", "Official registration link", "Share this URL when the platform asks for the Vumbela referral destination. Referral counts are not stored on this website.")}
  <section class="wrap section panel">
    <label>Registration URL<input id="ref-url" readonly value="${REG}"></label>
    <p style="margin-top:12px"><button class="btn" type="button" data-copy="#ref-url">Copy link</button> <a class="btn btn-gold" href="${REG}" target="_blank" rel="noopener noreferrer">Open registration</a></p>
    <p class="fine" style="margin-top:12px">If the registration platform tracks referrals, it does so after this link is used. Vumbela does not invent referral totals.</p>
  </section>`
});

pages.push({
  pathname: "/about/",
  title: "About Vumbela",
  description: "Vumbela is a digital platform for international communication, language exchange, digital learning, and interactive activities.",
  body: `${pageHero("About", "About Vumbela", "Vumbela brings conversation, language exchange, and online education into one place, with a design and structure of its own.")}
  <section class="wrap section prose">
    <p>The most visible activity is chat with people in other countries. That chat remains on the registered account system. Lessons and practice tools that do not need a payment ledger live on this website.</p>
    <p>Every activity on the homepage is open. Chat still opens through your registered account. Learning progress, spins, and saved items stay with this browser.</p>
    <p>Support is available through the WhatsApp Channel and by email at ${EMAIL}.</p>
  </section>`
});

pages.push({
  pathname: "/contact/",
  title: "Contact Vumbela",
  description: "Contact Vumbela through the WhatsApp Channel or by email at vumbela2@gmail.com.",
  body: `${pageHero("Support", "Contact", "Use the channel for community updates and the email address for support. Vumbela does not publish a personal chat number.")}
  <section class="wrap section grid-3">
    <article class="panel"><h3>Contact Us</h3><p class="muted">Opens the official WhatsApp Channel.</p><p style="margin-top:10px"><a class="btn" href="${WA}" target="_blank" rel="noopener noreferrer">Contact Us</a></p></article>
    <article class="panel"><h3>WhatsApp Channel</h3><p class="muted">The same channel link, labeled for joining.</p><p style="margin-top:10px"><a class="btn" href="${WA}" target="_blank" rel="noopener noreferrer">Join WhatsApp Channel</a></p></article>
    <article class="panel"><h3>Email</h3><p class="muted">${EMAIL}</p><p style="margin-top:10px"><a class="btn btn-ghost" href="mailto:${EMAIL}">Email Support</a></p></article>
  </section>`
});

pages.push({
  pathname: "/terms/",
  title: "Terms — Vumbela",
  description: "Terms for using the Vumbela website, including promotions, learning tools, and activities that are not yet available.",
  body: `${pageHero("Terms", "Terms and conditions", "Last updated 2 November 2026.")}
  <section class="wrap section prose">
    <p>Vumbela provides a website for international communication, language exchange, digital learning, and interactive activities. Chat accounts are created at the official registration URL. This website is not a second chat server.</p>
    <p>You agree not to misuse the site or attempt to break into it. Activity rewards, saved items, and lesson progress on this website stay in your browser. They are not cash withdrawals.</p>
    <p>The welcome bonus is a promotion of UGX 15,000 for Uganda and USD 3 for other regions. It is added to your active account wallet and credited for active users immediately after activation.</p>
    <p>TikTok-style tasks are not an official TikTok program and do not promise earnings.</p>
    <p>Learning progress stored in your browser can be cleared by you or by the browser. It is not a credential.</p>
    <p>Questions: <a href="mailto:${EMAIL}">${EMAIL}</a> or the <a href="${WA}">WhatsApp Channel</a>.</p>
  </section>`
});

pages.push({
  pathname: "/privacy/",
  title: "Privacy — Vumbela",
  description: "How the Vumbela website handles information stored in your browser and links to registration and support.",
  body: `${pageHero("Privacy", "Privacy policy", "Last updated 2 November 2026.")}
  <section class="wrap section prose">
    <p>This website can store a display name, a region choice for bonus display, and practice quiz scores in your browser. That information stays on your device. Vumbela does not operate a member database from these pages.</p>
    <p>Registration happens on a separate site. Their handling of your account is covered by that site after you leave Vumbela. The WhatsApp Channel is operated on WhatsApp’s platform.</p>
    <p>Email you send to ${EMAIL} is used to reply to your support request. Do not include passwords or payment card numbers.</p>
    <p>You can clear the local data by clearing this site’s storage in your browser.</p>
  </section>`
});

pages.push({
  pathname: "/admin/",
  noindex: true,
  title: "Activity status — Vumbela",
  description: "Read-only status of Vumbela activities. This page cannot create users, balances, or rewards.",
  body: `${pageHero("Admin", "Activity status", "This is a read-only map of what the static site can and cannot do. It is not a control panel for payments.")}
  <section class="wrap section table-wrap">
    <table>
      <thead><tr><th>Area</th><th>Status</th><th>Notes</th></tr></thead>
      <tbody>
        <tr><td>Chat handoff</td><td>Partial</td><td>Registration link is live. Messages stay on the account platform.</td></tr>
        <tr><td>AI lessons</td><td>Available</td><td>Content and on-device progress.</td></tr>
        <tr><td>Trivia and music demos</td><td>Partial</td><td>Practice tools work. Rewards and a commercial catalog do not.</td></tr>
        <tr><td>Languages</td><td>Partial</td><td>Lesson notes exist. Teacher booking does not.</td></tr>
        <tr><td>Spin, marketplace, TikTok activities</td><td>Active</td><td>Open on this website. Results are saved in the browser.</td></tr>
        <tr><td>Welcome bonus</td><td>Promotion</td><td>Added to the active account wallet and credited for active users immediately after activation.</td></tr>
      </tbody>
    </table>
  </section>`
});

pages.push({
  pathname: "/404.html",
  file: "404.html",
  noindex: true,
  title: "Page not found — Vumbela",
  description: "This Vumbela page is not available.",
  body: `${pageHero("404", "That page is not here", "Try the homepage, chat, or the activity list.")}
  <section class="wrap"><a class="btn" href="/">Back home</a></section>`
});

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function canvasOf(width, height, draw) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  draw(ctx, width, height);
  return canvas.toBuffer("image/png");
}

async function writePng(relative, buffer) {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, buffer);
}

function scene(ctx, w, h, a, b) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255,250,244,0.18)";
  ctx.beginPath();
  ctx.arc(w * 0.82, h * 0.22, w * 0.18, 0, Math.PI * 2);
  ctx.fill();
}

async function buildImages() {
  await writePng("assets/og-vumbela.png", canvasOf(1200, 630, (ctx, w, h) => {
    scene(ctx, w, h, "#1c2433", "#3a2a22");
    ctx.fillStyle = "#e3b15a";
    ctx.fillRect(80, 150, 84, 12);
    ctx.fillStyle = "#fffaf4";
    ctx.font = "680 92px sans-serif";
    ctx.fillText("Vumbela", 80, 280);
    ctx.font = "36px sans-serif";
    ctx.fillStyle = "#f4efe6";
    ctx.fillText("International conversation and digital learning", 80, 360);
    ctx.fillStyle = "#e3b15a";
    ctx.fillText("vumbela.com", 80, 430);
  }));

  const icon = (size) => canvasOf(size, size, (ctx, w, h) => {
    ctx.fillStyle = "#0b3d4a";
    roundRect(ctx, 0, 0, w, h, w * 0.25);
    ctx.fill();
    ctx.lineWidth = w * 0.1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#e07a3a";
    ctx.beginPath();
    ctx.moveTo(w * 0.265, h * 0.29);
    ctx.lineTo(w * 0.5, h * 0.726);
    ctx.lineTo(w * 0.735, h * 0.29);
    ctx.stroke();
    ctx.strokeStyle = "#f7f1e8";
    ctx.beginPath();
    ctx.moveTo(w * 0.265, h * 0.29);
    ctx.lineTo(w * 0.5, h * 0.726);
    ctx.stroke();
  });

  await writePng("favicon-48.png", icon(48));
  await writePng("favicon-192.png", icon(192));
  await writePng("favicon-512.png", icon(512));
  const png48 = icon(48);
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry[0] = 48;
  entry[1] = 48;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png48.length, 8);
  entry.writeUInt32LE(22, 12);
  await writeFile(path.join(root, "favicon.ico"), Buffer.concat([header, entry, png48]));

  const productArt = {
    "journal.png": (ctx, w, h) => {
      scene(ctx, w, h, "#f4efe6", "#e7d3b0");
      ctx.fillStyle = "#1c2433";
      roundRect(ctx, 70, 40, 220, 280, 16);
      ctx.fill();
      ctx.fillStyle = "#e3b15a";
      ctx.fillRect(150, 40, 18, 280);
    },
    "headset.png": (ctx, w, h) => {
      scene(ctx, w, h, "#1c2433", "#246247");
      ctx.strokeStyle = "#fffaf4";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(180, 170, 90, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = "#e3b15a";
      roundRect(ctx, 70, 160, 36, 70, 10);
      ctx.fill();
      roundRect(ctx, 254, 160, 36, 70, 10);
      ctx.fill();
    },
    "lamp.png": (ctx, w, h) => {
      scene(ctx, w, h, "#2a3548", "#b7791f");
      ctx.fillStyle = "#fffaf4";
      ctx.beginPath();
      ctx.moveTo(180, 50);
      ctx.lineTo(250, 180);
      ctx.lineTo(110, 180);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(168, 180, 24, 90);
      ctx.fillRect(130, 270, 100, 16);
    },
    "cards.png": (ctx, w, h) => {
      scene(ctx, w, h, "#fffaf4", "#f0d2c6");
      ctx.fillStyle = "#62456f";
      roundRect(ctx, 80, 70, 150, 200, 14);
      ctx.fill();
      ctx.fillStyle = "#1c2433";
      roundRect(ctx, 130, 110, 150, 200, 14);
      ctx.fill();
    }
  };
  for (const [name, draw] of Object.entries(productArt)) {
    await writePng(`assets/products/${name}`, canvasOf(640, 480, draw));
  }
  await writePng("assets/ai/storyboard.png", canvasOf(800, 480, (ctx, w, h) => scene(ctx, w, h, "#1c2433", "#e3b15a")));
  await writePng("assets/ai/prompt.png", canvasOf(800, 480, (ctx, w, h) => scene(ctx, w, h, "#62456f", "#f4efe6")));
  await writePng("assets/ai/edit.png", canvasOf(800, 480, (ctx, w, h) => scene(ctx, w, h, "#b5523a", "#1c2433")));
}

async function buildPages() {
  for (const page of pages) {
    const html = shell(page);
    const clean = page.pathname.replace(/^\/+|\/+$/g, "");
    const file = page.file
      ? path.join(root, page.file)
      : clean
        ? path.join(root, clean, "index.html")
        : path.join(root, "index.html");
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, html);
  }
  const urls = pages
    .filter((page) => !page.noindex && page.pathname !== "/404.html")
    .map((page) => `  <url><loc>${SITE}${page.pathname === "/" ? "/" : page.pathname}</loc><lastmod>2026-11-02</lastmod></url>`)
    .join("\n");
  await writeFile(path.join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}

const stale = [
  "assets/index-BA91RANk.js",
  "assets/index-BxJ28E2m.js",
  "assets/SiteFooter-BCEgAcxb.js",
  "assets/terms-DX1bOgGE.js",
  "assets/privacy-CTW2ydfS.js",
  "assets/contact-Wz-2baKe.js",
  "assets/about-xXvOyurZ.js",
  "assets/styles-5F5pSNYI.css",
  "assets/denichat-logo-CnMczFfq.webp",
  "denichat-logo.webp"
];

await buildImages();
await buildPages();
for (const file of stale) {
  await rm(path.join(root, file), { force: true });
}
console.log(`Built ${pages.length} pages`);
