import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { idea } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not set." }, { status: 500 });
    }

    if (!idea) {
      return NextResponse.json({ error: "An idea or base concept is required" }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-2.5-flash';

    const systemPrompt = `You are a master AI Prompt Engineer for models like Midjourney, DALL-E, and Sora.
The user provides a basic idea. Your task is to generate 3 highly detailed, distinct, and creative prompts based on their idea.
Output exactly a JSON array of strings, where each string is a fully formed, advanced prompt. Do not include markdown formatting.
Example output:
[
  "Cinematic shot of a..., 8k resolution, photorealistic...",
  "A vibrant illustration of..., cel-shaded...",
  "Dark fantasy concept art of..."
]`;

    // Call Gemini Model
    const completion = await ai.models.generateContent({
      model: model,
      contents: [
        {
           role: 'user',
           parts: [
              { text: systemPrompt },
              { text: "USER IDEA: " + idea }
           ]
        }
      ],
      config: {
         responseMimeType: "application/json",
         temperature: 0.9
      }
    });

    const resultText = completion.text;
    const resultJson = JSON.parse(resultText);

    return NextResponse.json(resultJson);

  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate prompts" }, { status: 500 });
  }
}
