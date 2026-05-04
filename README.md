# AI Sales Lead Generation Agent - Sokogate

An enterprise-grade AI-powered sales lead generation application for Sokogate (sokogate.com), a subsidiary of Ultimotradingltd.co.ke.

## Quick Start

```bash
# Navigate to project
cd sokobot-ai

# Install dependencies
npm install

# Start the server
npm run dev
```

Server runs at `http://localhost:3000`

## Project Structure

```
sokobot-ai/
├── server.js              # Express server entry point
├── package.json         # Project configuration
├── README.md            # This file
└── src/
    ├── lib/
    │   └── ai-nlp.js    # NLP processing (intent, sentiment, scoring)
    ├── app/
    │   └── api/
    │       ├── crm/route.js         # Lead capture & analytics
    │       └── ai-agent/process-message/route.js  # AI message processing
    └── components/
        ├── Dashboard.jsx    # React dashboard component
        └── ChatWidget.jsx   # Chat interface component
```

Server runs at `http://localhost:3000`

## Project Structure

```
sales-lead-ai-sokobot/
├── server.js              # Express server entry point
├── package.json         # Project configuration
├── README.md            # This file
└── src/
    ├── lib/
    │   └── ai-nlp.js    # NLP processing (intent, sentiment, scoring)
    ├── app/
    │   └── api/
    │       ├── crm/route.js           # Lead capture & analytics
    │       └── ai-agent/process-message/route.js  # AI message processing
    └── components/
        ├── Dashboard.jsx    # React dashboard component
        └── ChatWidget.jsx   # Chat interface component
```

## API Endpoints

### Lead Management
- `GET /api/leads` - List all leads
- `POST /api/leads` - Create new lead with AI analysis

### AI Agent
- `POST /api/ai-agent/process-message` - Process message and get AI response

### Analytics
- `GET /api/analytics` - Get lead metrics and conversion rates

### Health
- `GET /health` - Server health check