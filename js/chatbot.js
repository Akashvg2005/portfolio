/**
 * AKASH V G - OPTICAL FIELD ASSISTANT (PORTFOLIO AI CHATBOT)
 *
 * Monochrome camera-hardware styled assistant that answers visitor questions about
 * Akash V G's engineering projects, AI workflows, cinematography, skills,
 * leadership, certifications, arcade, and contact details.
 *
 * Works 100% client-side with zero API key needed, and optionally hooks into
 * window.__PORTFOLIO_AI_ENDPOINT if a custom serverless proxy is later provided.
 */

const PORTFOLIO_KB = {
  profile: {
    name: 'Akash V G',
    role: 'AI Engineer & Cinematographer',
    degree: 'Final-year Computer Science & Engineering (B.Tech CSE)',
    college: 'College of Engineering Cherthala',
    location: 'Vaikom / Cherthala, Kerala, India',
    email: 'akashvgvaikom@gmail.com',
    github: 'https://github.com/Akashvg2005',
    linkedin: 'https://linkedin.com/in/akash-v-g-76b46a291',
    summary:
      'Final-year CSE undergraduate blending deep learning and computer vision systems with 35mm cinematography, UI/UX engineering, and visual storytelling.'
  },
  projects: {
    signbridge: {
      title: 'SignBridge',
      status: 'Production Pilot',
      stack: ['Python', 'MediaPipe', 'OpenCV', 'Deep Learning', 'WebRTC'],
      desc: 'AI-driven interview and communication platform empowering Deaf and Hard-of-Hearing candidates via real-time Indian Sign Language (ISL) recognition, bidirectional transcription, and live WebRTC video streaming.'
    },
    smartbus: {
      title: 'Smart Bus Tracking',
      status: 'Deployed',
      stack: ['Flutter', 'Firebase', 'Python', 'Face Recognition', 'IoT Telemetry'],
      desc: 'Automated college fleet tracking and security system combining face-based biometric attendance, live GPS telemetry, and safety anomaly alerts.'
    },
    studybuddy: {
      title: 'AI Study Buddy',
      status: 'Planned Roadmap (To Do)',
      stack: ['React', 'Three.js', 'LLM Orchestration', 'Graph Theory'],
      desc: 'Planned cognitive learning platform with interactive 3D concept maps that breaks technical syllabi into interconnected knowledge graphs and spaced-repetition plans.'
    },
    gesture: {
      title: 'Gesture / AR Interface',
      status: 'Planned Roadmap (To Do / Lab Design)',
      stack: ['JavaScript', 'WebGL', 'MediaPipe Hands', 'Kinematics'],
      desc: 'Planned zero-contact spatial interaction system using finger-landmark tracking and 3D transforms for touchless media and CAD viewport control.'
    }
  },
  skills: [
    { name: 'Flutter & Dart', lens: '24mm f/1.4', detail: 'Cross-platform mobile apps, BLoC/Provider state management, custom canvas rendering, offline caching.' },
    { name: 'Web Dev & AI Workflows', lens: '35mm f/1.4', detail: 'Responsive HTML5/CSS/JS interfaces and interactive visuals engineered via AI-assisted workflows & LLM prompt orchestration.' },
    { name: 'Cybersecurity & Ethical Hacking', lens: '50mm f/1.2', detail: 'Vulnerability assessment, network pentesting, OWASP Top 10 web security, threat modeling (NIELIT Grade S).' },
    { name: 'AI & Neural Workflows', lens: '85mm f/1.4', detail: 'Computer vision pipelines (OpenCV, MediaPipe), custom neural classifiers, and autonomous agent workflows.' },
    { name: 'UI/UX Spatial Systems', lens: '105mm f/2.0', detail: 'Hardware-inspired interaction systems, mechanical micro-interactions, typography, and WCAG 2.1 AA accessibility.' },
    { name: 'Cinematography & Visuals', lens: '135mm f/2.0', detail: 'Lighting composition, 35mm optical framing, DaVinci Resolve color timing, camera kinematics, and sound design.' }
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
  ]
};

const INTENT_RULES = [
  {
    id: 'signbridge',
    keywords: ['signbridge', 'sign bridge', 'isl', 'deaf', 'sign language', 'webrtc', 'interview ai'],
    weight: 10
  },
  {
    id: 'smartbus',
    keywords: ['smart bus', 'bus', 'tracking', 'fleet', 'gps', 'attendance', 'biometric', 'iot'],
    weight: 10
  },
  {
    id: 'studybuddy',
    keywords: ['study buddy', 'studybuddy', 'concept map', 'spaced', 'syllabus', 'graph theory'],
    weight: 10
  },
  {
    id: 'gesture',
    keywords: ['gesture', 'ar interface', 'hand tracking', 'touchless', 'kinematics', 'mediapipe hands'],
    weight: 10
  },
  {
    id: 'projects',
    keywords: ['project', 'projects', 'work', 'built', 'build', 'portfolio', 'app', 'apps', 'github', 'repo'],
    weight: 6
  },
  {
    id: 'skills',
    keywords: ['skill', 'skills', 'stack', 'tech', 'technology', 'languages', 'framework', 'tools', 'optics', 'know'],
    weight: 6
  },
  {
    id: 'flutter',
    keywords: ['flutter', 'dart', 'mobile', 'android', 'ios', 'bloc', 'provider', 'firebase'],
    weight: 8
  },
  {
    id: 'ai',
    keywords: ['ai', 'machine learning', 'deep learning', 'computer vision', 'opencv', 'mediapipe', 'neural', 'llm', 'agent'],
    weight: 8
  },
  {
    id: 'security',
    keywords: ['cyber', 'security', 'hacking', 'ethical', 'nielit', 'owasp', 'pentest', 'grade s'],
    weight: 8
  },
  {
    id: 'cinematography',
    keywords: ['cinema', 'cinematography', 'film', 'video', 'camera', 'davinci', 'color', 'lens', '35mm', 'videographer', 'photo'],
    weight: 8
  },
  {
    id: 'leadership',
    keywords: ['lead', 'leadership', 'experience', 'role', 'roles', 'tpc', 'ieee', 'placement', 'pr', 'public relations'],
    weight: 7
  },
  {
    id: 'certifications',
    keywords: ['cert', 'certificate', 'certifications', 'accredited', 'archive', 'fawstech', 'devtown', 'techmaghi', 'vr'],
    weight: 7
  },
  {
    id: 'about',
    keywords: ['who', 'about', 'akash', 'college', 'education', 'study', 'studying', 'cherthala', 'vaikom', 'kerala', 'background', 'bio'],
    weight: 6
  },
  {
    id: 'arcade',
    keywords: ['arcade', 'game', 'games', 'shutter', 'runner', 'focus puller', 'rangefinder', 'snipe'],
    weight: 8
  },
  {
    id: 'resume',
    keywords: ['resume', 'cv', 'pdf', 'download'],
    weight: 9
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'hire', 'reach', 'linkedin', 'connect', 'available', 'freelance', 'job', 'collaborate'],
    weight: 7
  }
];

export function initPortfolioChatbot() {
  const launcherBtn = document.getElementById('ai-chat-launcher');
  const drawerEl = document.getElementById('portfolio-ai-drawer');
  const closeBtn = document.getElementById('ai-chat-close');
  const resetBtn = document.getElementById('ai-chat-reset');
  const messagesEl = document.getElementById('ai-chat-messages');
  const formEl = document.getElementById('ai-chat-form');
  const inputEl = document.getElementById('ai-chat-input');
  const quickChipsEl = document.getElementById('ai-quick-chips');

  if (!launcherBtn || !drawerEl || !messagesEl || !formEl || !inputEl) return;

  let isOpen = false;
  let lastTopic = 'about';
  const conversationHistory = [];

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function openDrawer() {
    if (isOpen) return;
    isOpen = true;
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
    if (isOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  }

  function navigateToSection(sectionId) {
    const scrollTarget = sectionId === '#hero' ? 0 : document.querySelector(sectionId);
    window.__playShutterSound?.();
    if (window.__lenis) {
      window.__lenis.scrollTo(scrollTarget, { duration: 1.15 });
    } else if (scrollTarget === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (scrollTarget) {
      scrollTarget.scrollIntoView({ behavior: 'smooth' });
    }
    if (window.innerWidth <= 768) {
      closeDrawer();
    }
  }

  function triggerResumeModal() {
    const trigger = document.querySelector('.trigger-resume-modal');
    if (trigger) {
      trigger.click();
    }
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
      "Hey there! I'm Kairo, Akash's portfolio guide.\n\nWhether you want the story behind projects like SignBridge or Smart Bus Tracking, a quick breakdown of his AI and cinematography skills, or his contact details and CV—just ask me like you would a friend.";
    messagesEl.appendChild(
      createMessageNode('assistant', welcomeText, [
        { label: 'See Projects', type: 'scroll', target: '#work' },
        { label: 'View Resume (CV)', type: 'resume' }
      ])
    );
    scrollToBottom();
  }

  function scoreIntents(query) {
    const q = query.toLowerCase().trim();
    const scores = {};

    for (const rule of INTENT_RULES) {
      let score = 0;
      for (const kw of rule.keywords) {
        if (q.includes(kw)) {
          score += rule.weight + (kw.includes(' ') ? 3 : 0);
        }
      }
      if (score > 0) scores[rule.id] = score;
    }

    return Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);
  }

  function buildLocalResponse(query) {
    const q = query.toLowerCase().trim();

    if (/^(hi|hello|hey|yo|hii+|hola|greetings|good\s*(morning|afternoon|evening))\b/.test(q)) {
      return {
        text:
          "Hey! Good to have you here. I'm Kairo — I help visitors get to know Akash V G and what he builds.\n\nIn short, he's a final-year CSE student at College of Engineering Cherthala who blends AI & computer vision engineering with 35mm cinematography. Want to start with his projects, his tech stack, or his creative roles?",
        actions: [
          { label: 'Best Projects', type: 'scroll', target: '#work' },
          { label: 'Tech Stack', type: 'scroll', target: '#skills' },
          { label: 'Get in Touch', type: 'scroll', target: '#contact' }
        ]
      };
    }

    if (/\b(thanks|thank you|thx|cool|awesome|nice|great|helpful|good job|love it)\b/.test(q)) {
      return {
        text:
          "Anytime! Glad that helped. Feel free to poke around the rest of the site — or just ask if you want to pull up Akash's CV or drop him a message.",
        actions: [
          { label: 'Open Resume (CV)', type: 'resume' },
          { label: 'Contact Akash', type: 'scroll', target: '#contact' }
        ]
      };
    }

    if (/\b(who are you|your name|what are you|kairo)\b/.test(q) && !q.includes('akash')) {
      return {
        text:
          "I'm Kairo, the built-in AI guide for Akash's portfolio! Think of me as your studio assistant — I can walk you through any of Akash's builds, explain his tech & camera gear stack, or jump you straight to a section.",
        actions: [
          { label: 'About Akash', type: 'scroll', target: '#about' },
          { label: 'See Projects', type: 'scroll', target: '#work' }
        ]
      };
    }

    const followUp = /^(more|details|tell me more|explain|stack|tech stack|status|link|more info|elaborate|how)\b/.test(q);
    let intents = scoreIntents(q);
    if (intents.length === 0 && followUp && lastTopic) {
      intents = [lastTopic];
    }

    const primary = intents[0] || null;
    if (primary) lastTopic = primary;

    const parts = [];
    const actions = [];
    const seenActions = new Set();
    const addAction = (act) => {
      const key = `${act.type}:${act.target || act.label}`;
      if (!seenActions.has(key)) {
        seenActions.add(key);
        actions.push(act);
      }
    };

    const topTwo = intents.slice(0, 2);

    if (topTwo.length === 0) {
      return {
        text:
          "Good question — I might have missed what you're looking for! I know everything on Akash's portfolio though: his projects (like SignBridge & Smart Bus Tracking), Flutter/AI/Cybersecurity skills, cinematography & IEEE/TPC roles, certificates, and how to contact him.\n\nWhich part should we look at?",
        actions: [
          { label: 'See Projects', type: 'scroll', target: '#work' },
          { label: 'View Resume (CV)', type: 'resume' }
        ]
      };
    }

    for (const intent of topTwo) {
      switch (intent) {
        case 'signbridge': {
          const p = PORTFOLIO_KB.projects.signbridge;
          parts.push(
            `SignBridge is one of Akash's proudest builds (currently in ${p.status}). It's an AI interview and communication platform built for Deaf and Hard-of-Hearing candidates — translating Indian Sign Language in real time alongside two-way live transcription over WebRTC.\n\nUnder the hood, it runs on ${p.stack.join(', ')}.`
          );
          addAction({ label: 'See It in Work', type: 'scroll', target: '#work' });
          addAction({ label: 'GitHub Repo', type: 'url', target: PORTFOLIO_KB.profile.github });
          break;
        }
        case 'smartbus': {
          const p = PORTFOLIO_KB.projects.smartbus;
          parts.push(
            `Smart Bus Tracking is already deployed and solves campus transit headaches — pairing face-recognition biometric attendance with live GPS tracking and safety alerts.\n\nHe built it using ${p.stack.join(', ')}.`
          );
          addAction({ label: 'See It in Work', type: 'scroll', target: '#work' });
          break;
        }
        case 'studybuddy': {
          const p = PORTFOLIO_KB.projects.studybuddy;
          parts.push(
            `AI Study Buddy is on Akash's upcoming roadmap — the idea is to turn dense technical syllabi into interactive 3D concept maps with spaced repetition.\n\nPlanned stack: ${p.stack.join(', ')}.`
          );
          addAction({ label: 'Check Work Section', type: 'scroll', target: '#work' });
          break;
        }
        case 'gesture': {
          const p = PORTFOLIO_KB.projects.gesture;
          parts.push(
            `Gesture / AR Interface is an upcoming lab concept for zero-contact spatial control — letting you manipulate media or 3D canvases just by moving your hand in mid-air using ${p.stack.join(', ')}.`
          );
          addAction({ label: 'Check Work Section', type: 'scroll', target: '#work' });
          break;
        }
        case 'projects': {
          parts.push(
            "Akash's portfolio covers both shipped systems and upcoming R&D:\n\n" +
              "1. SignBridge (Production Pilot) — Real-time Indian Sign Language interview AI powered by Python, MediaPipe, OpenCV, and WebRTC.\n" +
              "2. Smart Bus Tracking (Deployed) — College fleet tracking with face-recognition attendance and live GPS telemetry using Flutter & Firebase.\n" +
              "3. Upcoming Concepts — AI Study Buddy (3D concept maps with Three.js & LLMs) and a Gesture / AR Interface."
          );
          addAction({ label: 'Jump to Projects', type: 'scroll', target: '#work' });
          addAction({ label: 'GitHub (@Akashvg2005)', type: 'url', target: PORTFOLIO_KB.profile.github });
          break;
        }
        case 'flutter': {
          const sk = PORTFOLIO_KB.skills[0];
          parts.push(
            `Flutter & Dart is one of Akash's core strengths — from BLoC/Provider architectures to custom canvas rendering and offline caching. He used it directly on the deployed Smart Bus Tracking system and also holds a Flutter App Development certification from Fawstech Innovations.`
          );
          addAction({ label: 'See Technical Optics', type: 'scroll', target: '#skills' });
          break;
        }
        case 'ai': {
          parts.push(
            "On the AI side, Akash works heavily in computer vision and neural workflows — OpenCV, MediaPipe, custom deep learning classifiers (like his ISL recognizer in SignBridge), plus LLM orchestration and AI-assisted frontend engineering."
          );
          addAction({ label: 'Inspect AI Projects', type: 'scroll', target: '#work' });
          addAction({ label: 'Technical Optics', type: 'scroll', target: '#skills' });
          break;
        }
        case 'security': {
          parts.push(
            "He also has solid grounding in cybersecurity and ethical hacking — covering vulnerability assessment, network pentesting, and OWASP Top 10 security. Notably, he earned a Grade S (highest tier) from NIELIT Calicut under ISEA Phase III."
          );
          addAction({ label: 'See Certificate', type: 'scroll', target: '#certifications' });
          break;
        }
        case 'cinematography': {
          parts.push(
            "Outside of code, Akash is a dedicated cinematographer and colorist — working with 35mm framing, lighting design, camera kinematics, and DaVinci Resolve.\n\nThat's also why he serves as Lead Videographer for the IEEE Student Branch at his college, shooting aftermovies and technical symposiums."
          );
          addAction({ label: 'Leadership & IEEE', type: 'scroll', target: '#leadership' });
          addAction({ label: 'About Akash', type: 'scroll', target: '#about' });
          break;
        }
        case 'skills': {
          const list = PORTFOLIO_KB.skills.map((s) => `• ${s.name}`).join('\n');
          parts.push(
            `Akash organizes his skills like a prime camera lens kit:\n${list}\n\nFeel free to ask about any specific one if you'd like details!`
          );
          addAction({ label: 'Explore Tech Stack', type: 'scroll', target: '#skills' });
          break;
        }
        case 'leadership': {
          parts.push(
            "On campus at College of Engineering Cherthala, Akash wears two big leadership hats:\n\n" +
              "• Head of Public Relations (TPC, 2024–Present) — steering company outreach, corporate decks, and placement drives.\n" +
              "• Lead Videographer (IEEE Student Branch, 2023–Present) — directing multi-camera event shoots, trailers, and color-graded releases."
          );
          addAction({ label: 'See Experience', type: 'scroll', target: '#leadership' });
          break;
        }
        case 'certifications': {
          parts.push(
            "Here are Akash's verified certifications:\n\n" +
              "• Cyber Security & Ethical Hacking — NIELIT Calicut (Grade S, Sep 2026)\n" +
              "• Netflix Clone Using HTML — DevTown & GDG VIT-AP (Jun 2025)\n" +
              "• Flutter App Development — Fawstech Innovations (Jun 2024)\n" +
              "• EV Design & Testing in VR — Techmaghi (Jun 2025)\n\nYou can actually open and inspect the PDFs right in the Archive section."
          );
          addAction({ label: 'Open Certifications', type: 'scroll', target: '#certifications' });
          break;
        }
        case 'about': {
          const pr = PORTFOLIO_KB.profile;
          parts.push(
            `Akash V G is a ${pr.degree} student at ${pr.college} in Kerala, India.\n\nWhat makes his work unique is how he treats software and film with the same craft — building practical AI and Flutter systems while directing visual stories with camera precision.`
          );
          addAction({ label: 'About Section', type: 'scroll', target: '#about' });
          addAction({ label: 'View Resume (CV)', type: 'resume' });
          break;
        }
        case 'arcade': {
          parts.push(
            "If you want a quick break, check out Section 05 — the Camera Hardware Arcade! It has 4 playable mini-games built right into the page: The Decisive Shutter, Halide Runner, Focus Puller, and Rangefinder Snipe."
          );
          addAction({ label: 'Try the Arcade', type: 'scroll', target: '#arcade' });
          break;
        }
        case 'resume': {
          parts.push(
            "Sure thing — you can preview Akash's full Resume (CV) PDF right here on the site or download a copy directly."
          );
          addAction({ label: 'Open Resume (CV)', type: 'resume' });
          break;
        }
        case 'contact': {
          const pr = PORTFOLIO_KB.profile;
          parts.push(
            `Akash is currently open to engineering roles, AI/software collaborations, and cinematography projects!\n\nYou can reach him directly at ${pr.email}, check his code on GitHub (@Akashvg2005), or connect on LinkedIn.`
          );
          addAction({ label: 'Go to Contact', type: 'scroll', target: '#contact' });
          addAction({ label: 'LinkedIn', type: 'url', target: pr.linkedin });
          addAction({ label: 'View Resume (CV)', type: 'resume' });
          break;
        }
      }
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
    const minDelay = new Promise((r) => setTimeout(r, 260));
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
}
