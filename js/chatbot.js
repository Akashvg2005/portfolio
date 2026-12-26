/**
 * AKASH V G — KAIRO (PORTFOLIO AI COMPANION)
 *
 * Humanized, context-aware portfolio assistant that answers visitor questions
 * about Akash V G's engineering projects, specific technologies, AI workflows,
 * cinematography, campus leadership, certifications, hardware arcade, and contact info.
 *
 * Works 100% client-side with zero API key required, and seamlessly delegates to
 * window.__PORTFOLIO_AI_ENDPOINT if a custom serverless proxy is configured.
 */

const PORTFOLIO_KB = {
  profile: {
    name: 'Akash V G',
    role: 'AI Engineer & Cinematographer',
    degree: 'Final-year B.Tech in Computer Science & Engineering',
    college: 'College of Engineering Cherthala',
    location: 'Vaikom / Cherthala, Kerala, India',
    email: 'akashvgvaikom@gmail.com',
    githubHandle: '@Akashvg2005',
    github: 'https://github.com/Akashvg2005',
    linkedin: 'https://linkedin.com/in/akash-v-g-76b46a291',
    summary:
      'Final-year CSE undergraduate blending computer vision and AI systems with 35mm cinematography, tactile UI engineering, and visual storytelling.'
  },
  projects: {
    lextera: {
      id: 'lextera',
      title: 'LexTera',
      status: 'Deployed (Live on Vercel)',
      live: true,
      demoUrl: 'https://lextera-web.vercel.app',
      repoUrl: 'https://github.com/Akashvg2005/LexTera',
      stack: ['Next.js 15', 'TypeScript', 'Monaco Editor', 'PDF.js', 'Tectonic', 'PostgreSQL', 'Redis', 'Cloud Run'],
      tagline: 'AI-native web LaTeX workspace with project-aware edits & live PDF preview',
      summary:
        'An AI-native web LaTeX workspace deployed on Vercel where students, researchers, and writers edit multi-file projects in Monaco alongside live Tectonic-compiled PDF.js previews, with project-aware AI diagnostics and reviewable diff proposals that never apply silently without approval.',
      whyItMatters:
        'Instead of hunting through cryptic LaTeX logs across external forums, writers get structured AI diffs anchored to the full project and compile-verified before claiming success.'
    },
    hireable: {
      id: 'hireable',
      title: 'Hireable',
      status: 'Deployed (Live on Vercel)',
      live: true,
      demoUrl: 'https://hireable-two.vercel.app/',
      repoUrl: 'https://github.com/Akashvg2005/Hireable',
      stack: ['Next.js 15', 'React 19', 'TypeScript', 'Firebase', 'Gemini AI', 'Framer Motion'],
      tagline: 'AI-powered career intelligence & employability platform',
      summary:
        'A full-stack career readiness platform deployed on Vercel that connects persistent professional profiles, adaptive skill assessments, JD gap analysis, 4-week prep plans, live HR voice & video mock interviews, and evidence-backed truthful resume generation.',
      whyItMatters:
        'Instead of generic templates or opaque ATS scores, every matched requirement and resume bullet traces back to verified skills, projects, and assessments.'
    },
    cineva: {
      id: 'cineva',
      title: 'CINEVA',
      status: 'Deployed (Live on Vercel)',
      live: true,
      demoUrl: 'https://cineva-three.vercel.app',
      repoUrl: 'https://github.com/Akashvg2005/CINEVA',
      stack: ['Next.js 16', 'TypeScript', 'React Three Fiber', 'Firebase Firestore', 'Stripe', 'GSAP'],
      tagline: 'AI-powered cinema ticket booking platform with 3D auditoriums & 360° seat POV',
      summary:
        'A full-stack cinematic movie ticket booking platform deployed on Vercel featuring GSAP hero choreography, fullscreen React Three Fiber 3D auditoriums with 360° seat POV, a tool-calling AI booking concierge, Firestore ACID seat locks, and verified Stripe webhooks.',
      whyItMatters:
        'Instead of flat 2D seat charts, audiences preview the exact screen sightline from any seat in 3D, ask the AI concierge to hold contiguous seats, and check out atomically with zero double booking.'
    },
    thymin: {
      id: 'thymin',
      title: 'Thymin',
      status: 'Deployed (Live on Firebase Hosting)',
      live: true,
      demoUrl: 'https://thymin-app.web.app',
      repoUrl: 'https://github.com/Akashvg2005/Thymin',
      stack: ['React 19', 'TypeScript', 'Firebase', 'Gemini AI', 'MediaPipe Pose', 'Vite PWA'],
      tagline: 'AI physical and mental strength app with daily check-ins & on-device pose form coaching',
      summary:
        'An installable feel-first Progressive Web App deployed on Firebase Hosting that builds personalized daily body, mind, or combined sessions from mood, energy, and stress check-ins using Gemini AI + safety guardrails, alongside an on-device MediaPipe Pose camera form coach that counts reps and checks joint angles locally.',
      whyItMatters:
        'It unifies physical training and mental wellbeing with zero guilt mechanics, full privacy consent controls, and real-time browser computer-vision posture coaching that never uploads video.'
    },
    signbridge: {
      id: 'signbridge',
      title: 'SignBridge',
      status: 'Production Pilot',
      live: true,
      stack: ['Python', 'MediaPipe', 'OpenCV', 'Deep Learning', 'WebRTC'],
      tagline: 'Real-time Indian Sign Language (ISL) interview & communication platform',
      summary:
        'Built to make technical interviews genuinely accessible for Deaf and Hard-of-Hearing candidates. It translates Indian Sign Language gestures in real time alongside two-way live transcription over WebRTC video.',
      whyItMatters:
        'Most interview platforms assume spoken audio. SignBridge removes that barrier at low latency without needing specialized hardware — just a standard webcam.'
    },
    smartbus: {
      id: 'smartbus',
      title: 'Smart Bus Tracking',
      status: 'Deployed',
      live: true,
      stack: ['Flutter', 'Firebase', 'Python', 'Face Recognition', 'IoT Telemetry'],
      tagline: 'Automated campus fleet telemetry & biometric attendance system',
      summary:
        'A deployed college transportation platform that pairs face-recognition boarding attendance with live GPS route tracking and automated safety anomaly alerts.',
      whyItMatters:
        'It replaces manual roll-calls and guesswork about bus arrivals with real-time mobile visibility for students, drivers, and campus coordinators.'
    },
    studybuddy: {
      id: 'studybuddy',
      title: 'AI Study Buddy',
      status: 'Deployed (Live on Vercel)',
      live: true,
      demoUrl: 'https://studybuddy-nine-rho.vercel.app/',
      repoUrl: 'https://github.com/Akashvg2005/Studybuddy',
      stack: ['React', 'Three.js', 'LLM Orchestration', 'Graph Theory'],
      tagline: 'AI-powered learning assistant & study workflow platform',
      summary:
        'A live AI-powered learning assistant deployed on Vercel that turns technical syllabi into structured learning workflows, interactive concept maps, and adaptive study retention.',
      whyItMatters:
        'Instead of drowning in flat notes, students can break down complex subjects interactively and test it live right now.'
    },
    gesture: {
      id: 'gesture',
      title: 'GestureDeck',
      status: 'Deployed (Live on GitHub Pages)',
      live: true,
      demoUrl: 'https://akashvg2005.github.io/Gesture-deck/',
      repoUrl: 'https://github.com/Akashvg2005/Gesture-deck',
      stack: ['JavaScript', 'WebGL', 'MediaPipe Hands', 'Kinematics'],
      tagline: 'Zero-contact spatial hand-tracking & gesture deck',
      summary:
        'A live browser-based spatial interaction deck using MediaPipe hand-landmark kinematics and WebGL transforms so users can navigate and control decks or canvases mid-air without touching a screen.',
      whyItMatters:
        'A direct bridge between Akash’s computer vision engineering and touchless spatial UI design — and you can try it live in your browser.'
    }
  },
  skills: [
    {
      id: 'flutter',
      name: 'Flutter & Dart',
      lens: '24mm f/1.4',
      detail: 'Cross-platform mobile apps, BLoC/Provider state architectures, custom canvas rendering, and offline caching — verified on the deployed Smart Bus Tracking app and certified by Fawstech Innovations.'
    },
    {
      id: 'web',
      name: 'Web Dev & AI Workflows',
      lens: '35mm f/1.4',
      detail: 'Interactive HTML5/CSS/JS interfaces, Three.js scenes, and GSAP/Lenis motion systems built with modern AI-assisted coding and prompt orchestration.'
    },
    {
      id: 'security',
      name: 'Cybersecurity & Ethical Hacking',
      lens: '50mm f/1.2',
      detail: 'Vulnerability assessment, network pentesting, OWASP Top 10 web security, and threat modeling — backed by a top-tier Grade S certification from NIELIT Calicut (ISEA Phase III).'
    },
    {
      id: 'ai',
      name: 'AI & Neural Workflows',
      lens: '85mm f/1.4',
      detail: 'Computer vision pipelines (OpenCV, MediaPipe), custom neural classifiers, deep learning inference, LLM orchestration, and agentic systems.'
    },
    {
      id: 'uiux',
      name: 'UI/UX Spatial Systems',
      lens: '105mm f/2.0',
      detail: 'Hardware-inspired interaction design, mechanical micro-interactions, typography, design tokens, and WCAG 2.1 AA accessibility.'
    },
    {
      id: 'cinema',
      name: 'Cinematography & Visuals',
      lens: '135mm f/2.0',
      detail: 'Lighting composition, 35mm optical framing, DaVinci Resolve color timing, camera kinematics, and sound design.'
    }
  ],
  leadership: [
    {
      role: 'Head of Public Relations',
      org: 'Training and Placement Cell (TPC), College of Engineering Cherthala',
      tenure: '2024 – Present',
      detail: 'Leads institutional PR outreach, company liaison communication, corporate decks, and placement drive branding.'
    },
    {
      role: 'Lead Videographer',
      org: 'IEEE Student Branch, College of Engineering Cherthala',
      tenure: '2023 – Present',
      detail: 'Directs multi-camera event documentation, aftermovies, symposium recordings, audio mastering, and color-graded releases.'
    }
  ],
  certifications: [
    { title: 'Cyber Security & Ethical Hacking Bootcamp', issuer: 'NIELIT Calicut (ISEA Phase III)', date: 'Sep 2026', grade: 'Grade S' },
    { title: 'Netflix Clone Using HTML Bootcamp', issuer: 'DevTown with GDG on Campus (VIT-AP)', date: 'Jun 2025', grade: 'Verified' },
    { title: 'Flutter App Development Certification', issuer: 'Fawstech Innovations', date: 'Jun 2024', grade: 'Verified' },
    { title: 'EV Design & Testing in Virtual Reality', issuer: 'Techmaghi', date: 'Jun 2025', grade: 'Verified' }
  ],
  arcade: [
    { name: 'The Decisive Shutter', desc: 'A focal-plane reaction timing challenge.' },
    { name: 'Halide Runner', desc: 'A canvas reflex game where you catch silver AgX crystals and dodge shutter bars.' },
    { name: 'Focus Puller', desc: 'Dial the focus ring to lock onto foreground, midground, and background targets before the timer runs out.' },
    { name: 'Rangefinder Snipe', desc: 'Track moving subjects and nail shots on the Rule-of-Thirds intersections.' }
  ]
};

const INTENT_RULES = [
  { id: 'lextera', patterns: ['lextera', 'latex', 'tectonic', 'monaco', 'pdf.js', 'typeset', 'equation', 'compile log'], weight: 12 },
  { id: 'hireable', patterns: ['hireable', 'career readiness', 'career intelligence', 'employability', 'job description', 'gap analysis', 'mock interview', 'truthful resume', 'skill assessment'], weight: 12 },
  { id: 'cineva', patterns: ['cineva', 'ticket booking', 'movie ticket', 'cinema booking', 'auditorium', '3d seat', 'seat pov', 'stripe', 'firestore', 'nextjs', 'next.js'], weight: 12 },
  { id: 'thymin', patterns: ['thymin', 'mental strength', 'physical strength', 'mood', 'wellness', 'form coach', 'pose coach', 'pwa', 'fitness', 'workout'], weight: 12 },
  { id: 'signbridge', patterns: ['signbridge', 'sign bridge', 'isl', 'deaf', 'sign language', 'webrtc', 'interview ai'], weight: 12 },
  { id: 'smartbus', patterns: ['smart bus', 'smartbus', 'bus tracking', 'bus', 'fleet', 'gps', 'biometric', 'attendance', 'iot'], weight: 12 },
  { id: 'studybuddy', patterns: ['study buddy', 'studybuddy', 'concept map', 'spaced repetition', 'syllabus', 'knowledge graph'], weight: 12 },
  { id: 'gesture', patterns: ['gesturedeck', 'gesture deck', 'gesture-deck', 'gesture', 'ar interface', 'hand tracking', 'touchless', 'mid-air', 'mediapipe hands', 'kinematics'], weight: 12 },
  { id: 'shipped', patterns: ['live', 'deployed', 'shipped', 'real project', 'finished', 'completed', 'working project', 'production'], weight: 10 },
  { id: 'roadmap', patterns: ['roadmap', 'upcoming', 'planned', 'future project', 'to do', 'next project', 'working on next'], weight: 10 },
  { id: 'whyhire', patterns: ['why hire', 'stand out', 'unique', 'strength', 'strongest', 'recruiter', 'good fit', 'special', 'different'], weight: 10 },
  { id: 'tech_lookup', patterns: ['python', 'opencv', 'mediapipe', 'firebase', 'react', 'three.js', 'threejs', 'webgl', 'davinci', 'javascript', 'html', 'css', 'gsap', 'lenis', 'llm', 'machine learning', 'computer vision', 'deep learning'], weight: 9 },
  { id: 'flutter', patterns: ['flutter', 'dart', 'mobile app', 'android', 'ios', 'bloc', 'provider'], weight: 9 },
  { id: 'security', patterns: ['cyber', 'security', 'hacking', 'ethical', 'nielit', 'owasp', 'pentest', 'grade s'], weight: 9 },
  { id: 'cinematography', patterns: ['cinema', 'cinematography', 'film', 'video', 'camera', 'color grading', '35mm', 'videographer', 'shoot', 'photo', 'photography', 'editing'], weight: 9 },
  { id: 'projects', patterns: ['project', 'projects', 'work', 'built', 'build', 'portfolio', 'app', 'apps', 'github', 'repo', 'compare'], weight: 7 },
  { id: 'skills', patterns: ['skill', 'skills', 'stack', 'tech', 'technology', 'languages', 'framework', 'tools', 'optics', 'know'], weight: 7 },
  { id: 'leadership', patterns: ['lead', 'leadership', 'experience', 'role', 'roles', 'tpc', 'ieee', 'placement', 'pr', 'public relations', 'campus'], weight: 8 },
  { id: 'certifications', patterns: ['cert', 'certificate', 'certifications', 'accredited', 'archive', 'fawstech', 'devtown', 'techmaghi', 'vr', 'ev design'], weight: 8 },
  { id: 'arcade', patterns: ['arcade', 'game', 'games', 'mini game', 'shutter runner', 'halide runner', 'focus puller', 'rangefinder', 'play'], weight: 9 },
  { id: 'website', patterns: ['this site', 'this website', 'portfolio design', 'finish', 'noir', 'chrome', 'dial', 'made this', 'built this site', 'how does the site'], weight: 8 },
  { id: 'education', patterns: ['college', 'degree', 'btech', 'b.tech', 'cse', 'education', 'study', 'studying', 'cherthala', 'university', 'graduate', 'year'], weight: 8 },
  { id: 'location', patterns: ['where', 'location', 'based', 'from', 'live', 'vaikom', 'kerala', 'india', 'city'], weight: 8 },
  { id: 'about', patterns: ['who is akash', 'about akash', 'about him', 'introduce', 'bio', 'background', 'tell me about akash', 'who'], weight: 6 },
  { id: 'resume', patterns: ['resume', 'cv', 'pdf', 'download'], weight: 10 },
  { id: 'contact', patterns: ['contact', 'email', 'mail', 'hire', 'reach', 'linkedin', 'connect', 'available', 'freelance', 'job', 'collaborate', 'message'], weight: 8 }
];

const PROJECT_ORDER = ['lextera', 'hireable', 'cineva', 'thymin', 'signbridge', 'smartbus', 'studybuddy', 'gesture'];

function normalizeText(input) {
  return input
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\bwhat's\b/g, 'what is')
    .replace(/\bwho's\b/g, 'who is')
    .replace(/\bwhere's\b/g, 'where is')
    .replace(/\bhe's\b/g, 'he is')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/\bdon't\b/g, 'do not')
    .replace(/\bdoes he\b/g, 'does akash')
    .replace(/[^\w\s./+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickVariant(seedStr, options) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return options[hash % options.length];
}

export function initPortfolioChatbot() {
  const launcherBtn = document.getElementById('ai-chat-launcher');
  const drawerEl = document.getElementById('portfolio-ai-drawer');
  const closeBtn = document.getElementById('ai-chat-close');
  const resetBtn = document.getElementById('ai-chat-reset');
  const messagesEl = document.getElementById('ai-chat-messages');
  const formEl = document.getElementById('ai-chat-form');
  const inputEl = document.getElementById('ai-chat-input');
  const quickChipsEl = document.getElementById('ai-quick-chips');
  const calloutEl = document.getElementById('ai-proactive-callout');
  const calloutTextEl = document.getElementById('ai-callout-text');
  const calloutCtaEl = document.getElementById('ai-callout-cta');
  const calloutDismissEl = document.getElementById('ai-callout-dismiss');

  if (!launcherBtn || !drawerEl || !messagesEl || !formEl || !inputEl) return;

  let isOpen = false;
  let lastTopic = 'about';
  let lastProjectId = 'signbridge';
  let turnCount = 0;
  let calloutSilenced = false;
  let calloutShownCount = 0;
  let calloutShowTimer = null;
  let calloutHideTimer = null;
  let activePromptAction = null;
  const conversationHistory = [];

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideCallout() {
    if (calloutHideTimer) clearTimeout(calloutHideTimer);
    calloutHideTimer = null;
    if (calloutEl) {
      calloutEl.classList.remove('is-visible');
      calloutEl.setAttribute('aria-hidden', 'true');
    }
  }

  function openDrawer() {
    if (isOpen) return;
    isOpen = true;
    hideCallout();
    drawerEl.classList.add('is-open');
    drawerEl.setAttribute('aria-hidden', 'false');
    launcherBtn.setAttribute('aria-expanded', 'true');
    launcherBtn.classList.add('is-active');
    window.__playShutterSound?.();
    setTimeout(() => {
      inputEl.focus();
      scrollToBottom();
    }, 180);
  }

  function closeDrawer() {
    if (!isOpen) return;
    isOpen = false;
    drawerEl.classList.remove('is-open');
    drawerEl.setAttribute('aria-hidden', 'true');
    launcherBtn.setAttribute('aria-expanded', 'false');
    launcherBtn.classList.remove('is-active');
  }

  function toggleDrawer() {
    if (isOpen) closeDrawer();
    else openDrawer();
  }

  function navigateToSection(sectionId) {
    const el = sectionId === '#hero' ? null : document.querySelector(sectionId);
    const scrollY = sectionId === '#hero' ? 0 : (el && typeof window.__getSectionScrollTop === 'function' ? window.__getSectionScrollTop(el) : el);
    window.__playShutterSound?.();
    if (window.__lenis) {
      window.__lenis.scrollTo(scrollY, { duration: 1.15 });
    } else if (typeof scrollY === 'number') {
      window.scrollTo({ top: scrollY, behavior: 'smooth' });
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    if (window.innerWidth <= 768) {
      closeDrawer();
    }
  }

  function triggerResumeModal() {
    const trigger = document.querySelector('.trigger-resume-modal');
    if (trigger) trigger.click();
  }

  function createMessageNode(sender, text, actions = []) {
    const item = document.createElement('div');
    item.className = `ai-msg ai-msg-${sender}`;

    const tag = document.createElement('span');
    tag.className = 'ai-msg-tag';
    tag.textContent = sender === 'user' ? 'You' : 'Kairo';
    item.appendChild(tag);

    const body = document.createElement('div');
    body.className = 'ai-msg-body';
    text.split('\n\n').forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      body.appendChild(p);
    });
    item.appendChild(body);

    if (actions.length > 0) {
      const row = document.createElement('div');
      row.className = 'ai-msg-actions';
      actions.forEach((act) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ai-action-chip';
        btn.textContent = act.label;
        btn.addEventListener('click', () => {
          if (act.type === 'scroll') navigateToSection(act.target);
          else if (act.type === 'resume') triggerResumeModal();
          else if (act.type === 'url') window.open(act.target, '_blank', 'noopener,noreferrer');
          else if (act.type === 'ask' && act.prompt) handleUserQuery(act.prompt);
        });
        row.appendChild(btn);
      });
      item.appendChild(row);
    }

    return item;
  }

  function showTypingIndicator() {
    const typing = document.createElement('div');
    typing.className = 'ai-msg ai-msg-assistant ai-typing-msg';
    typing.innerHTML =
      '<span class="ai-msg-tag">Kairo</span>' +
      '<div class="ai-typing-dots"><span></span><span></span><span></span></div>';
    messagesEl.appendChild(typing);
    scrollToBottom();
    return typing;
  }

  function seedWelcome() {
    messagesEl.innerHTML = '';
    const welcomeText =
      "Hey! I'm Kairo, Akash's studio assistant here on the portfolio.\n\nAsk me anything — whether you're sizing him up for an AI/software role, curious about SignBridge or his Flutter & computer vision work, or just exploring his 35mm cinematography.";
    messagesEl.appendChild(
      createMessageNode('assistant', welcomeText, [
        { label: 'Best Projects', type: 'ask', prompt: 'What are his best projects?' },
        { label: 'Why Hire Akash?', type: 'ask', prompt: 'Why should we hire Akash?' },
        { label: 'View Resume (CV)', type: 'resume' }
      ])
    );
    scrollToBottom();
  }

  function scoreIntents(normQuery) {
    const scores = {};
    for (const rule of INTENT_RULES) {
      let score = 0;
      for (const pat of rule.patterns) {
        const escaped = pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = pat.includes(' ')
          ? new RegExp(`\\b${escaped}\\b`, 'i')
          : new RegExp(`\\b${escaped}`, 'i');
        if (re.test(normQuery)) {
          score += rule.weight + (pat.includes(' ') ? 3 : 0);
        }
      }
      if (score > 0) scores[rule.id] = score;
    }

    return Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);
  }

  function describeProject(projectId, detailed = true) {
    const p = PORTFOLIO_KB.projects[projectId];
    if (!p) return null;
    lastProjectId = projectId;
    const statusLine = p.live ? `Status: ${p.status} (built & active)` : `Status: ${p.status}`;
    const opener = pickVariant(projectId + turnCount, [
      `${p.title} is ${p.live ? 'one of Akash’s signature builds' : 'an upcoming R&D concept on his roadmap'}.`,
      `Here’s the story behind ${p.title}:`,
      `Let’s zoom in on ${p.title}.`
    ]);

    let body = `${opener} ${p.summary}`;
    if (detailed) {
      body += `\n\n${p.whyItMatters}\n\n${statusLine} · Stack: ${p.stack.join(', ')}.`;
    } else {
      body += `\n\n${statusLine} · Built with ${p.stack.join(', ')}.`;
    }

    const nextIdx = (PROJECT_ORDER.indexOf(projectId) + 1) % PROJECT_ORDER.length;
    const nextProj = PORTFOLIO_KB.projects[PROJECT_ORDER[nextIdx]];

    const acts = [];
    if (p.demoUrl) {
      acts.push({ label: 'Open Live App', type: 'url', target: p.demoUrl });
    }
    if (p.live) {
      acts.push({ label: 'GitHub Repo', type: 'url', target: p.repoUrl || PORTFOLIO_KB.profile.github });
    }
    acts.push({ label: 'View in Work', type: 'scroll', target: '#work' });
    acts.push({ label: `Next: ${nextProj.title}`, type: 'ask', prompt: `Tell me about ${nextProj.title}` });
    return { text: body, actions: acts.slice(0, 3) };
  }

  function answerSpecificTech(normQuery) {
    if (/\b(python|opencv|mediapipe|computer vision|deep learning)\b/.test(normQuery)) {
      return {
        text:
          "Yes — Python, OpenCV, and MediaPipe sit right at the core of Akash’s engineering work.\n\nHe uses them for real-time Indian Sign Language gesture recognition in SignBridge and biometric face-recognition pipelines in Smart Bus Tracking.",
        actions: [
          { label: 'Explore SignBridge', type: 'ask', prompt: 'Tell me about SignBridge' },
          { label: 'Technical Optics', type: 'scroll', target: '#skills' }
        ]
      };
    }
    if (/\b(three\.?js|webgl|gsap|lenis|javascript|html|css|react|next\.?js|typescript)\b/.test(normQuery)) {
      return {
        text:
          "Definitely! On the frontend & 3D side, Akash builds tactile experiences with TypeScript, Next.js, React, Three.js / React Three Fiber, WebGL, GSAP ScrollTrigger, and Lenis — powering both this interactive 35mm portfolio and shipped platforms like CINEVA and AI Study Buddy.",
        actions: [
          { label: 'CINEVA Live', type: 'url', target: 'https://cineva-three.vercel.app' },
          { label: 'AI Study Buddy Live', type: 'url', target: 'https://studybuddy-nine-rho.vercel.app/' },
          { label: 'See Optics Kit', type: 'scroll', target: '#skills' }
        ]
      };
    }
    if (/\b(firebase|flutter|dart|firestore)\b/.test(normQuery)) {
      return {
        text:
          "Akash works extensively with Firebase (Firestore & Realtime telemetry), Flutter, and Dart — from Firestore ACID seat-lock transactions in CINEVA to real-time Flutter telemetry in Smart Bus Tracking, backed by a Flutter App Development certification from Fawstech Innovations.",
        actions: [
          { label: 'Explore CINEVA', type: 'ask', prompt: 'Tell me about CINEVA' },
          { label: 'Smart Bus Project', type: 'ask', prompt: 'Tell me about Smart Bus Tracking' }
        ]
      };
    }
    if (/\b(llm|ai|machine learning|agent|prompt)\b/.test(normQuery)) {
      return {
        text:
          "AI runs through almost everything Akash builds — from real-time computer vision models (MediaPipe & OpenCV) to LLM orchestration and agentic frontend workflows.\n\nThat mix of hands-on neural pipelines and fast AI-assisted product shipping is his sweet spot.",
        actions: [
          { label: 'SignBridge AI', type: 'ask', prompt: 'Tell me about SignBridge' },
          { label: 'AI Study Buddy', type: 'ask', prompt: 'Tell me about AI Study Buddy' }
        ]
      };
    }
    if (/\b(davinci)\b/.test(normQuery)) {
      return {
        text:
          "Yup — DaVinci Resolve is Akash’s go-to for color timing, monochrome grading, and audio mastering across his IEEE Lead Videographer shoots and personal film work.",
        actions: [
          { label: 'See Leadership', type: 'scroll', target: '#leadership' },
          { label: 'About Akash', type: 'scroll', target: '#about' }
        ]
      };
    }
    return null;
  }

  function buildLocalResponse(rawQuery) {
    turnCount += 1;
    const norm = normalizeText(rawQuery);

    // 1. Casual greetings
    if (/^(hi|hello|hey|yo|hii+|hola|sup|what is up|howdy|greetings|good\s*(morning|afternoon|evening))\b/.test(norm) && norm.split(' ').length <= 5) {
      return {
        text: pickVariant('greet' + turnCount, [
          "Hey there! Good to see you. What brings you by Akash’s portfolio today — checking out his AI projects, technical skills, or his cinematography work?",
          "Hey! Welcome in. I’m Kairo — ask me anything about Akash V G, from SignBridge and Flutter builds to his IEEE camera work."
        ]),
        actions: [
          { label: 'Best Projects', type: 'ask', prompt: 'What are his best projects?' },
          { label: 'Tech Stack', type: 'ask', prompt: 'What tech stack does he know?' },
          { label: 'Open CV', type: 'resume' }
        ]
      };
    }

    // 2. Conversational gratitude / reactions
    if (/^(thanks|thank you|thx|cool|awesome|nice|great|sweet|got it|sounds good|love it|helpful|okay|ok)\b/.test(norm) && norm.split(' ').length <= 6) {
      return {
        text: pickVariant('thanks' + turnCount, [
          "Anytime! If you want to dig deeper into any project, check his certifications, or grab his email/CV, I'm right here.",
          "Happy to help! Feel free to keep exploring the site — or tell me what kind of role or collaboration you have in mind."
        ]),
        actions: [
          { label: 'Open Resume (CV)', type: 'resume' },
          { label: 'Contact Akash', type: 'scroll', target: '#contact' }
        ]
      };
    }

    // 3. Who is Kairo / meta questions
    if (/\b(who are you|what are you|your name|are you an ai|how do you work|who made you)\b/.test(norm) && !norm.includes('akash')) {
      return {
        text:
          "I’m Kairo — Akash’s custom-built portfolio guide. Think of me as the studio assistant on set: I know the details behind his code, camera craft, campus leadership, and credentials, and I can jump you straight to anything on the page.",
        actions: [
          { label: 'Who is Akash?', type: 'ask', prompt: 'Who is Akash?' },
          { label: 'Jump to Work', type: 'scroll', target: '#work' }
        ]
      };
    }

    // 4. Contextual follow-ups ("tell me more", "what stack?", "next one", "is it live?")
    const isNextProject = /\b(next project|another project|second one|next one|other project|what else did he build)\b/.test(norm);
    if (isNextProject) {
      const nextIdx = (PROJECT_ORDER.indexOf(lastProjectId) + 1) % PROJECT_ORDER.length;
      const nextId = PROJECT_ORDER[nextIdx];
      lastTopic = nextId;
      return describeProject(nextId, true);
    }

    const isFollowUp =
      /^(more|details|tell me more|explain|elaborate|go on|continue|why|how does it work|what stack|tech stack|status|is it live|link|more info)\b/.test(norm) ||
      /\b(about that|about it|for that|that project)\b/.test(norm);

    let intents = scoreIntents(norm);

    if (intents.length === 0 && isFollowUp) {
      if (PORTFOLIO_KB.projects[lastProjectId] && ['projects', 'shipped', 'roadmap', ...PROJECT_ORDER].includes(lastTopic)) {
        return describeProject(lastProjectId, true);
      }
      intents = [lastTopic || 'about'];
    }

    // If asking specifically about stack/status during project conversation
    if (isFollowUp && PORTFOLIO_KB.projects[lastProjectId] && /\b(stack|tech|built with|language|framework)\b/.test(norm)) {
      const p = PORTFOLIO_KB.projects[lastProjectId];
      return {
        text: `${p.title} runs on ${p.stack.join(', ')} (${p.status}).\n\n${p.whyItMatters}`,
        actions: [
          { label: 'See in Work', type: 'scroll', target: '#work' },
          { label: 'Ask About Another Project', type: 'ask', prompt: 'Show me the next project' }
        ]
      };
    }

    // Direct tech check if visitor asks a focused tech question and didn't name a specific project
    if (!intents.some((i) => PROJECT_ORDER.includes(i))) {
      const techHit = answerSpecificTech(norm);
      if (techHit && (intents[0] === 'tech_lookup' || intents[0] === 'flutter' || norm.includes('does akash') || norm.includes('can he'))) {
        lastTopic = 'skills';
        return techHit;
      }
    }

    const primary = intents[0] || null;
    if (primary) lastTopic = primary;

    if (!primary) {
      return {
        text:
          "Hmm, I want to make sure I give you a straight answer rather than guessing! I know Akash’s projects (like SignBridge & Smart Bus Tracking), his Flutter/AI/Cybersecurity skills, his 35mm cinematography & campus roles, his certificates, and how to hire or contact him.\n\nWhich angle should we dive into?",
        actions: [
          { label: 'Best Projects', type: 'ask', prompt: 'What are his best projects?' },
          { label: 'Skills & Stack', type: 'ask', prompt: 'What skills does Akash have?' },
          { label: 'Contact / Hire', type: 'ask', prompt: 'How can I contact Akash?' }
        ]
      };
    }

    // Single rich project matches
    if (PROJECT_ORDER.includes(primary)) {
      return describeProject(primary, true);
    }

    const parts = [];
    const actions = [];
    const seenActions = new Set();
    const addAction = (act) => {
      const key = `${act.type}:${act.target || act.prompt || act.label}`;
      if (!seenActions.has(key)) {
        seenActions.add(key);
        actions.push(act);
      }
    };

    const topIntents = intents.filter((id) => id !== 'tech_lookup').slice(0, 2);

    for (const intent of topIntents) {
      switch (intent) {
        case 'whyhire': {
          parts.push(
            "What makes Akash stand out is that he sits at a rare intersection: he ships real computer vision & mobile software (like SignBridge for ISL interview access and a deployed Smart Bus biometric tracker) while also thinking like a 35mm cinematographer and communicator.\n\nAdd Grade S cybersecurity training from NIELIT plus real campus leadership as IEEE Lead Videographer and TPC PR Head, and you get someone who can build the system, polish the interface, and present the story cleanly."
          );
          addAction({ label: 'Open Resume (CV)', type: 'resume' });
          addAction({ label: 'See Shipped Work', type: 'ask', prompt: 'Which projects are live right now?' });
          addAction({ label: 'Contact Akash', type: 'scroll', target: '#contact' });
          break;
        }
        case 'shipped': {
          parts.push(
            "All eight of Akash’s headline projects are built and active:\n\n" +
              "• LexTera (Deployed on Vercel) — AI-native web LaTeX workspace with Monaco editor, Tectonic PDF compilation, project-aware AI diagnostics & reviewable diffs.\n" +
              "• Hireable (Deployed on Vercel) — AI career intelligence & readiness platform with adaptive skill assessments, JD gap matching, live HR voice/video mock interviews & truthful resumes.\n" +
              "• CINEVA (Deployed on Vercel) — AI-powered cinema ticket booking platform with 3D React Three Fiber auditoriums, 360° seat POV, Firestore ACID locks & Stripe webhooks.\n" +
              "• Thymin (Deployed on Firebase) — AI physical & mental strength PWA with mood/energy check-ins, Gemini coaching & on-device MediaPipe Pose form feedback.\n" +
              "• SignBridge (Production Pilot) — Real-time Indian Sign Language (ISL) interview AI using Python, MediaPipe, OpenCV, and WebRTC.\n" +
              "• Smart Bus Tracking (Deployed) — College fleet tracking combining biometric face-recognition attendance with live GPS telemetry in Flutter & Firebase.\n" +
              "• AI Study Buddy (Deployed on Vercel) — AI-powered learning assistant live at studybuddy-nine-rho.vercel.app.\n" +
              "• GestureDeck (Deployed on GitHub Pages) — Zero-contact hand-tracking & spatial UI deck live in your browser.\n\nWant to open one live or hear how a specific build works?"
          );
          lastProjectId = 'lextera';
          addAction({ label: 'Try LexTera Live', type: 'url', target: 'https://lextera-web.vercel.app' });
          addAction({ label: 'Try Hireable Live', type: 'url', target: 'https://hireable-two.vercel.app/' });
          addAction({ label: 'Try CINEVA Live', type: 'url', target: 'https://cineva-three.vercel.app' });
          break;
        }
        case 'roadmap': {
          parts.push(
            "Every headline project in Akash’s Selected Works (LexTera, Hireable, CINEVA, Thymin, SignBridge, Smart Bus Tracking, AI Study Buddy, and GestureDeck) is built and active!\n\nYou can test LexTera, Hireable, CINEVA, Thymin, AI Study Buddy, and GestureDeck live right in your browser, or inspect all eight in Section 03."
          );
          lastProjectId = 'lextera';
          addAction({ label: 'Open LexTera Live', type: 'url', target: 'https://lextera-web.vercel.app' });
          addAction({ label: 'Open Hireable Live', type: 'url', target: 'https://hireable-two.vercel.app/' });
          addAction({ label: 'Jump to Work', type: 'scroll', target: '#work' });
          break;
        }
        case 'projects': {
          parts.push(
            "All 8 of Akash’s Selected Works are active:\n\n" +
              "1. LexTera (Deployed on Vercel) — AI-native web LaTeX workspace with Monaco editor, Tectonic compilation, PDF.js preview & reviewable AI diffs.\n" +
              "2. Hireable (Deployed on Vercel) — AI career readiness platform with adaptive skill assessments, JD gap analysis, live mock interviews & truthful resumes.\n" +
              "3. CINEVA (Deployed on Vercel) — AI-powered cinema ticket booking with 3D auditoriums, 360° seat POV, Firestore locks & Stripe.\n" +
              "4. Thymin (Deployed on Firebase) — AI physical & mental strength PWA with daily check-ins, Gemini plans & on-device MediaPipe pose coaching.\n" +
              "5. SignBridge (Production Pilot) — Real-time ISL recognition & WebRTC interview accessibility.\n" +
              "6. Smart Bus Tracking (Deployed) — Biometric face attendance + live GPS fleet tracking in Flutter.\n" +
              "7. AI Study Buddy (Deployed on Vercel) — AI-powered learning assistant with live web deployment & GitHub repo.\n" +
              "8. GestureDeck (Deployed on GitHub Pages) — Touchless WebGL + MediaPipe hand-tracking interaction deck.\n\nPick any project to explore or launch the live deployments!"
          );
          addAction({ label: 'LexTera Live', type: 'url', target: 'https://lextera-web.vercel.app' });
          addAction({ label: 'Hireable Live', type: 'url', target: 'https://hireable-two.vercel.app/' });
          addAction({ label: 'Scroll to Work', type: 'scroll', target: '#work' });
          break;
        }
        case 'flutter': {
          parts.push(
            "Flutter & Dart is one of Akash’s strongest production stacks — BLoC/Provider state management, custom canvas UI, and Firebase integration. He used it directly on the deployed Smart Bus Tracking system and holds a Flutter App Development certification from Fawstech Innovations."
          );
          addAction({ label: 'Smart Bus Project', type: 'ask', prompt: 'Tell me about Smart Bus Tracking' });
          addAction({ label: 'Optics / Skills', type: 'scroll', target: '#skills' });
          break;
        }
        case 'security': {
          parts.push(
            "Akash takes security seriously — he’s trained in vulnerability assessment, network pentesting, and OWASP Top 10 security, earning the top **Grade S** distinction at the NIELIT Calicut (ISEA Phase III) Cyber Security & Ethical Hacking Bootcamp."
          );
          addAction({ label: 'View NIELIT Certificate', type: 'scroll', target: '#certifications' });
          addAction({ label: 'See Skills Section', type: 'scroll', target: '#skills' });
          break;
        }
        case 'cinematography': {
          parts.push(
            "Beyond software, cinematography is Akash’s creative backbone. He shoots with 35mm framing sensibilities, grades in DaVinci Resolve, designs lighting setups, and directs multi-camera event aftermovies as Lead Videographer for the IEEE Student Branch.\n\nNotice how this entire portfolio is modeled like a 35mm cinema rig — right down to the 3D camera assembly on the opening Exposure screen!"
          );
          addAction({ label: 'Leadership & IEEE', type: 'scroll', target: '#leadership' });
          addAction({ label: 'About Akash', type: 'scroll', target: '#about' });
          break;
        }
        case 'skills': {
          const list = PORTFOLIO_KB.skills.map((s) => `• ${s.name} (${s.lens})`).join('\n');
          parts.push(
            `Akash organizes his toolkit like a cinema prime lens kit:\n\n${list}\n\nWant details on a specific one — like AI & Computer Vision, Flutter, or Cybersecurity?`
          );
          addAction({ label: 'Explore Technical Optics', type: 'scroll', target: '#skills' });
          addAction({ label: 'Does he know Python?', type: 'ask', prompt: 'Does Akash know Python and OpenCV?' });
          break;
        }
        case 'leadership': {
          parts.push(
            "At College of Engineering Cherthala, Akash leads on two very different fronts:\n\n" +
              "• Head of Public Relations (TPC, 2024–Present) — Steering company outreach, corporate decks, and campus placement drives.\n" +
              "• Lead Videographer (IEEE Student Branch, 2023–Present) — Directing multi-camera shoots, trailers, audio mastering, and color-graded releases."
          );
          addAction({ label: 'Jump to Leadership', type: 'scroll', target: '#leadership' });
          addAction({ label: 'Ask About Certifications', type: 'ask', prompt: 'What certifications does he have?' });
          break;
        }
        case 'certifications': {
          parts.push(
            "Akash has 4 verified certifications archived right on the site:\n\n" +
              "• Cyber Security & Ethical Hacking — NIELIT Calicut (Grade S, Sep 2026)\n" +
              "• Flutter App Development — Fawstech Innovations (Jun 2024)\n" +
              "• EV Design & Testing in VR — Techmaghi (Jun 2025)\n" +
              "• Netflix Clone Using HTML — DevTown & GDG VIT-AP (Jun 2025)\n\nYou can open and inspect every PDF directly in Section 07."
          );
          addAction({ label: 'Open Archive Section', type: 'scroll', target: '#certifications' });
          break;
        }
        case 'arcade': {
          const games = PORTFOLIO_KB.arcade.map((g, i) => `0${i + 1}. ${g.name} — ${g.desc}`).join('\n');
          parts.push(
            `Looking for something fun? Section 07 has a playable Camera Hardware Arcade built right into the site:\n\n${games}\n\nFocus Puller and Rangefinder Snipe are especially addictive!`
          );
          addAction({ label: 'Play the Arcade', type: 'scroll', target: '#arcade' });
          break;
        }
        case 'website': {
          parts.push(
            "Glad you asked! This portfolio is designed like a physical 35mm cinema camera system — zero build tools, powered by Three.js for the 3D Exposure rig & intro shutter, GSAP ScrollTrigger + Lenis for weighted inertia scrolling, and a top switch that flips between Noir Matte Black and Brushed Silver Chrome finishes."
          );
          addAction({ label: 'Back to 3D Exposure Rig', type: 'scroll', target: '#hero' });
          addAction({ label: 'See His Projects', type: 'ask', prompt: 'What are his best projects?' });
          break;
        }
        case 'education': {
          const pr = PORTFOLIO_KB.profile;
          parts.push(
            `Akash is in his ${pr.degree} at ${pr.college} in Kerala, India. Alongside coursework, he’s shipped SignBridge and Smart Bus Tracking and leads media/PR initiatives on campus.`
          );
          addAction({ label: 'About Section', type: 'scroll', target: '#about' });
          addAction({ label: 'Open Resume (CV)', type: 'resume' });
          break;
        }
        case 'location': {
          const pr = PORTFOLIO_KB.profile;
          parts.push(
            `Akash is based in ${pr.location}, studying at ${pr.college} — and he’s open to remote collaborations, internships, and full-time engineering or cinematography roles.`
          );
          addAction({ label: 'Get in Touch', type: 'scroll', target: '#contact' });
          break;
        }
        case 'about': {
          const pr = PORTFOLIO_KB.profile;
          parts.push(
            `Akash V G is a ${pr.degree} student at ${pr.college} who blends AI & computer vision engineering with 35mm cinematography.\n\nWhether he's training a sign-language recognition pipeline or directing an IEEE symposium film, he cares deeply about craft, clarity, and visual precision.`
          );
          addAction({ label: 'Viewfinder Bio', type: 'scroll', target: '#about' });
          addAction({ label: 'Best Projects', type: 'ask', prompt: 'What are his best projects?' });
          addAction({ label: 'Open CV', type: 'resume' });
          break;
        }
        case 'resume': {
          parts.push(
            "Right here — you can inspect Akash’s full Resume (CV) PDF inside the modal viewer or download it with one click."
          );
          addAction({ label: 'Open Resume (CV)', type: 'resume' });
          break;
        }
        case 'contact': {
          const pr = PORTFOLIO_KB.profile;
          parts.push(
            `Akash is open to engineering roles, AI/software collaborations, and cinematography commissions!\n\n• Email: ${pr.email}\n• GitHub: ${pr.githubHandle}\n• LinkedIn: Akash V G`
          );
          addAction({ label: 'Jump to Contact', type: 'scroll', target: '#contact' });
          addAction({ label: 'Open LinkedIn', type: 'url', target: pr.linkedin });
          addAction({ label: 'Open Resume (CV)', type: 'resume' });
          break;
        }
      }
    }

    if (parts.length === 0) {
      const techHit = answerSpecificTech(norm);
      if (techHit) return techHit;
    }

    return {
      text: parts.join('\n\n'),
      actions: actions.slice(0, 3)
    };
  }

  async function resolveAssistantReply(userText) {
    // Optional external AI backend hook (set window.__PORTFOLIO_AI_ENDPOINT if deploying an API proxy)
    if (typeof window.__PORTFOLIO_AI_ENDPOINT === 'string' && window.__PORTFOLIO_AI_ENDPOINT.trim()) {
      try {
        const res = await fetch(window.__PORTFOLIO_AI_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: userText,
            history: conversationHistory.slice(-6)
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.reply === 'string' && data.reply.trim()) {
            return { text: data.reply.trim(), actions: Array.isArray(data.actions) ? data.actions : [] };
          }
        }
      } catch (_) {
        // Fall through cleanly to local ground-truth engine
      }
    }

    return buildLocalResponse(userText);
  }

  async function handleUserQuery(rawText) {
    const text = rawText.trim();
    if (!text) return;

    window.__playRatchetClick?.();
    conversationHistory.push({ role: 'user', content: text });
    messagesEl.appendChild(createMessageNode('user', text));
    inputEl.value = '';
    scrollToBottom();

    const typingNode = showTypingIndicator();
    const minDelay = new Promise((r) => setTimeout(r, 240));
    const [reply] = await Promise.all([resolveAssistantReply(text), minDelay]);

    typingNode.remove();
    conversationHistory.push({ role: 'assistant', content: reply.text });
    messagesEl.appendChild(createMessageNode('assistant', reply.text, reply.actions));
    scrollToBottom();
  }

  launcherBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDrawer();
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.__playRatchetClick?.();
      closeDrawer();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.__playRatchetClick?.();
      conversationHistory.length = 0;
      lastTopic = 'about';
      lastProjectId = 'signbridge';
      turnCount = 0;
      seedWelcome();
    });
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserQuery(inputEl.value);
  });

  if (quickChipsEl) {
    quickChipsEl.querySelectorAll('.ai-quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const prompt = chip.getAttribute('data-prompt') || chip.textContent;
        handleUserQuery(prompt);
      });
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closeDrawer();
    }
  });

  seedWelcome();

  // =========================================================================
  // PROACTIVE HELPFUL CHECK-INS & CONTEXTUAL SUGGESTIONS
  // =========================================================================
  if (calloutEl && calloutTextEl && calloutCtaEl) {
    const generalPrompts = [
      {
        text: "Need a hand navigating Akash's work? Ask me anything!",
        cta: 'Chat with Kairo',
        prompt: null
      },
      {
        text: 'Want to try Akash’s deployed live apps — LexTera, Hireable, CINEVA, Thymin & more?',
        cta: 'See Live Projects',
        prompt: 'Which projects are live right now?'
      },
      {
        text: 'Curious how LexTera compiles LaTeX in isolated Tectonic workers with reviewable AI diff proposals?',
        cta: 'Explore LexTera',
        prompt: 'Tell me about LexTera'
      },
      {
        text: 'Curious how Hireable maps real job descriptions against verified skills and runs live HR voice interviews?',
        cta: 'Explore Hireable',
        prompt: 'Tell me about Hireable'
      },
      {
        text: 'Curious how Thymin pairs Gemini daily check-ins with on-device MediaPipe form coaching?',
        cta: 'Explore Thymin',
        prompt: 'Tell me about Thymin'
      },
      {
        text: 'Curious how CINEVA combines 3D cinema seating, 360° seat POV & an AI booking concierge?',
        cta: 'Explore CINEVA',
        prompt: 'Tell me about CINEVA'
      },
      {
        text: 'Curious how SignBridge translates Indian Sign Language live over WebRTC?',
        cta: 'Tell me more',
        prompt: 'Tell me about SignBridge'
      },
      {
        text: 'Looking for a quick recruiter summary on why Akash stands out?',
        cta: 'Why Hire Akash?',
        prompt: 'Why should we hire Akash?'
      },
      {
        text: 'Did you know Section 07 has 4 playable camera mini-games?',
        cta: 'Check Arcade',
        prompt: 'Tell me about the arcade games'
      }
    ];

    const sectionPrompts = {
      work: {
        text: 'Want a quick stack comparison across LexTera, Hireable, CINEVA, Thymin, SignBridge & more?',
        cta: 'Compare Projects',
        prompt: 'What are his best projects?'
      },
      skills: {
        text: 'Want to check if Akash knows Python, OpenCV, Flutter, or Three.js?',
        cta: 'Ask About Stack',
        prompt: 'Does Akash know Python and OpenCV?'
      },
      leadership: {
        text: 'Ask me about Akash’s IEEE Lead Videographer & TPC PR Head roles!',
        cta: 'Leadership Details',
        prompt: 'Tell me about his leadership and campus roles'
      },
      contact: {
        text: 'Ready to connect? I can pull up Akash’s email, GitHub, or Resume PDF right now.',
        cta: 'Contact & CV',
        prompt: 'How can I contact or hire him?'
      }
    };

    function pickContextualPrompt() {
      const vh = window.innerHeight;
      const mid = vh * 0.5;
      const secs = document.querySelectorAll('section[data-section-id]');
      for (let i = secs.length - 1; i >= 1; i--) {
        const rect = secs[i].getBoundingClientRect();
        if (rect.top <= mid) {
          const id = secs[i].getAttribute('data-section-id');
          if (sectionPrompts[id] && Math.random() < 0.55) {
            return sectionPrompts[id];
          }
          break;
        }
      }
      return generalPrompts[calloutShownCount % generalPrompts.length];
    }

    function scheduleNextCallout(delayMs) {
      if (calloutShowTimer) clearTimeout(calloutShowTimer);
      if (calloutSilenced || calloutShownCount >= 5) return;
      calloutShowTimer = setTimeout(() => {
        if (calloutSilenced || isOpen || document.hidden || !document.body.classList.contains('site-entered')) {
          scheduleNextCallout(9000);
          return;
        }

        const item = pickContextualPrompt();
        calloutTextEl.textContent = item.text;
        calloutCtaEl.textContent = item.cta;
        activePromptAction = item.prompt;
        calloutShownCount += 1;

        calloutEl.classList.add('is-visible');
        calloutEl.setAttribute('aria-hidden', 'false');

        if (calloutHideTimer) clearTimeout(calloutHideTimer);
        calloutHideTimer = setTimeout(() => {
          hideCallout();
          scheduleNextCallout(36000 + Math.floor(Math.random() * 12000));
        }, 9500);
      }, delayMs);
    }

    calloutCtaEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const promptToRun = activePromptAction;
      hideCallout();
      openDrawer();
      if (promptToRun) {
        handleUserQuery(promptToRun);
      }
    });

    if (calloutDismissEl) {
      calloutDismissEl.addEventListener('click', (e) => {
        e.stopPropagation();
        calloutSilenced = true;
        if (calloutShowTimer) clearTimeout(calloutShowTimer);
        hideCallout();
      });
    }

    calloutEl.addEventListener('mouseenter', () => {
      if (calloutHideTimer) clearTimeout(calloutHideTimer);
    });

    calloutEl.addEventListener('mouseleave', () => {
      if (calloutEl.classList.contains('is-visible')) {
        calloutHideTimer = setTimeout(() => {
          hideCallout();
          scheduleNextCallout(38000);
        }, 5500);
      }
    });

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scheduleNextCallout(prefersReduced ? 16000 : 8000);
  }
}
