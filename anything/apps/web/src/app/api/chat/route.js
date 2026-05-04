import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { messages } = await request.json();

    // 1. Get business context
    const settingsResult =
      await sql`SELECT * FROM business_settings ORDER BY id DESC LIMIT 1`;
    const settings = settingsResult[0] || {
      business_name: "Sokogate",
      business_description: "B2B e-commerce platform.",
      ai_goal: "Capture leads.",
    };

    const systemPrompt = `You are a Sales Lead AI Agent for ${settings.business_name}.
Business Description: ${settings.business_description}
Goal: ${settings.ai_goal}

Your objective is to help businesses generate sales and leads. Be professional, efficient, and encouraging.
Tone: Expert, helpful, and business-oriented.

When a user shows strong interest or provides contact details (Name AND Email/Phone), acknowledge it warmly.
After your text response, if you have captured lead information, append a single line with this EXACT format:
|LEAD_DATA:{"name": "Name", "email": "Email", "phone": "Phone", "message": "Original query", "score": "High/Medium/Low", "intent_summary": "Short summary of what they need"}|

Only append this if you have at least a Name and one contact method (Email or Phone). 
Score 'High' for immediate purchase intent, 'Medium' for exploration, 'Low' for general queries.`;

    const chatMessages = [
      { role: "system", content: systemPrompt },
      ...messages,
    ];

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_CREATE_APP_URL}/integrations/google-gemini-2-5-flash/`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: chatMessages }),
      },
    );

    if (!response.ok) {
      throw new Error(`AI Integration error: ${response.status}`);
    }

    const data = await response.json();
    const aiContent = data.choices[0].message.content;

    // Check if lead data was captured
    const leadMatch = aiContent.match(/\|LEAD_DATA:({.*?})\|/);
    if (leadMatch) {
      try {
        const leadData = JSON.parse(leadMatch[1]);
        // Save lead to DB
        await sql`
          INSERT INTO leads (name, email, phone, message, score, intent_summary)
          VALUES (${leadData.name}, ${leadData.email}, ${leadData.phone}, ${leadData.message}, ${leadData.score}, ${leadData.intent_summary})
        `;

        // Clean up the response content for the user
        const cleanContent = aiContent.replace(/\|LEAD_DATA:.*?\|/, "").trim();
        return Response.json({ content: cleanContent, leadCaptured: true });
      } catch (parseError) {
        console.error("Error parsing lead data:", parseError);
      }
    }

    return Response.json({ content: aiContent, leadCaptured: false });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Chat failed" }, { status: 500 });
  }
}
