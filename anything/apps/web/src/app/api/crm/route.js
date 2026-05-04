import { calculateLeadScore, analyzeIntent, qualifyLead } from "@/lib/ai-nlp";

/**
 * CRM Integration Endpoints
 * Sync leads with external CRM systems (HubSpot, Salesforce)
 */

// In-memory store for demo purposes
// In production, use a proper database
let leads = [];
let analytics = {
  totalProcessed: 0,
  qualifiedCount: 0,
  conversionRate: 0
};

// HubSpot integration
async function syncToHubSpot(leadData, apiKey) {
  try {
    const response = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        properties: {
          email: leadData.email,
          firstname: leadData.name?.split(' ')[0] || '',
          lastname: leadData.name?.split(' ').slice(1).join(' ') || '',
          company: leadData.company || '',
          phone: leadData.phone || '',
          lead_status: leadData.qualification?.isQualified ? 'qualified' : 'new',
          hs_latest_source: 'sokogate_ai_agent'
        }
      })
    });
    
    if (!response.ok) throw new Error('HubSpot sync failed');
    
    const result = await response.json();
    return { success: true, crm_id: result.id };
  } catch (error) {
    console.error('HubSpot sync error:', error);
    return { success: false, error: error.message };
  }
}

// Salesforce integration
async function syncToSalesforce(leadData, accessToken, instanceUrl) {
  try {
    const response = await fetch(`${instanceUrl}/services/data/v58.0/sobjects/Lead`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        FirstName: leadData.name?.split(' ')[0] || '',
        LastName: leadData.name?.split(' ').slice(1).join(' ') || '',
        Email: leadData.email || '',
        Company: leadData.company || '',
        Phone: leadData.phone || '',
        Status: leadData.qualification?.isQualified ? 'Qualified' : 'New'
      })
    });
    
    if (!response.ok) throw new Error('Salesforce sync failed');
    
    const result = await response.json();
    return { success: true, crm_id: result.id };
  } catch (error) {
    console.error('Salesforce sync error:', error);
    return { success: false, error: error.message };
  }
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    
    if (action === 'analytics') {
      return Response.json({
        totalLeads: leads.length,
        qualifiedLeads: analytics.qualifiedCount,
        conversionRate: analytics.conversionRate,
        avgScore: leads.reduce((sum, l) => sum + (l.score || 0), 0) / leads.length || 0
      });
    }
    
    return Response.json(leads);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, ...data } = body;
    
    switch (action) {
      case 'capture_lead':
        return await captureLead(data);
      case 'sync_crm':
        return await syncToCRM(data);
      case 'qualify':
        return await qualifyLeadData(data);
      default:
        return Response.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('CRM API error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

async function captureLead(data) {
  const { message, name, email, phone, company, sessionId } = data;
  
  // Analyze the lead with NLP
  const intent = await analyzeIntent(message || '');
  const score = calculateLeadScore(message || '');
  const sentiment = await (await import('@/lib/ai-nlp')).analyzeSentiment(message || '');
  const qualification = qualifyLead(score, intent, sentiment);
  
  const lead = {
    id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: name || '',
    email: email || '',
    phone: phone || '',
    company: company || '',
    message: message || '',
    score,
    intent,
    sentiment,
    qualification,
    sessionId,
    status: 'New',
    createdAt: new Date().toISOString()
  };
  
  leads.push(lead);
  analytics.totalProcessed++;
  
  if (qualification.isQualified) {
    analytics.qualifiedCount++;
  }
  
  analytics.conversionRate = (analytics.qualifiedCount / analytics.totalProcessed) * 100;
  
  return Response.json(lead);
}

async function syncToCRM(data) {
  const { lead, crmType, crmCredentials } = data;
  
  switch (crmType) {
    case 'hubspot':
      return Response.json(await syncToHubSpot(lead, crmCredentials.apiKey));
    case 'salesforce':
      return Response.json(await syncToSalesforce(
        lead, 
        crmCredentials.accessToken, 
        crmCredentials.instanceUrl
      ));
    default:
      return Response.json({ error: 'Unsupported CRM type' }, { status: 400 });
  }
}

async function qualifyLeadData(data) {
  const { leadId, message } = data;
  
  const lead = leads.find(l => l.id === leadId);
  if (!lead) {
    return Response.json({ error: 'Lead not found' }, { status: 404 });
  }
  
  const newIntent = await analyzeIntent(message);
  const newScore = calculateLeadScore(message, lead.messages || []);
  const qualification = qualifyLead(newScore, newIntent, 'neutral');
  
  lead.score = newScore;
  lead.intent = newIntent;
  lead.qualification = qualification;
  
  if (qualification.isQualified) {
    analytics.qualifiedCount++;
    analytics.conversionRate = (analytics.qualifiedCount / analytics.totalProcessed) * 100;
  }
  
  return Response.json(qualification);
}