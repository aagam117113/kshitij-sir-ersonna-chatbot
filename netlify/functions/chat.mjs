// Netlify serverless function — proxies chat requests to Gemini API
// API key is read from environment variable, never exposed to the client

const PERSONAS = {
  anshuman: {
    name: "Anshuman Singh",
    systemPrompt: `Place your prompt here`
  },
  abhimanyu: {
    name: "Abhimanyu Saxena",
    systemPrompt: `Place your prompt here`
  },
  kshitij: {
    name: "Kshitij Mishra",
    systemPrompt: `Place your prompt here`
  }
};

export default async (req) => {
  // Only allow POST
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  const apiKey = Netlify.env.get("GEMINI_API_KEY");
  if (!apiKey || apiKey === "fake_api_key_replace_with_real_one") {
    return new Response(
      JSON.stringify({ error: "API key not configured. Please set GEMINI_API_KEY in your environment variables." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const { persona, messages } = await req.json();

    if (!persona || !PERSONAS[persona]) {
      return new Response(
        JSON.stringify({ error: "Invalid persona. Choose: anshuman, abhimanyu, or kshitij." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "Messages array is required." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = PERSONAS[persona].systemPrompt;

    // Build Gemini API request
    // Convert chat history to Gemini format
    const contents = messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const geminiPayload = {
      system_instruction: {
        parts: [{ text: systemPrompt }]
      },
      contents,
      generationConfig: {
        temperature: 0.8,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 1024
      }
    };

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    const geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(geminiPayload)
    });

    if (!geminiRes.ok) {
      const errBody = await geminiRes.text();
      console.error("Gemini API error:", geminiRes.status, errBody);
      return new Response(
        JSON.stringify({ error: `AI service error (${geminiRes.status}). Please try again later.` }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      );
    }

    const geminiData = await geminiRes.json();

    const reply =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm sorry, I couldn't generate a response right now.";

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error("Function error:", err);
    return new Response(
      JSON.stringify({ error: "Something went wrong. Please try again." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

export const config = {
  path: "/api/chat"
};
