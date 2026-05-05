/* === SOKOBOT AI - CHAT INTERFACE LOGIC === */

/**
 * Sokogate AI Chat System
 * Handles conversational UI, context management, output generation
 */

class SokoBotChat {
  constructor() {
    this.messagesContainer = document.getElementById('messages');
    this.messageInput = document.getElementById('messageInput');
    this.sendBtn = document.getElementById('sendBtn');
    this.suggestions = document.getElementById('suggestions');
    this.currentLanguage = 'en';
    this.isTyping = false;
    this.sessionId = 'session_' + Date.now();
    this.conversationHistory = [];

    this.init();
  }

  init() {
    // Event listeners
    this.messageInput.addEventListener('input', () => this.toggleSendButton());
    this.messageInput.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // Focus input on load
    this.messageInput.focus();

    // Initialize with greeting if empty
    this.showSuggestions();
  }

  toggleSendButton() {
    this.sendBtn.disabled = this.messageInput.value.trim().length === 0;
  }

  handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  async sendMessage() {
    const text = this.messageInput.value.trim();
    if (!text || this.isTyping) return;

    // Clear input
    this.messageInput.value = '';
    this.toggleSendButton();
    this.autoResize(this.messageInput);

    // Add user message
    this.addMessage(text, 'user');
    this.conversationHistory.push({ role: 'user', content: text });

    // Hide suggestions
    this.hideSuggestions();

    // Show typing indicator
    this.showTyping();

    try {
      // Call AI agent backend
      const response = await fetch('/api/ai-agent/process-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          sessionId: this.sessionId,
          leadContext: { messages: this.conversationHistory }
        })
      });

      if (!response.ok) throw new Error('AI request failed');
      const data = await response.json();

      // Add AI response to conversation history
      this.conversationHistory.push({ role: 'assistant', content: data.response });

      // Build output cards if lead data present
      const outputs = [];
      if (data.leadInfo || data.score !== undefined) {
        const factors = [];
        if (data.leadInfo) {
          if (data.leadInfo.email) factors.push('Email provided');
          if (data.leadInfo.phone) factors.push('Phone provided');
          if (data.leadInfo.name) factors.push('Name identified');
          if (data.leadInfo.company) factors.push('Company identified');
        }
        if (data.intent) factors.push(`Intent: ${data.intent}`);
        outputs.push({
          type: 'lead_score',
          title: 'Lead Score Analysis',
          score: data.score,
          factors: factors.length ? factors : ['Analyzed from conversation']
        });
      }

      // Remove typing, add AI response
      this.hideTyping();
      this.addMessage(data.response, 'ai', outputs);
    } catch (error) {
      console.error('AI error:', error);
      this.hideTyping();
      this.addMessage(this.getLocalizedText('error_response'), 'ai');
    }
  }

  async generateResponse(userMessage) {
    // Simulated AI response logic
    // In production, this would call an actual AI API
    const lowerMsg = userMessage.toLowerCase();

    // Response templates
    const responses = {
      email: {
        text: this.getLocalizedText('email_response'),
        outputs: [{
          type: 'email',
          title: 'Draft Email',
          preview: this.getLocalizedText('email_preview'),
          content: this.getLocalizedText('email_content')
        }]
      },
      sms: {
        text: this.getLocalizedText('sms_response'),
        outputs: [{
          type: 'sms',
          title: 'SMS Draft',
          preview: this.getLocalizedText('sms_preview'),
          content: this.getLocalizedText('sms_content')
        }]
      },
      lead: {
        text: this.getLocalizedText('lead_response'),
        outputs: [{
          type: 'lead_score',
          title: 'Lead Score Analysis',
          preview: this.getLocalizedText('lead_preview'),
          score: 92,
          factors: ['Company size (10-50)', 'Industry match', 'Budget indicator']
        }]
      },
      campaign: {
        text: this.getLocalizedText('campaign_response'),
        outputs: [{
          type: 'campaign',
          title: 'Campaign Blueprint',
          preview: this.getLocalizedText('campaign_preview'),
          content: this.getLocalizedText('campaign_content')
        }]
      },
      analyze: {
        text: this.getLocalizedText('analysis_response'),
        outputs: [{
          type: 'analytics',
          title: 'Market Insights',
          preview: this.getLocalizedText('analysis_preview'),
          content: this.getLocalizedText('analysis_content')
        }]
      },
      swahili: {
        text: this.getLocalizedText('swahili_response'),
        outputs: [{
          type: 'sms',
          title: 'Ujumbe wa Swahili',
          preview: 'Habari! Tunashukuru kwa...',
          content: 'Habari! Samahani kama hatujateleza. Tunashukuru kwa kunionyesha kuhusu bidhaa zetu. Tungependa kukutana nawe kwa majadiliano zaidi. Tafadhali jibu.'
        }]
      }
    };

    // Determine intent
    if (lowerMsg.includes('email') || lowerMsg.includes('draft')) {
      return responses.email;
    } else if (lowerMsg.includes('sms') || lowerMsg.includes('text') || lowerMsg.includes('swahili')) {
      return responses.swahili;
    } else if (lowerMsg.includes('lead') || lowerMsg.includes('score')) {
      return responses.lead;
    } else if (lowerMsg.includes('campaign') || lowerMsg.includes('marketing')) {
      return responses.campaign;
    } else if (lowerMsg.includes('analyze') || lowerMsg.includes('trend') || lowerMsg.includes('market')) {
      return responses.analyze;
    } else {
      // Generic helpful response
      return {
        text: this.getLocalizedText('generic_response'),
        outputs: []
      };
    }
  }

  getLocalizedText(type) {
    const en = {
      email_response: "I've drafted a professional email for you. You can review, edit, and send it directly from here.",
      email_preview: "Partnership proposal for manufacturing distributor...",
      email_content: `Subject: Partnership Opportunity with Sokogate AI

Dear [Contact Name],

I hope this message finds you well. I'm reaching out from Sokogate AI to introduce our intelligent sales automation platform...

I believe we can help [Company Name] increase lead conversion by up to 60%. Would you be available for a brief call next week?

Best regards,
[Your Name]`,

      sms_response: "Here's a tailored SMS message in Swahili ready to send to your lead in Mombasa.",
      sms_preview: "3-part SMS sequence for textile distributors...",
      sms_content: `SMS 1/3:
"Habari! Hii ni Sokogate AI. Tunashukuru kwa kuonyesha kuvutia kuhusu bidhaa zetu za nguo."`,

      lead_response: "I've analyzed your recent leads and scored them based on fit and engagement. Top priority leads are highlighted below.",
      lead_preview: "Lead analysis for last month's 50 contacts...",
      campaign_response: "I've created a multi-channel campaign blueprint optimized for East African markets. Ready to launch.",
      campaign_preview: "7-day SMS + Email sequence for textile distributors...",
      analysis_response: "Market analysis complete. Here are the key insights for Nairobi's manufacturing sector.",
      analysis_preview: "Nairobi Manufacturing Trends Q4 2025...",

      swahili_response: "Nimeandika ujumbe wa Kiswahili kwa makusudi yako. Unaweza kukagua, kuhariri, na kutuma.",

       generic_response: "I'm here to help with sales automation, lead generation, email/SMS drafting, market analysis, and campaign management. What specific task can I assist you with?",
       error_response: "I'm sorry, I'm having trouble connecting. Please try again."
     };

    const sw = {
      email_response: "Nimeandika barua pepe kwa ajili yako. Unaweza kukagua, kuhariri, na kutuma moja kwa moja hapa.",
      email_preview: "Pendekezo la ushirikiano kwa muuzaji wa viwandani...",
      email_content: `Kichwa: Fursa ya Ushirikiano na Sokogate AI

[Contact Name],

Natumai ujumbe huu unakuta vizuri. Ninawasiliana na Sokogate AI kukujulisha kuhusu jukwaa letu la uautomatikaji wa mauzo...

Ninadhani tunaweza kusaidia [Company Name] kuongeza ubadilishaji wa wateja hadi 60%. Je, utaweza kupata muda wa simu ijayo?

Wako kwa heshima,
[Your Name]`,

      sms_response: "Hii ni ujumbe wa SMS uliopangwa kwa ajili yako. Tayari kwa kutuma kwa wateja Mombasa.",
      sms_preview: "Mfuatano wa ujumbe wa SMS kwa wauzaji wa nguo...",
      sms_content: `SMS 1/3:
"Habari! Hii ni Sokogate AI. Tunashukuru kwa kuonyesha kuhusu bidhaa zetu za nguo."`,

      lead_response: "Nimechambua wateja wako wa hivi karibuni na kuwapimia kwa msingi wa ufasaha na ushiriki. Vyema zaidi vimeorodheshwa hapa chini.",
      lead_preview: "Uchambuzi wa wateja wa mwezi uliopita...",
      campaign_response: "Nimeunda mpango wa kampeni wa njia nyingi uliopangwa kwa masoko ya Afrika Mashariki. Tayari kuanzishwa.",
      campaign_preview: "Mfuatano wa SMS + Barua Pepe kwa wauzaji wa nguo...",
      analysis_response: "Uchambuzi wa soko umekamilika. Haya ni maelezo muhimu kwa sekta ya viwandani Nairobi.",
      analysis_preview: "Mwelekeo wa Viwandani Nairobi Mwisho wa Mwaka 2025...",

      swahili_response: "Nimeandika ujumbe wa Kiswahili kwa makusudi yako. Unaweza kukagua, kuhariri, na kutuma.",

       generic_response: "Niko hapa kusaidia na uautomatikaji wa mauzo, utengenezaji wa wateja, kuandika barua pepe/SMS, uchambuzi wa soko, na usimamizi wa kampeni. Nini kazi maalum unaweza kunisaidia?",
       error_response: "Samahani, kuna tatizo la muunganisho. Tafadhali jaribu tena."
     };

    return (this.currentLanguage === 'sw' ? sw : en)[type] || en[type];
  }

  addMessage(text, sender, outputs = []) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let outputsHTML = '';
    if (outputs.length > 0) {
      outputsHTML = outputs.map(output => this.renderOutput(output)).join('');
    }

    messageDiv.innerHTML = `
      <div class="message-avatar">${sender === 'ai' ? 'AI' : 'YOU'}</div>
      <div class="message-content">
        <div class="message-bubble">
          ${this.formatMessage(text)}
          ${outputsHTML}
        </div>
        <div class="message-time">${time}</div>
      </div>
    `;

    this.messagesContainer.appendChild(messageDiv);
    this.scrollToBottom();
  }

  renderOutput(output) {
    if (output.type === 'lead_score') {
      const factorsHtml = output.factors && output.factors.length
        ? `<div class="score-factors">${output.factors.join(' • ')}</div>`
        : '';
      return `
        <div class="output-card">
          <div class="output-card-header">
            <div class="output-label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              ${output.title}
            </div>
            <span class="output-card-type">Lead Score</span>
          </div>
          <div class="output-card-body">
            <div class="lead-score-card">
              <div class="score-circle">${output.score}</div>
              <div class="score-details">
                <div class="score-label">High Priority Lead</div>
                ${factorsHtml}
              </div>
            </div>
          </div>
          <div class="output-actions">
            <button class="output-btn edit" onclick="editLead(${output.score})">Edit Details</button>
            <button class="output-btn deploy" onclick="assignLead(${output.score})">Assign to Team</button>
          </div>
        </div>
      `;
    } else {
      return `
        <div class="output-card">
          <div class="output-card-header">
            <div class="output-label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              ${output.title}
            </div>
            <span class="output-card-type">${output.type.toUpperCase()}</span>
          </div>
            <span class="output-card-type">${output.type.toUpperCase()}</span>
          </div>
          <div class="output-card-body">
            <div class="output-content">${this.escapeHtml(output.content || output.preview)}</div>
          </div>
          <div class="output-actions">
            <button class="output-btn copy" onclick="copyToClipboard('${(output.content || output.preview).replace(/'/g, "\\'")}')">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
              Copy
            </button>
            <button class="output-btn edit" onclick="editContent('${output.type}')">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit
            </button>
            <button class="output-btn send" onclick="deployContent('${output.type}')">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
              Send
            </button>
          </div>
        </div>
      `;
    }
  }

  formatMessage(text) {
    // Convert newlines to <br>, URLs to links, basic formatting
    return text
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    let escaped = div.innerHTML;
    // Convert newlines to <br> for preserved line breaks
    escaped = escaped.replace(/\n/g, '<br>');
    return escaped;
  }

  showTyping() {
    this.isTyping = true;
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
      <div class="message-avatar">AI</div>
      <div class="message-content">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    `;
    this.messagesContainer.appendChild(typingDiv);
    this.scrollToBottom();
  }

  hideTyping() {
    this.isTyping = false;
    const typing = document.getElementById('typingIndicator');
    if (typing) typing.remove();
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  showSuggestions() {
    if (this.suggestions) this.suggestions.style.display = 'block';
  }

  hideSuggestions() {
    if (this.suggestions) this.suggestions.style.display = 'none';
  }

  autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px';
  }

  setLanguage(lang) {
    this.currentLanguage = lang;
    document.getElementById('langEn').classList.toggle('active', lang === 'en');
    document.getElementById('langSw').classList.toggle('active', lang === 'sw');

    // Update placeholder
    this.messageInput.placeholder = lang === 'sw'
      ? 'Mwuliza SokoBot kuhusu mauzo yako...'
      : 'Ask SokoBot anything about your sales...';
  }
}

// Initialize chat
let chat;
document.addEventListener('DOMContentLoaded', () => {
  chat = new SokoBotChat();
});

// Global functions for inline handlers
function sendMessage() {
  chat.sendMessage();
}

function sendSuggestion(text) {
  chat.messageInput.value = text;
  chat.sendMessage();
}

function quickAction(action) {
  const prompts = {
    draftEmail: 'Draft a professional outreach email for a new lead in the manufacturing sector',
    scoreLeads: 'Analyze and score my top 50 leads from the last 30 days',
    analyzeMarket: 'What are the current trends in Nairobi\'s textile manufacturing industry?',
    createCampaign: 'Create a 5-step SMS campaign for agricultural suppliers in Kisumu'
  };
  chat.messageInput.value = prompts[action] || action;
  chat.sendMessage();
}

function setLanguage(lang) {
  chat.setLanguage(lang);
}

function clearChat() {
  if (confirm('Clear all messages? This cannot be undone.')) {
    const messages = document.getElementById('messages');
    messages.innerHTML = '';
    chat.showSuggestions();
  }
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showNotification('Copied to clipboard!');
  });
}

function editContent(type) {
  showNotification(`Opening ${type} editor...`);
  // In full app: open modal or navigate to editor
}

function deployContent(type) {
  showNotification(`${type.charAt(0).toUpperCase() + type.slice(1)} queued for deployment!`);
  // In full app: open deployment wizard
}

function editLead(score) {
  showNotification(`Opening lead details (Score: ${score})...`);
}

function assignLead(score) {
  showNotification(`Lead assigned to your team`);
}

 function showNotification(message) {
   // Create toast notification
   const toast = document.createElement('div');
   toast.style.cssText = `
     position: fixed;
     bottom: 20px;
     left: 50%;
     transform: translateX(-50%);
     background: var(--color-primary-800);
     color: white;
     padding: 12px 24px;
     border-radius: 8px;
     font-size: 14px;
     font-weight: 500;
     z-index: 10000;
     box-shadow: 0 4px 12px rgba(0,0,0,0.2);
     animation: slideUp 0.3s ease-out;
   `;
   toast.textContent = message;
   document.body.appendChild(toast);

   setTimeout(() => {
     toast.style.animation = 'fadeIn 0.3s ease-out reverse';
     setTimeout(() => toast.remove(), 300);
   }, 2000);
 }

// Handle keyboard shortcut to focus chat
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === '/') {
    e.preventDefault();
    document.getElementById('messageInput').focus();
  }
});
