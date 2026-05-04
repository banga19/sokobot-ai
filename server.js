require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static('public'));

// In-memory lead store
let leads = [];

// Import AI NLP module
const aiNlp = require('./src/lib/ai-nlp');

// Routes

// GET all leads
app.get('/api/leads', (req, res) => {
  res.json(leads);
});

// POST capture lead
app.post('/api/leads', (req, res) => {
  const { name, email, phone, message } = req.body;
  
  // Analyze with AI
  const score = aiNlp.calculateLeadScore(message || '');
  const intent = aiNlp.analyzeIntent(message || '');
  const leadInfo = aiNlp.extractLeadInfo(message || '');
  
  const lead = {
    id: `lead_${Date.now()}`,
    name,
    email,
    phone,
    message,
    score,
    intent,
    leadInfo,
    status: 'New',
    createdAt: new Date().toISOString()
  };
  
  leads.push(lead);
  res.json(lead);
});

// POST AI agent message processing
app.post('/api/ai-agent/process-message', async (req, res) => {
  const { message, sessionId } = req.body;
  
  const intent = await aiNlp.analyzeIntent(message);
  const score = aiNlp.calculateLeadScore(message);
  const leadInfo = aiNlp.extractLeadInfo(message);
  
  const responses = {
    pricing: "Our pricing starts at $29.99/month for Basic, $79.99/month for Premium, and $199.99/month for Enterprise. Which plan interests you most?",
    demo: "I'd be happy to schedule a demo! What day and time works best for you?",
    features: "Sokogate offers subscription-based procurement with pre-order capabilities. What specific features would you like to know about?",
    purchase: "Great! I can help you get started right away.",
    objection: "I understand your concern. Let me address that for you.",
    general: "Thanks for reaching out! How can I help you with our subscription services today?"
  };
  
  res.json({
    intent,
    response: responses[intent] || responses.general,
    leadInfo,
    score,
    nextAction: score >= 60 ? 'schedule_demo' : 'continue_conversation'
  });
});

// GET analytics
app.get('/api/analytics', (req, res) => {
  const total = leads.length;
  const qualified = leads.filter(l => l.score >= 60).length;
  
  res.json({
    totalLeads: total,
    qualifiedLeads: qualified,
    conversionRate: total > 0 ? (qualified / total * 100).toFixed(1) : 0,
    avgScore: leads.reduce((sum, l) => sum + l.score, 0) / total || 0
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Serve landing page at root
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Start server
app.listen(PORT, () => {
  console.log(`AI Sales Lead Agent running on port ${PORT}`);
  console.log(`Access the dashboard at http://localhost:${PORT}`);
});