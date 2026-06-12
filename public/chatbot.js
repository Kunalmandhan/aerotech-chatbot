/**
 * TechNova AI Support — Clean Professional Chatbot
 * Powered by Gemini AI · Voice Input · Theme Toggle
 */

/* ═══════════ PARTICLES ═══════════ */
(function initParticles() {
  const c = document.getElementById('particleCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  let pts = [], w, h;

  function resize() { w = c.width = innerWidth; h = c.height = innerHeight; }
  function create() {
    return { x: Math.random()*w, y: Math.random()*h, s: Math.random()*1.5+0.5, dx: (Math.random()-0.5)*0.25, dy: (Math.random()-0.5)*0.25, o: Math.random()*0.3+0.1, hue: Math.random()>0.5?260:190 };
  }
  function init() { pts = Array.from({ length: Math.min(Math.floor(w*h/20000), 60) }, create); }

  function draw() {
    ctx.clearRect(0,0,w,h);
    for (const p of pts) {
      p.x += p.dx; p.y += p.dy;
      if (p.x<0) p.x=w; if (p.x>w) p.x=0;
      if (p.y<0) p.y=h; if (p.y>h) p.y=0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s, 0, Math.PI*2);
      ctx.fillStyle = `hsla(${p.hue},70%,70%,${p.o})`;
      ctx.fill();
    }
    for (let i=0; i<pts.length; i++)
      for (let j=i+1; j<pts.length; j++) {
        const d = Math.hypot(pts[i].x-pts[j].x, pts[i].y-pts[j].y);
        if (d<110) { ctx.beginPath(); ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y); ctx.strokeStyle=`rgba(99,102,241,${0.05*(1-d/110)})`; ctx.lineWidth=0.5; ctx.stroke(); }
      }
    requestAnimationFrame(draw);
  }

  resize(); init(); draw();
  addEventListener('resize', () => { resize(); init(); });
})();

/* ═══════════ DOM ═══════════ */
const $ = id => document.getElementById(id);
const dom = {
  messages: $('messagesContainer'),
  chatBody: $('chatBody'),
  input: $('userInput'),
  sendBtn: $('sendBtn'),
  clearBtn: $('clearBtn'),
  sidebar: $('sidebar'),
  menuBtn: $('menuBtn'),
  sidebarToggle: $('sidebarToggle'),
  micBtn: $('micBtn'),
  themeToggle: $('themeToggle'),
  toasts: $('toastContainer'),
  headerStatus: $('headerStatus'),
  aiStatus: $('aiStatus'),
};

/* ═══════════ STATE ═══════════ */
const state = { history: [], busy: false, aiEnabled: false };

/* ═══════════ INIT ═══════════ */
(async function init() {
  initTheme();
  initVoice();
  initListeners();
  dom.input.focus();

  // Check if AI is available
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    state.aiEnabled = data.aiEnabled;
  } catch(e) {}

  // Load history from localStorage
  const savedHistory = localStorage.getItem('aerotech-chat-history');
  if (savedHistory) {
    try {
      state.history = JSON.parse(savedHistory) || [];
      if (state.history.length > 0) {
        const wc = $('welcomeCard');
        if (wc) wc.style.display = 'none';

        // Render past messages instantly without saving duplicates
        for (const msg of state.history) {
          if (msg.role === 'user') {
            addUserMessage(msg.text, false);
          } else {
            addBotMessage(msg.text, false, true);
          }
        }
      } else {
        renderWelcome();
        triggerWelcomeMessage();
      }
    } catch (e) {
      renderWelcome();
      triggerWelcomeMessage();
    }
  } else {
    renderWelcome();
    triggerWelcomeMessage();
  }
})();

function triggerWelcomeMessage() {
  setTimeout(() => {
    if (state.history.length === 0) {
      addBotMessage("Hi there! I'm **Nexus**, your AeroTech support assistant. Ask me anything about our products, pricing, shipping, or support — I'm here to help!");
    }
  }, 800);
}

/* ═══════════ SEND MESSAGE ═══════════ */
async function sendMessage(text) {
  if (state.busy || !text.trim()) return;
  const msg = text.trim();

  // Hide welcome
  const wc = $('welcomeCard');
  if (wc) wc.style.display = 'none';

  addUserMessage(msg);

  state.busy = true;
  dom.input.disabled = true;
  dom.sendBtn.disabled = true;

  showTyping();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg, history: state.history.slice(-20) })
    });

    const data = await res.json();
    hideTyping();

    const reply = data.reply || "Sorry, I couldn't process that. Please try again.";
    addBotMessage(reply);

  } catch (err) {
    hideTyping();
    addBotMessage("Sorry, I'm having trouble connecting. Please try again in a moment.");
  }

  state.busy = false;
  dom.input.disabled = false;
  dom.sendBtn.disabled = true;
  dom.input.focus();
}

/* ═══════════ PRODUCTS CATALOG DATA ═══════════ */
const PRODUCTS = {
  'AeroTech X15 Pro': { name: 'AeroTech X15 Pro', price: '$899', category: 'Smartphones', specs: ['6.7" OLED Display', '200MP Triple Camera', 'Snapdragon 8 Gen 3', '512GB Storage'], emoji: '📱' },
  'AeroTech X15': { name: 'AeroTech X15', price: '$649', category: 'Smartphones', specs: ['6.1" OLED Display', '108MP Dual Camera', '256GB Storage'], emoji: '📱' },
  'AeroTech Lite': { name: 'AeroTech Lite', price: '$349', category: 'Smartphones', specs: ['6.5" LCD Screen', '64MP Camera', '5500mAh Battery'], emoji: '📱' },
  'ProBook Ultra 16': { name: 'ProBook Ultra 16', price: '$1,299', category: 'Laptops', specs: ['16" 4K OLED', 'Intel Core i9', '32GB RAM / RTX 4060', '2 Yr Warranty'], emoji: '💻' },
  'ProBook Air 14': { name: 'ProBook Air 14', price: '$799', category: 'Laptops', specs: ['14" 2K Screen', 'Intel Core i7', '16GB RAM', '20hr Battery'], emoji: '💻' },
  'ProBook Student': { name: 'ProBook Student', price: '$499', category: 'Laptops', specs: ['15.6" FHD Screen', 'Intel Core i5', '8GB RAM', 'Free Office 365'], emoji: '💻' },
  'NovaBuds Pro': { name: 'NovaBuds Pro', price: '$199', category: 'Audio', specs: ['Active Noise Cancellation', '36hr Battery with Case', 'Hi-Res Audio'], emoji: '🎧' },
  'NovaBuds Air': { name: 'NovaBuds Air', price: '$99', category: 'Audio', specs: ['Open-ear Comfort', '32hr Battery Life'], emoji: '🎧' },
  'NovaSound Bar': { name: 'NovaSound Bar', price: '$349', category: 'Audio', specs: ['Dolby Atmos 3D Sound', '240W Power Output', 'HDMI ARC'], emoji: '🔊' },
  'NovaWatch Elite': { name: 'NovaWatch Elite', price: '$399', category: 'Smartwatches', specs: ['ECG Heart Health', 'Built-in GPS', '7-day Battery'], emoji: '⌚' },
  'NovaWatch Fit': { name: 'NovaWatch Fit', price: '$199', category: 'Smartwatches', specs: ['SpO2 Tracking', '10-day Battery', '100+ Workouts'], emoji: '⌚' },
  'NovaCam 4K': { name: 'NovaCam 4K', price: '$149', category: 'Accessories', specs: ['4K Ultra HD', 'Wide Angle Lens'], emoji: '📷' },
  'NovaHub USB-C': { name: 'NovaHub USB-C', price: '$79', category: 'Accessories', specs: ['8-in-1 Expansion', '100W Pass-through Power'], emoji: '🔌' },
  'NovaCharger 100W': { name: 'NovaCharger 100W', price: '$49', category: 'Accessories', specs: ['GaN Fast Charging', 'Dual USB-C Ports'], emoji: '⚡' }
};

function detectProducts(text) {
  const lowercaseText = text.toLowerCase();
  const searchMap = [
    { key: 'x15 pro', id: 'AeroTech X15 Pro' },
    { key: 'x15', id: 'AeroTech X15' },
    { key: 'lite', id: 'AeroTech Lite' },
    { key: 'probook ultra', id: 'ProBook Ultra 16' },
    { key: 'probook air', id: 'ProBook Air 14' },
    { key: 'probook student', id: 'ProBook Student' },
    { key: 'novabuds pro', id: 'NovaBuds Pro' },
    { key: 'novabuds air', id: 'NovaBuds Air' },
    { key: 'novasound', id: 'NovaSound Bar' },
    { key: 'novawatch elite', id: 'NovaWatch Elite' },
    { key: 'novawatch fit', id: 'NovaWatch Fit' },
    { key: 'novacam', id: 'NovaCam 4K' },
    { key: 'novahub', id: 'NovaHub USB-C' },
    { key: 'novacharger', id: 'NovaCharger 100W' }
  ];

  const matchedIds = new Set();
  
  for (const item of searchMap) {
    if (lowercaseText.includes(item.key)) {
      if (item.key === 'x15' && lowercaseText.includes('x15 pro')) {
        const x15Count = (lowercaseText.match(/x15/g) || []).length;
        const x15ProCount = (lowercaseText.match(/x15 pro/g) || []).length;
        if (x15Count <= x15ProCount) {
          continue;
        }
      }
      matchedIds.add(item.id);
    }
  }

  return Array.from(matchedIds).map(id => PRODUCTS[id]);
}

function renderProductCards(products) {
  if (!products || products.length === 0) return '';
  
  return `
    <div class="product-cards-container">
      ${products.map(p => `
        <div class="product-card">
          <div class="product-card-header">
            <div class="product-card-icon">${p.emoji}</div>
            <div class="product-card-title-wrap">
              <span class="product-card-category">${p.category}</span>
              <span class="product-card-title">${p.name}</span>
            </div>
          </div>
          <div class="product-card-price">${p.price}</div>
          <div class="product-card-specs">
            ${p.specs.map(spec => `
              <div class="product-card-spec-item">${spec}</div>
            `).join('')}
          </div>
          <div class="product-card-actions">
            <button class="product-card-btn compare" onclick="compareProduct('${p.name}')">Compare</button>
            <button class="product-card-btn buy" onclick="buyProduct('${p.name}')">Buy Now</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

window.buyProduct = function(name) {
  toast(`🛒 Mock Checkout: Added ${name} to your cart!`);
};

window.compareProduct = function(name) {
  const query = `Tell me more about the ${name} and how it compares to other models.`;
  dom.input.value = query;
  sendMessage(query);
  dom.input.value = '';
  resize();
};

/* ═══════════ RENDER MESSAGES ═══════════ */
function addBotMessage(text, saveToHistory = true, instant = false) {
  const row = el('div', 'message-row bot');
  row.innerHTML = `
    <div class="message-avatar">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    </div>
    <div class="message-content">
      <div class="message-bubble"></div>
      <div class="message-footer">
        <span class="message-time">Nexus · ${timeNow()}</span>
        <button class="speak-btn" onclick="toggleSpeech(this, this.getAttribute('data-text'))" data-text="${esc(text)}" aria-label="Speak response">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          </svg>
        </button>
      </div>
    </div>`;
  dom.messages.appendChild(row);
  scrollDown();

  const bubble = row.querySelector('.message-bubble');
  const contentWrapper = row.querySelector('.message-content');
  const footer = row.querySelector('.message-footer');
  const htmlContent = renderMd(text);

  if (saveToHistory) {
    state.history.push({ role: 'bot', text });
    saveSessionHistory();
  }

  if (instant) {
    bubble.innerHTML = htmlContent;
    const matchedProducts = detectProducts(text);
    if (matchedProducts.length > 0) {
      row.classList.add('has-cards');
      const cardsHtml = renderProductCards(matchedProducts);
      const cardsDiv = el('div', 'product-cards-wrapper');
      cardsDiv.innerHTML = cardsHtml;
      contentWrapper.insertBefore(cardsDiv, footer);
    }
    scrollDown();
    return;
  }

  let index = 0;
  let currentHtml = '';
  const speed = 10; // Speed of typing in milliseconds

  function type() {
    if (index >= htmlContent.length) {
      bubble.innerHTML = htmlContent; // Set final clean HTML (removes cursor)
      scrollDown();

      // Detect and render product cards after typing completes
      const matchedProducts = detectProducts(text);
      if (matchedProducts.length > 0) {
        row.classList.add('has-cards');
        const cardsHtml = renderProductCards(matchedProducts);
        const cardsDiv = el('div', 'product-cards-wrapper');
        cardsDiv.innerHTML = cardsHtml;
        contentWrapper.insertBefore(cardsDiv, footer);
        scrollDown();
        setTimeout(scrollDown, 80); // Ensure scroll bottom handles layout changes
      }
      return;
    }

    // If we hit an HTML tag, skip over it and render it instantly
    if (htmlContent[index] === '<') {
      const tagEnd = htmlContent.indexOf('>', index);
      if (tagEnd !== -1) {
        currentHtml += htmlContent.slice(index, tagEnd + 1);
        index = tagEnd + 1;
        type(); // Call recursively immediately to not pause on tags
        return;
      }
    }

    // Append standard character
    currentHtml += htmlContent[index];
    bubble.innerHTML = currentHtml + '▊';
    index++;

    // Scroll down if close to bottom
    const container = dom.messages;
    const isNearBottom = container.scrollHeight - container.clientHeight - container.scrollTop < 120;
    if (isNearBottom) {
      scrollDown();
    }

    setTimeout(type, speed);
  }

  type();
}

function addUserMessage(text, saveToHistory = true) {
  const row = el('div', 'message-row user');
  row.innerHTML = `
    <div class="message-avatar">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
      </svg>
    </div>
    <div class="message-content">
      <div class="message-bubble">${esc(text)}</div>
      <span class="message-time">${timeNow()}</span>
    </div>`;
  dom.messages.appendChild(row);
  scrollDown();

  if (saveToHistory) {
    state.history.push({ role: 'user', text });
    saveSessionHistory();
  }
}

function showTyping() {
  const row = el('div', 'message-row bot');
  row.id = 'typingRow';
  row.innerHTML = `
    <div class="message-avatar">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    </div>
    <div class="message-content">
      <div class="message-bubble"><div class="typing-indicator"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div></div>
    </div>`;
  dom.messages.appendChild(row);
  scrollDown();
}

function hideTyping() {
  const t = $('typingRow');
  if (t) t.remove();
}

function renderWelcome() {
  const card = el('div', 'welcome-card');
  card.id = 'welcomeCard';
  const chips = [
    ['🛍️', 'Products', 'Show me all your products'],
    ['💰', 'Pricing', 'What are your prices and deals?'],
    ['📦', 'Shipping', 'How does shipping work?'],
    ['📱', 'Phones', 'Compare your smartphones'],
    ['💻', 'Laptops', 'Which laptop should I get?'],
    ['📞', 'Support', 'How can I contact you?'],
  ];
  card.innerHTML = `
    <div class="welcome-icon">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    </div>
    <h2>Welcome to AeroTech</h2>
    <p>AI-powered support for all your electronics needs. Ask me anything!</p>
    <div class="welcome-features">
      ${chips.map(([icon, label, q]) => `<div class="feature-chip" onclick="ask('${q}')"><div class="feature-chip-icon">${icon}</div><div class="feature-chip-text">${label}</div></div>`).join('')}
    </div>`;
  dom.messages.appendChild(card);
}

/* ═══════════ HELPERS ═══════════ */
function ask(text) { dom.input.value = text; sendMessage(text); dom.input.value = ''; resize(); }

function saveSessionHistory() {
  try {
    localStorage.setItem('aerotech-chat-history', JSON.stringify(state.history));
  } catch (e) {
    console.warn('Failed to save chat history to localStorage', e);
  }
}

function clearChat() {
  const synth = window.speechSynthesis;
  if (synth) synth.cancel();
  dom.messages.innerHTML = '';
  state.history = [];
  try {
    localStorage.removeItem('aerotech-chat-history');
  } catch (e) {}
  renderWelcome();
  toast('Chat cleared');
}

let currentUtterance = null;
let currentActiveSpeakBtn = null;

window.toggleSpeech = function(btn, textToSpeak) {
  const synth = window.speechSynthesis;
  if (!synth) {
    toast('Text-to-speech is not supported in this browser.');
    return;
  }

  if (btn.classList.contains('speaking')) {
    synth.cancel();
    btn.classList.remove('speaking');
    currentUtterance = null;
    currentActiveSpeakBtn = null;
    toast('Speech stopped');
    return;
  }

  if (currentActiveSpeakBtn) {
    currentActiveSpeakBtn.classList.remove('speaking');
  }
  synth.cancel();

  const cleanText = textToSpeak
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/`/g, '')
    .replace(/^[•\-]\s/gm, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\n/g, ' ');

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = 1.05;
  utterance.pitch = 1.05;

  const voices = synth.getVoices();
  const femaleVoice = voices.find(v => v.name.toLowerCase().includes('google') && v.name.toLowerCase().includes('female')) || 
                      voices.find(v => v.name.toLowerCase().includes('female')) ||
                      voices.find(v => v.lang.startsWith('en-'));
  if (femaleVoice) {
    utterance.voice = femaleVoice;
  }

  utterance.onend = () => {
    btn.classList.remove('speaking');
    if (currentActiveSpeakBtn === btn) {
      currentActiveSpeakBtn = null;
      currentUtterance = null;
    }
  };

  utterance.onerror = (e) => {
    if (e.error !== 'interrupted') {
      btn.classList.remove('speaking');
    }
  };

  btn.classList.add('speaking');
  currentActiveSpeakBtn = btn;
  currentUtterance = utterance;

  synth.speak(utterance);
  toast('🔊 Reading response...');
};

function renderMd(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^[•\-]\s(.+)$/gm, '<li>$1</li>')
    .replace(/^\d+\.\s(.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`)
    .replace(/\|(.+)\|\n\|[-| :]+\|\n((?:\|.+\|\n?)+)/g, (_, h, r) => {
      const th = h.split('|').filter(c=>c.trim()).map(c=>`<th>${c.trim()}</th>`).join('');
      const tr = r.trim().split('\n').map(row => '<tr>'+row.split('|').filter(c=>c.trim()).map(c=>`<td>${c.trim()}</td>`).join('')+'</tr>').join('');
      return `<table class="msg-table"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table>`;
    })
    .replace(/\n/g, '<br>');
}

function el(tag, cls) { const e = document.createElement(tag); e.className = cls; return e; }
function esc(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
function timeNow() { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function scrollDown() { requestAnimationFrame(() => { dom.chatBody.scrollTop = dom.chatBody.scrollHeight; }); }
function toast(msg, ms=2500) {
  const t = el('div','toast'); t.textContent = msg; dom.toasts.appendChild(t);
  setTimeout(() => { t.classList.add('exit'); setTimeout(() => t.remove(), 300); }, ms);
}
function resize() { dom.input.style.height = 'auto'; dom.input.style.height = Math.min(dom.input.scrollHeight, 120)+'px'; }

/* ═══════════ THEME ═══════════ */
function initTheme() {
  if (localStorage.getItem('aerotech-theme') === 'light') document.documentElement.setAttribute('data-theme', 'light');
  dom.themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('aerotech-theme', next);
    toast(next === 'light' ? '☀️ Light mode' : '🌙 Dark mode');
  });
}

/* ═══════════ VOICE ═══════════ */
function initVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    dom.micBtn.style.display = 'none'; // Hide if browser doesn't support it
    return;
  }

  const rec = new SR();
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = 'en-US';

  let active = false;
  let silenceTimer = null;

  function resetSilenceTimer() {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      if (active) {
        toast('Speech recognition timed out');
        stopListening(false); // Stop without sending since they stopped talking
      }
    }, 8000); // 8 seconds of absolute silence auto-stops
  }

  rec.onstart = () => {
    active = true;
    dom.micBtn.classList.add('recording');
    dom.input.placeholder = '🎙️ Listening... Speak now';
    toast('Microphone listening...');
    resetSilenceTimer();
  };

  rec.onresult = e => {
    resetSilenceTimer();
    let interim = '';
    let final = '';

    for (let i = 0; i < e.results.length; ++i) {
      if (e.results[i].isFinal) {
        final += e.results[i][0].transcript;
      } else {
        interim += e.results[i][0].transcript;
      }
    }

    if (final || interim) {
      dom.input.value = (final + ' ' + interim).trim();
      dom.sendBtn.disabled = !dom.input.value.trim();
      resize();
    }
  };

  rec.onend = () => {
    if (active) {
      stopListening(true);
    }
  };

  rec.onerror = e => {
    if (e.error !== 'no-speech' && e.error !== 'aborted') {
      toast(`Voice error: ${e.error}`);
    }
    stopListening(false);
  };

  function startListening() {
    dom.input.value = '';
    rec.start();
  }

  function stopListening(shouldSend = true) {
    active = false;
    clearTimeout(silenceTimer);
    rec.abort(); // Force stop SpeechRecognition
    dom.micBtn.classList.remove('recording');
    dom.input.placeholder = 'Ask Nexus anything...';
    
    const text = dom.input.value.trim();
    if (shouldSend && text) {
      sendMessage(text);
      dom.input.value = '';
      dom.sendBtn.disabled = true;
      resize();
    }
  }

  dom.micBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (active) {
      stopListening(true); // Send what was spoken
    } else {
      startListening();
    }
  });
}

/* ═══════════ LISTENERS ═══════════ */
function initListeners() {
  // Input
  dom.input.addEventListener('input', () => { resize(); dom.sendBtn.disabled = !dom.input.value.trim(); });
  dom.input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (dom.input.value.trim()) { sendMessage(dom.input.value); dom.input.value = ''; dom.sendBtn.disabled = true; resize(); } }
  });
  dom.sendBtn.addEventListener('click', () => { if (dom.input.value.trim()) { sendMessage(dom.input.value); dom.input.value = ''; dom.sendBtn.disabled = true; resize(); } });

  // Clear
  dom.clearBtn.addEventListener('click', clearChat);

  // Quick replies
  document.querySelectorAll('.quick-reply-btn').forEach(b => b.addEventListener('click', () => ask(b.dataset.q)));

  // Sidebar nav
  document.querySelectorAll('.nav-item').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      b.classList.add('active');
      ask(b.dataset.q);
      if (innerWidth <= 768) closeSidebar();
    });
  });

  // Mobile sidebar
  let overlay = null;
  dom.menuBtn.addEventListener('click', () => {
    dom.sidebar.classList.add('open');
    if (!overlay) { overlay = el('div','sidebar-overlay active'); overlay.addEventListener('click', closeSidebar); document.body.appendChild(overlay); }
  });

  function closeSidebar() {
    dom.sidebar.classList.remove('open');
    if (overlay) { overlay.remove(); overlay = null; }
  }
  dom.sidebarToggle.addEventListener('click', closeSidebar);
  window.closeSidebar = closeSidebar;
}
