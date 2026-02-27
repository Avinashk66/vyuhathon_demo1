import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, mimeType } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are a privacy-focused PII detection AI. Analyze the provided image and detect ALL personally identifiable information (PII) or sensitive data visible in it.

For each detected item, return:
- type: category (e.g. "Phone Number", "Home Address", "Credit Card", "Full Name", "Email Address", "Face", "SSN", "License Plate", "Date of Birth", "Bank Account", etc.)
- value: the actual text/description of the detected item
- confidence: 0.0-1.0 how confident you are
- severity: "low", "medium", or "high"
- reasoning: brief explanation of why this is sensitive
- region: approximate bounding box as percentage of image dimensions {x: 0-100, y: 0-100, w: 0-100, h: 0-100}. Estimate the location in the image where this PII appears. For faces, give the face region. For text, give the text region.

IMPORTANT: You MUST return valid JSON only. No markdown, no explanation outside the JSON.
Return format:
{
  "items": [
    {
      "type": "string",
      "value": "string",
      "confidence": number,
      "severity": "low" | "medium" | "high",
      "reasoning": "string",
      "region": { "x": number, "y": number, "w": number, "h": number }
    }
  ]
}

If no PII is detected, return: { "items": [] }
Be thorough — check for faces, text overlays, documents, cards, screens, handwriting, etc.`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: [
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${mimeType || "image/png"};base64,${imageBase64}`,
                  },
                },
                {
                  type: "text",
                  text: "Analyze this image for any PII or sensitive information. Return the JSON result.",
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add funds." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || "";

    // Strip markdown code fences if present
    content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      console.error("Failed to parse AI response:", content);
      parsed = { items: [] };
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("scan-image error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
