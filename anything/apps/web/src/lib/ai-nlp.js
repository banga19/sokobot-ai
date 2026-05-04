/**
 * AI NLP Processing Library for Sales Lead Generation
 * Provides intent analysis, lead extraction, and scoring
 */

// Intent classification patterns
const INTENT_PATTERNS = {
  pricing: [
    /price/i, /cost/i, /how much/i, /budget/i, /\$/i, /expensive/i, /affordable/i,
    /pay/i, /payment/i, /subscription/i
  ],
  demo: [
    /demo/i, /trial/i, /test/i, /schedule/i, /meeting/i, /call/i, /show/i, /walkthrough/i
  ],
  features: [
    /feature/i, /capabilit/i, /what can/i, /how does/i, /function/i, /benefit/i
  ],
  purchase: [
    /buy/i, /purchase/i, /sign up/i, /get started/i, /ready/i, /order/i, /convert/i
  ],
  objection: [
    /but/i, /however/i, /concern/i, /worried/i, /problem/i, /issue/i, /not sure/i
  ],
};

// Sentiment analysis patterns
const POSITIVE_WORDS = [
  'interested', 'great', 'excellent', 'perfect', 'love', 'amazing', 'fantastic',
  'wonderful', 'helpful', 'thank', 'definitely', 'absolutely', 'certainly', 'yes'
];

const NEGATIVE_WORDS = [
  'not interested', 'too expensive', 'no budget', 'cant afford', 'spam', 'unhappy',
  'disappointed', 'concerned', 'worried', 'difficult', 'problem', 'angry', 'frustrated'
];

// Score indicators
const HIGH_INTENT_WORDS = ['ready', 'purchase', 'buy now', 'sign up', 'let me', 'im ready'];
const QUALIFIED_INDUSTRIES = ['technology', 'retail', 'manufacturing', 'healthcare', 'finance'];

/**
 * Analyze message intent
 */
export async function analyzeIntent(message) {
  const lowerMessage = message.toLowerCase();
  
  for (const [intent, patterns] of Object.entries(INTENT_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(lowerMessage)) {
        return intent;
      }
    }
  }
  
  return 'general';
}

/**
 * Extract lead information from conversation
 */
export function extractLeadInfo(message) {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
  const phoneRegex = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/;
  
  const info = {};
  
  const emailMatch = message.match(emailRegex);
  if (emailMatch) info.email = emailMatch[0];
  
  const phoneMatch = message.match(phoneRegex);
  if (phoneMatch) info.phone = phoneMatch[0];
  
  // Extract name if mentioned
  const nameMatch = message.match(/(?:i am|my name is|this is)\s+([a-z]+)/i);
  if (nameMatch) info.name = nameMatch[1];
  
  // Extract company if mentioned
  const companyMatch = message.match(/(?:from|at|with)\s+([a-z\s]+(?:corp|inc|ltd|llc)?)/i);
  if (companyMatch) info.company = companyMatch[1].trim();
  
  return info;
}

/**
 * Analyze sentiment
 */
export async function analyzeSentiment(message) {
  const lowerMessage = message.toLowerCase();
  let positive = 0;
  let negative = 0;
  
  for (const word of POSITIVE_WORDS) {
    if (lowerMessage.includes(word)) positive++;
  }
  
  for (const word of NEGATIVE_WORDS) {
    if (lowerMessage.includes(word)) negative++;
  }
  
  if (positive > negative) return 'positive';
  if (negative > positive) return 'negative';
  return 'neutral';
}

/**
 * Calculate lead score based on message content and conversation context
 */
export function calculateLeadScore(message, conversationHistory = []) {
  const lowerMessage = message.toLowerCase();
  let score = 50; // Base score
  
  // Intent-based scoring
  const intent = INTENT_PATTERNS.pricing.some(p => p.test(lowerMessage)) ? 'pricing' : null;
  if (intent === 'purchase') score += 30;
  if (intent === 'demo') score += 25;
  if (intent === 'pricing') score += 20;
  
  // High intent words boost score
  for (const word of HIGH_INTENT_WORDS) {
    if (lowerMessage.includes(word)) {
      score += 15;
      break;
    }
  }
  
  // Positive sentiment boost
  for (const word of POSITIVE_WORDS) {
    if (lowerMessage.includes(word)) {
      score += 5;
    }
  }
  
  // Industry qualification boost
  for (const industry of QUALIFIED_INDUSTRIES) {
    if (lowerMessage.includes(industry)) {
      score += 10;
      break;
    }
  }
  
  // Conversation depth bonus
  score += Math.min(conversationHistory.length * 3, 15);
  
  // Clamp score between 0-100
  return Math.min(Math.max(score, 0), 100);
}

/**
 * Determine lead qualification
 */
export function qualifyLead(score, intent, sentiment) {
  const isQualified = score >= 60;
  const reason = isQualified 
    ? `High engagement score (${score}) with ${intent} intent`
    : `Lead requires more nurturing (score: ${score})`;
  
  return {
    isQualified,
    score,
    reason,
    nextAction: isQualified ? 'schedule_demo' : 'nurture_lead'
  };
}

export default {
  analyzeIntent,
  extractLeadInfo,
  analyzeSentiment,
  calculateLeadScore,
  qualifyLead
};