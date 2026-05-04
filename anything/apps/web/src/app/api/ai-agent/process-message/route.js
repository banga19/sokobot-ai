import { analyzeIntent, extractLeadInfo, calculateLeadScore } from "@/lib/ai-nlp";

export async function POST(request) {
  try {
    const { message, sessionId, leadContext } = await request.json();

    // Analyze intent using NLP
    const intent = await analyzeIntent(message);
    
    // Extract lead information if present
    const leadInfo = extractLeadInfo(message);
    
    // Calculate lead score based on conversation
    const score = calculateLeadScore(message, leadContext?.messages || []);

    // Generate AI response based on intent
    const response = generateResponse(intent, message);

    return Response.json({
      intent,
      response,
      leadInfo,
      score,
      nextAction: determineNextAction(intent, score),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI Agent error:", error);
    return Response.json({ error: "Processing failed" }, { status: 500 });
  }
}

function generateResponse(intent, message) {
  const responses = {
    pricing: "Our pricing starts at $29.99/month for Basic, $79.99/month for Premium, and $199.99/month for Enterprise. Which plan interests you most?",
    demo: "I'd be happy to schedule a demo! What day and time works best for you?",
    features: "Sokogate offers subscription-based procurement with pre-order capabilities, early access to products, and tiered discounts. What specific features would you like to know about?",
    purchase: "Great! I can help you get started right away. Let me check availability for your account.",
    objection: "I understand your concern. Let me address that for you.",
    general: "Thanks for reaching out! I'm here to help with any questions about our subscription services. What can I assist you with today?",
  };

  return responses[intent] || responses.general;
}

function determineNextAction(intent, score) {
  if (score >= 80) return "schedule_demo";
  if (score >= 60) return "follow_up_with_value_proposition";
  if (intent === "purchase") return "close_sale";
  return "continue_conversation";
}