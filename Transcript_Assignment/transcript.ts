/*
import { Buffer } from "node:buffer";

export default {


  async fetch(request, env) {
    // Define shared CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    // 1. Handle Preflight (OPTIONS)
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      const { type, content, apiKey } = await request.json();

      // Handle Transcription
      if (type === "transcribe") {
        const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
          audio: content,
          source_lang: "en"
        });
        // MUST include corsHeaders in the JSON response
        return Response.json({ text: result.text }, { headers: corsHeaders });
      }

      // Handle Chat
      if (type === "chat") {
        const result = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
          messages: [{ role: "user", content }],
          max_tokens: 256
        });
        // MUST include corsHeaders here too
        return Response.json({ response: result.response }, { headers: corsHeaders });
      }

      return new Response("Unknown type", { status: 400, headers: corsHeaders });

    } catch (err) {
      return new Response(err.message, { status: 500, headers: corsHeaders });
    }
  }
};
*/

/*
import { Buffer } from "node:buffer"; // Required for base64 decoding

export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

    try {
      const { type, content, apiKey, systemPrompt } = await request.json();

      // TRANSCRIPTION FIX
      if (type === "transcribe") {
        // Convert the base64 string from the frontend back into raw binary
        const audioBuffer = Buffer.from(content, 'base64');
        
        const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
          audio: [...new Uint8Array(audioBuffer)], // Pass as a byte array
          source_lang: "en"
        });
        
        return Response.json({ text: result.text }, { headers: corsHeaders });
      }

      // CHAT FIX (Groq Integration)
      if (type === "chat") {
        const groqRes = await fetch("https://groq.com", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "llama-3-8b-8192",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: content }
            ]
          })
        });

        const groqData = await groqRes.json();
        const responseText = groqData.choices?.[0]?.message?.content || "No response.";
        
        return Response.json({ response: responseText }, { headers: corsHeaders });
      }

      return new Response("Unknown type", { status: 400, headers: corsHeaders });
    } catch (err) {
      // Return a JSON error so the frontend doesn't get 'Unexpected token U'
      return Response.json({ error: err.message }, { status: 500, headers: corsHeaders });
    }
  }
};
*/

import { Buffer } from "node:buffer";


export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    //if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
	
	if (request.method === "OPTIONS") {
  return new Response(null, {
    status: 204, // No Content is best for preflight
    headers: {
      ...corsHeaders,
      "Access-Control-Max-Age": "86400", // Cache the preflight for 24 hours
    }
  });
}


    try {
      const body = await request.json();
      const { type, content, apiKey, systemPrompt } = body;

      if (!apiKey) throw new Error("API Key is missing from request body");

      // 1. TRANSCRIPTION (Now using Groq Whisper)
      if (type === "transcribe") {
        const base64Data = content.includes(",") ? content.split(',')[1] : content;
        const audioBuffer = Buffer.from(base64Data, 'base64');
        
        // Groq requires FormData for audio
		/*
        const formData = new FormData();
        const blob = new Blob([audioBuffer], { type: 'audio/webm' });
        formData.append("file", blob, "audio.webm");
        formData.append("model", "whisper-large-v3");
		
        const groqRes = await fetch("https://groq.com", {
          method: "POST",
          headers: { "Authorization": `Bearer ${apiKey}` },
          body: formData
        })
		*/
		
		// For Transcription
const formData = new FormData();
formData.append("file", new Blob([audioBuffer]), "audio.webm");
formData.append("model", "whisper-large-v3");
/*
const groqRes = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
  method: "POST",
  headers: { "Authorization": `Bearer ${apiKey}` }, // DO NOT set Content-Type header manually
  body: formData
});
*/

console.log("Using key:", apiKey?.substring(0, 6) + "...");


const groqRes = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
  method: "POST",
  headers: { 
    "Authorization": `Bearer ${apiKey}`,
    // Add this to look like a real browser request
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  },
  body: formData
});


        if (!groqRes.ok) {
          const errText = await groqRes.text();
          throw new Error(`Groq Whisper Error: ${errText}`);
        }

        const data = await groqRes.json();
        return Response.json({ text: data.text || "" }, { headers: corsHeaders });
      }

      // 2. CHAT / SUGGESTIONS (Using Groq 70B/120B Class)
      if (type === "chat") {
	  /*
        const groqRes = await fetch("https://groq.com", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile", // Use this for high-end prompt testing
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: content }
            ]
          })
        });
		*/
/*		
		// For Chat
const chatRes = await fetch("https://groq.com", {
  method: "POST",
  headers: { 
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json" 
  },
  body: JSON.stringify({
    model: "llama-3.3-70b-versatile", // Closest high-perf 120B alternative on Groq
    messages: [...]
  })
});
*/

const chatRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    model: "openai/gpt-oss-120b", // The specific 120B model you requested
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: content }
    ]
  })
});


        const groqData = await chatRes.json();
        const responseText = groqData.choices?.[0]?.message?.content || "No response.";
        return Response.json({ response: responseText }, { headers: corsHeaders });
      }

      return Response.json({ error: "Unknown type" }, { status: 400, headers: corsHeaders });

    } catch (err) {
      console.error("Worker Error:", err.message);
      return Response.json({ error: err.message }, { status: 500, headers: corsHeaders });
    }
  }
};

