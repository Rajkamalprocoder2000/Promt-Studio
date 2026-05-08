import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { url, fileData, fileMimeType } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not set in environment variables. Please check your .env.local file." }, { status: 500 });
    }

    if (!url && !fileData) {
      return NextResponse.json({ error: "Media URL or File is required" }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey });
    let base64Data = "";
    let mimeType = "";

    if (url) {
      // Fetch the URL content
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch the provided URL. Ensure it is publicly accessible.");
      }
      
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      mimeType = response.headers.get('content-type') || 'image/jpeg';
      
      if (buffer.length > 10 * 1024 * 1024) {
        return NextResponse.json({ error: "File exceeds 10MB limit for URL fetching in dev mode." }, { status: 400 });
      }
      base64Data = buffer.toString('base64');
    } else if (fileData) {
      // Use the provided base64 file data
      base64Data = fileData.split(',')[1] || fileData;
      mimeType = fileMimeType || 'image/jpeg';
    }
    const model = 'gemini-2.5-flash';

    const systemPrompt = `You are an expert prompt engineer and visual analyst. 
Your task is to analyze the provided image or video and output exactly a JSON object with two keys:
{
  "extracted": "A highly detailed, comma-separated descriptive prompt reverse-engineered from the media.",
  "generated": "A wildly creative, artistic variation prompt based on the original content."
}`;

    // Call Gemini Model
    const completion = await ai.models.generateContent({
      model: model,
      contents: [
        {
           role: 'user',
           parts: [
              {
                 inlineData: {
                    data: base64Data,
                    mimeType: mimeType
                 }
              },
              { text: systemPrompt }
           ]
        }
      ],
      config: {
         responseMimeType: "application/json",
         temperature: 0.7
      }
    });

    const resultText = completion.text;
    const resultJson = JSON.parse(resultText);

    return NextResponse.json(resultJson);

  } catch (error) {
    console.error("Extraction error:", error);
    return NextResponse.json({ error: error.message || "Failed to process media" }, { status: 500 });
  }
}
