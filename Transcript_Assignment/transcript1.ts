/*
import { Buffer } from "node:buffer";

export default {
  async fetch(request, env) {
    const audioBuffer = await request.arrayBuffer();
    const base64Audio = Buffer.from(audioBuffer).toString("base64");

    const response = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
      audio: base64Audio,
    });
    return new Response(response.text);
  }
}
*/
/*
import { Buffer } from "node:buffer";

export default {
  async fetch(request, env) {
    try {
      const audioBuffer = await request.arrayBuffer();
      const base64Audio = Buffer.from(audioBuffer).toString("base64");

      // env.AI.run returns an object: { text: "...", word_count: ... }
      const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
        audio: base64Audio,
      });

      // Safety check: ensure the result exists before returning
      if (!result || !result.text) {
        return new Response("Transcription failed or returned empty.", { status: 500 });
      }

      return new Response(result.text);
    } catch (err) {
      // Catching errors prevents the "RangeError" crash in Miniflare
      return new Response(err.message, { status: 500 });
    }
  }
}
*/


import { Buffer } from "node:buffer";

/*
export default {
  async fetch(request, env) {
    // 1. Handle CORS "preflight" requests from the browser
	console.log(`Received ${request.method} request`);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    try {
      const audioBuffer = await request.arrayBuffer();
      const base64Audio = Buffer.from(audioBuffer).toString("base64");

      const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
        audio: base64Audio,
		source_lang: "en"
      });

      if (!result || !result.text) {
        return new Response("Transcription failed.", { status: 500 });
      }

      // 2. Add the Allow-Origin header to your successful response
      return new Response(result.text, {
        headers: { "Access-Control-Allow-Origin": "*" }
      });
    } catch (err) {
      return new Response(err.message, { 
        status: 500,
        headers: { "Access-Control-Allow-Origin": "*" }
      });
    }
  }
}
*/

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    const { type, content } = await request.json();

    try {
      if (type === "transcribe") {
        // Handle Whisper Transcription
        const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
          audio: content, // base64 string
          source_lang: "en"
        });
        return Response.json({ text: result.text }, { headers: { "Access-Control-Allow-Origin": "*" } });
      } 
      /*
      if (type === "chat") {
        // Handle GPT-OSS 120B Prompt
        const result = await env.AI.run("@cf/openai/gpt-oss-120b", {
          prompt: content,
          max_tokens: 50
        });
        return Response.json({ response: result.response }, { headers: { "Access-Control-Allow-Origin": "*" } });
      }
	 */
	 /*
	 if (type === "chat") {
  // gpt-oss-120b often uses 'input' in the Cloudflare implementation
		const result = await env.AI.run("@cf/openai/gpt-oss-120b", {
		input: content, // Use 'input' instead of 'prompt'
		max_tokens: 50
	});
	*/
	/*
	if (type === "chat") {
  const result = await env.AI.run("@cf/openai/gpt-oss-120b", {
    input: content, // 'input' is the preferred key for gpt-oss models
    max_tokens: 50
  });

  // Extract the text from whichever property the model uses
  const outputText = result.response || result.text || "No response generated.";

  console.log("LLM Output:", outputText);

  return Response.json({ response: outputText }, { 
    headers: { "Access-Control-Allow-Origin": "*" } 
  });
  */
  if (type === "chat") {
	const result = await env.AI.run("@cf/openai/gpt-oss-120b", {
    input: content, // gpt-oss models use 'input' for the prompt
    max_tokens: 50
  });

  // Extract text from either 'response' or 'text' property
  const chatOutput = result.response || result.text || "No response.";

  console.log("Worker log:", chatOutput); // This is what you currently see

  // IMPORTANT: This sends the data back to the browser
  return Response.json({ response: chatOutput }, { 
    headers: { "Access-Control-Allow-Origin": "*" } 
  });
}

}


  // Log to your Wrangler terminal to verify the format
  /*
  console.log("LLM Output:", JSON.stringify(result));

  return Response.json({ response: result.response || result.text }, { 
    headers: { "Access-Control-Allow-Origin": "*" } 
  });
  */
}

    } catch (err) {
      return new Response(err.message, { status: 500, headers: { "Access-Control-Allow-Origin": "*" } });
    }
  }
}

async fetch(request, env) {
    // 1. Handle CORS
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    try {
      const { type, content } = await request.json();

      // 2. Handle Transcription
      if (type === "transcribe") {
        const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
          audio: content,
          source_lang: "en"
        });
        return Response.json({ text: result.text }, { headers: { "Access-Control-Allow-Origin": "*" } });
      }

      // 3. Handle Chat
	  /*
      if (type === "chat") {
        const result = await env.AI.run("@cf/openai/gpt-oss-120b", {
          input: content,
          max_tokens: 50
        });

        const chatOutput = result.response || result.text || "No response.";
        console.log("Worker log:", chatOutput);

        return Response.json({ response: chatOutput }, { 
          headers: { "Access-Control-Allow-Origin": "*" } 
        });
      }
	  */
	  
	  if (type === "chat") {
	  /*
    const result = await env.AI.run("@cf/openai/gpt-oss-120b", {
        input: content,
        max_tokens: 50
    });

    // DEBUG: Look at your terminal to see the EXACT structure
    console.log("Full Model Result:", JSON.stringify(result));

    // Some versions of this model return result.answer or result.response
    const chatOutput = result.response || result.answer || result.text || "No response.";
    
    console.log("Worker log:", chatOutput);

    return Response.json({ response: chatOutput }, { 
        headers: { 
            "Access-Control-Allow-Origin": "*",
            "Content-Type": "application/json" 
        } 
    });
	*/
	/*
	if (type === "chat") {
  const result = await env.AI.run("@cf/openai/gpt-oss-120b", {
    input: content,
    max_tokens: 256
  });

  // Extract the text from the specific gpt-oss nested structure
  // It's usually the second item (index 1) in the output array
  let chatOutput = "No response generated.";
  
  if (result.output && result.output.length > 1) {
      const message = result.output.find(item => item.type === "message");
      if (message && message.content && message.content[0]) {
          chatOutput = message.content[0].text;
      }
  } else if (result.response) {
      chatOutput = result.response;
  }

  console.log("Extracted Text:", chatOutput);

  return Response.json({ response: chatOutput }, { 
    headers: { "Access-Control-Allow-Origin": "*" } 
  });
}
*/
/*
      if (type === "chat") {
        // Define your strict judging criteria / system prompt
        const systemPrompt = `You are a conversation assistant. Based on the following transcript, provide exactly 3 short, actionable suggestions. 
        Suggestions should be different based on context: it could be a question to ask, a talking point, an answer to a question just asked, fact-checking a statement, or clarifying info. 
        Provide a mix of these based on what makes sense for the current context. 
        Format: Return only the 3 suggestions as a bulleted list.`;

        const result = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Here is the current transcript: "${content}"` }
          ],
          max_tokens: 256
        });

        const chatOutput = result.response || "No suggestions available.";

        return Response.json({ response: chatOutput }, { 
          headers: { "Access-Control-Allow-Origin": "*" } 
        });
      }
*/
		// Inside the chat block
if (type === "chat") {
  // Check if we are doing a detailed expansion or just generating 3 suggestions
  const isExpansion = content.startsWith("EXPAND:");
  
  let systemPrompt = "";
  if (isExpansion) {
    systemPrompt = "The user has selected a specific suggestion. Provide a detailed, long-form answer or explanation based on the full transcript provided. Be thorough.";
  } else {
    systemPrompt = `Provide exactly 3 short suggestions (questions, fact-checks, or points). 
    Format your response as a simple list separated by pipe characters like this: Suggestion 1 | Suggestion 2 | Suggestion 3. 
    Do not include any other text.`;
  }

  const result = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: content }
    ],
  });

  return Response.json({ response: result.response });
}


}


      return new Response("Unknown type", { status: 400 });

    } catch (err) {
      return new Response(err.message, { 
        status: 500, 
        headers: { "Access-Control-Allow-Origin": "*" } 
      });
    }
  }
  
  
  
  
async function sendToWorker(blob) {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = async () => {
        // Clean the base64 string (only the data after the comma)
        const base64Audio = reader.result.split(',')[1];

        try {
            // 1. Fetch Transcription
            const transcribeRes = await fetch('http://localhost:8787', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: "transcribe", content: base64Audio })
            });
            const transData = await transcribeRes.json();
            
            if (transData.text && transData.text.trim()) {
                fullTranscript += " " + transData.text;
                resultDiv.innerText = fullTranscript;

                // 2. Periodic LLM Update (Every 25 seconds)
                const currentTime = Date.now();
                if (currentTime - lastChatTime >= 25000) {
					/*
                    const chatRes = await fetch('http://localhost:8787', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ type: "chat", content: fullTranscript })
                    });
                    const chatData = await chatRes.json();
                    
                    // Display the response on the website
                    if (chatData && chatData.response) {
                        document.getElementById('llmResponse').innerText = chatData.response;
                    }
                    lastChatTime = currentTime;
					*/
					const chatRes = await fetch('http://localhost:8787', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: "chat", content: fullTranscript })
});

// IMPORTANT: You must await the .json() parsing
const chatData = await chatRes.json();

console.log("Data from Worker:", chatData);

/*
if (chatData && chatData.response) {

    document.getElementById('llmResponse').innerText = chatData.response;
} else {
    document.getElementById('llmResponse').innerText = "Worker sent an empty response.";
	
}
*/

// ... inside the sendToWorker function ...

const llmDiv = document.getElementById('llmResponse');

if (chatData && chatData.response) {
/*
    // 1. Create a container for the new batch
    const newBatch = document.createElement('div');
    newBatch.style.borderBottom = "1px solid #ddd";
    newBatch.style.paddingBottom = "10px";
    newBatch.style.marginBottom = "15px";
    
    // 2. Add a timestamp and the 3 new suggestions
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    newBatch.innerHTML = `
        <small style="color: #666;">New Suggestions at ${timeLabel}:</small>
        <div style="margin-top: 5px;">${chatData.response.replace(/\n/g, '<br>')}</div>
    `;

    // 3. Prepend (add to top) the new batch to the existing list
    llmDiv.prepend(newBatch);
} else {
    console.log("Worker sent an empty response.");
}


                }
            }
        } catch (err) {
            console.error("Pipeline error:", err);
        }
    };
}

const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');
const chatHistory = document.getElementById('chatHistory');

async function sendManualChat() {
    const text = chatInput.value.trim();
    if (!text) return;

    // 1. Show user message immediately
    chatHistory.innerHTML += `<div class="user-msg"><strong>You:</strong> ${text}</div>`;
    chatInput.value = "";
    chatHistory.scrollTop = chatHistory.scrollHeight;

    try {
        // 2. Reuse your existing Worker chat endpoint
        const chatRes = await fetch('http://localhost:8787', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: "chat", content: text })
        });

        const chatData = await chatRes.json();
        
        // 3. Display the AI response in the history
        const aiResponse = chatData.response || "No response.";
        chatHistory.innerHTML += `<div class="ai-msg"><strong>AI:</strong> ${aiResponse}</div>`;
        chatHistory.scrollTop = chatHistory.scrollHeight;
    } catch (err) {
        console.error("Chat error:", err);
        chatHistory.innerHTML += `<div style="color:red;">Error: Could not reach AI.</div>`;
    }
	*/
	
	if (chatData && chatData.response) {
    // 1. Split the response into individual lines/suggestions
    // This regex looks for numbered lists (1. 2. 3.) or bullets (* or -)
    const suggestions = chatData.response
        .split(/\n|(?=\d\.)/) 
        .map(s => s.replace(/^\d+\.\s*|[*•-]\s*/, '').trim())
        .filter(s => s.length > 5); // Filter out empty lines

    const batchContainer = document.createElement('div');
    batchContainer.style.marginBottom = "20px";
    batchContainer.innerHTML = `<small style="color:gray;">Suggestions (${new Date().toLocaleTimeString()}):</small>`;

    // 2. Create individual buttons for each suggestion
    suggestions.slice(0, 3).forEach(text => {
        const btn = document.createElement('button');
        btn.innerText = text;
        btn.style.display = "block";
        btn.style.margin = "5px 0";
        btn.style.padding = "8px";
        btn.style.textAlign = "left";
        btn.style.width = "100%";
        btn.style.cursor = "pointer";
        btn.style.borderRadius = "5px";
        btn.style.border = "1px solid #add8e6";
        btn.style.backgroundColor = "white";

        // 3. Add the click event to get detailed answer
        btn.onclick = () => getDetailedAnswer(text);

        batchContainer.appendChild(btn);
    });

    document.getElementById('llmResponse').prepend(batchContainer);
}

}

// Event listeners for clicking the button or pressing Enter
sendChatBtn.onclick = sendManualChat;
chatInput.onkeypress = (e) => { if (e.key === 'Enter') sendManualChat(); };

async function getDetailedAnswer(suggestionText) {
    const chatHistory = document.getElementById('chatHistory');
    
    // 1. Add suggestion to Chat UI immediately
    chatHistory.innerHTML += `<div class="user-msg"><strong>Selected:</strong> ${suggestionText}</div>`;
    chatHistory.scrollTop = chatHistory.scrollHeight;

    try {
        // 2. Request long-form answer from Worker
        // We add a hint in the content so the Worker knows to be detailed
        const res = await fetch('http://localhost:8787', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                type: "chat", 
                content: `CONTEXT: ${fullTranscript}\n\nUSER SELECTED THIS SUGGESTION: ${suggestionText}\n\nINSTRUCTION: Provide a detailed, long-form answer or explanation based on the context above.` 
            })
        });

        const data = await res.json();
        
        // 3. Display the detailed response
        chatHistory.innerHTML += `<div class="ai-msg"><strong>Deep Dive:</strong> ${data.response}</div>`;
        chatHistory.scrollTop = chatHistory.scrollHeight;
    } catch (err) {
        console.error("Detail error:", err);
    }
}



import { Buffer } from "node:buffer";

export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

    try {
      const body = await request.json();
      const { type, content, apiKey, systemPrompt } = body;

      // 1. Handle Transcription
	  /*
      if (type === "transcribe") {
        const audioBuffer = Buffer.from(content, 'base64');
        
        // Pass the Uint8Array directly for better performance
        const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
          audio: new Uint8Array(audioBuffer),
          source_lang: "en"
        });
        
        return Response.json({ text: result.text || "" }, { headers: corsHeaders });
      }
*/
/*
if (type === "transcribe") {
  // 1. Convert base64 string to a Buffer
  const audioBuffer = Buffer.from(content, 'base64');
  
  // 2. Convert Buffer to a Uint8Array
  const uint8Array = new Uint8Array(audioBuffer);

  // 3. Format input specifically as the model expects: 
  // An array of numbers (0-255)
  const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
    audio: Array.from(uint8Array) 
  });

  return Response.json({ text: result.text || "" }, { headers: corsHeaders });
}
*/

/*
if (type === "transcribe") {
  try {
    // 1. Convert base64 string to a Buffer using Node.js compat
    const audioBuffer = Buffer.from(content, 'base64');
    
    // 2. Convert to Uint8Array (the format Cloudflare Workers AI often prefers)
    const uint8Array = new Uint8Array(audioBuffer);

    // 3. Run the model. Pass the Uint8Array directly. 
    // Cloudflare handles Uint8Array as the binary input for the 'audio' key.
    const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
      audio: uint8Array 
    });

    return Response.json({ text: result.text || "" }, { headers: corsHeaders });
  } catch (err) {
    return Response.json({ error: `STT Error: ${err.message}` }, { status: 500, headers: corsHeaders });
  }
}
*/

/*
if (type === "transcribe") {
  try {
    // 1. Decode base64 to a Buffer
    const audioBuffer = Buffer.from(content, 'base64');
    
    // 2. Convert to a standard Array of numbers. 
    // Cloudflare's Whisper specifically looks for a JSON-compatible number array 
    // when using the { audio: [...] } object syntax.
    const audioArray = Array.from(new Uint8Array(audioBuffer));

    const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
      audio: audioArray 
    });

    return Response.json({ text: result.text || "" }, { headers: corsHeaders });
  } catch (err) {
    // This will catch if the array is too large or conversion fails
    return Response.json({ error: `Transcription failed: ${err.message}` }, { status: 500, headers: corsHeaders });
  }
}
*/

if (type === "transcribe") {
  try {
    // 1. Decode base64 to a Buffer
    const audioBuffer = Buffer.from(content, 'base64');
    
    // 2. Convert to a standard Array of numbers. 
    // Cloudflare's Whisper specifically looks for a JSON-compatible number array 
    // when using the { audio: [...] } object syntax.
    const audioArray = Array.from(new Uint8Array(audioBuffer));

    const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
      audio: audioArray  //audio: audioArray 
    });

    return Response.json({ text: result.text || "" }, { headers: corsHeaders });
  } catch (err) {
    // This will catch if the array is too large or conversion fails
    return Response.json({ error: `Transcription failed: ${err.message}` }, { status: 500, headers: corsHeaders });
  }
}

		
		
      // 2. Handle Chat (Groq)
      if (type === "chat") {
        // FIXED URL: Must be the API endpoint, not the homepage
		/*
        const groqRes = await fetch( , {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant", //model: "llama-3-8b-8192",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: content }
            ]
          })
        });
		*/
		
		// Replace "https://groq.com" with this exact link:
const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: content }
    ]
  })
});


        const groqData = await groqRes.json();
        
        // Error handling for Groq-specific failures (like invalid API keys)
        if (groqData.error) {
          throw new Error(`Groq Error: ${groqData.error.message}`);
        }

        const responseText = groqData.choices?.[0]?.message?.content || "No response.";
        return Response.json({ response: responseText }, { headers: corsHeaders });
      }

      return Response.json({ error: "Unknown type" }, { status: 400, headers: corsHeaders });

    } catch (err) {
      // JSON response prevents 'Unexpected token U' error in frontend
      console.error(err.message);
      return Response.json({ error: err.message }, { status: 500, headers: corsHeaders });
    }
  }
};


async function sendToWorker(blob) {
	if (transData.text) {
    transcriptHistory.push({ time: new Date().toLocaleTimeString(), text: transData.text });
    // ... rest of your code
}

	
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = async () => {
        const base64Audio = reader.result.includes(',') ? reader.result.split(',')[1] : reader.result; //const base64Audio = reader.result.split(',')[1];
        try {
			const apiKey = getStoredKey();
			if (!apiKey) return;
			
            const transcribeRes = await fetch('http://localhost:8787', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: "transcribe", content: base64Audio, apiKey: getStoredKey() }),
				apiKey: apiKey // Pass the user's key to the worker
            });
            const transData = await transcribeRes.json();
            
            if (transData.text && transData.text.trim()) {
                fullTranscript += " " + transData.text;
                document.getElementById('result').innerText = fullTranscript;

                const currentTime = Date.now();
				
				const windowSize = parseInt(getConfig('liveWindow')) || 3000;
				const liveCtx = fullTranscript.slice(-windowSize);
//const windowSize = parseInt(getConfig('liveWindow'));				
				
                if (currentTime - lastChatTime >= 25000) {
                    const chatRes = await fetch('http://localhost:8787', {
					/*
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ type: "chat", content: fullTranscript }),
						apiKey: apiKey // Pass the user's key to the worker
						*/
						 method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
						type: "chat", 
        apiKey: getConfig('groqKey'),
        systemPrompt: getConfig('livePrompt'),
        content: liveCtx 
		})
                    });
                    const chatData = await chatRes.json();
                    
                    if (chatData && chatData.response) {
                        displaySuggestions(chatData.response);
                    }
                    lastChatTime = currentTime;
                }
            }
        } catch (err) {
            console.error("Pipeline error:", err);
        }
    }; // Closes reader.onloadend
} // Closes sendToWorker

<!--
    <h1>Whisper AI Voice Transcriber</h1>
    <button id="recordBtn">Start Recording</button>
    <div id="result">Transcription will appear here...</div>
	 <h3>GPT-OSS 120B Analysis:</h3>
   
    <div id="llmResponse" style="background: #f0f8ff; padding: 15px; border-radius: 8px; border: 1px solid #add8e6; margin-top: 10px;">
        AI analysis will appear here every 25 seconds...
    </div>
	
	<style>
    /* Chat area styling */
    #chatHistory { 
        height: 200px; 
        overflow-y: auto; 
        border: 1px solid #ccc; 
        padding: 10px; 
        margin-top: 20px; 
        background: #fff;
    }
    .user-msg { color: blue; margin-bottom: 5px; }
    .ai-msg { color: green; margin-bottom: 10px; font-weight: bold; }
    #chatInput { width: 80%; padding: 10px; }
    #sendChatBtn { padding: 10px; cursor: pointer; }
</style>


<h3>Direct Chat:</h3>
<div id="chatHistory"></div>
<input type="text" id="chatInput" placeholder="Type a message...">
<button id="sendChatBtn">Send</button>

	
<div id="settingsArea" style="background: #f4f4f4; padding: 15px; border-bottom: 2px solid #ddd; margin-bottom: 20px;">
    <h3>Settings</h3>
    <label for="groqKey">Groq API Key:</label>
    <input type="password" id="groqKey" placeholder="gsk_..." style="width: 250px; padding: 5px;">
    <button onclick="saveApiKey()">Save Key</button>
    <span id="saveStatus" style="font-size: 12px; color: green; margin-left: 10px;"></span>
</div>


<div id="settingsArea" style="background: #f8f9fa; padding: 20px; border-bottom: 2px solid #dee2e6; margin-bottom: 20px; font-size: 14px;">
    <h3 style="margin-top:0;">Configuration Settings</h3>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        Column 1: API & Windows 
        <div>
            <label><b>Groq API Key:</b></label><br>
            <input type="password" id="groqKey" placeholder="gsk_..." style="width: 100%; margin-bottom: 10px; padding: 5px;">
            
            <label><b>Live Context Window (chars):</b></label><br>
            <input type="number" id="liveWindow" style="width: 100%; margin-bottom: 10px; padding: 5px;">
            <small style="color: #666;">Optimal: 2000-4000 for recent context.</small><br><br>
            
            <label><b>Detailed Context Window (chars):</b></label><br>
            <input type="number" id="detailWindow" style="width: 100%; padding: 5px;">
            <small style="color: #666;">Optimal: 8000+ for full session memory.</small>
        </div>

        <!-- Column 2: Prompts -->
        <div>
            <label><b>Live Suggestion System Prompt:</b></label><br>
            <textarea id="livePrompt" rows="4" style="width: 100%; margin-bottom: 10px; padding: 5px;"></textarea>
            
            <label><b>Detailed Answer System Prompt:</b></label><br>
            <textarea id="detailPrompt" rows="4" style="width: 100%; padding: 5px;"></textarea>
        </div>
    </div>
    
    <div style="margin-top: 15px;">
        <button onclick="saveAllSettings()" style="background: #28a745; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer;">Save All Configuration</button>
        <span id="saveStatus" style="margin-left: 10px; color: green;"></span>
    </div>
</div>
	
<button id="exportBtn" style="background: #007bff; color: white; padding: 10px; border-radius: 4px; cursor: pointer; border: none;">
    Export Session
</button>
	
<!-- Inside your suggestions area -->
<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
    <h3 style="margin: 0;">Live Suggestions</h3>
    <button id="manualRefreshBtn" style="padding: 5px 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 13px;">
        🔄 Refresh Suggestions
    </button>
</div>



function displaySuggestions(response) {


    const llmDiv = document.getElementById('llmResponse');
    const suggestions = response.split(/\n|(?=\d\.)/)
        .map(s => s.replace(/^\d+\.\s*|[*•-]\s*/, '').trim())
        .filter(s => s.length > 5);

    const batch = document.createElement('div');
    batch.style.marginBottom = "20px";
    batch.innerHTML = `<small style="color:gray;">Suggestions (${new Date().toLocaleTimeString()}):</small>`;

    suggestions.slice(0, 3).forEach(text => {
        const btn = document.createElement('button');
        btn.innerText = text;
        btn.style.cssText = "display:block; width:100%; text-align:left; margin:5px 0; padding:10px; cursor:pointer; border:1px solid #add8e6; border-radius:5px; background:white;";
        btn.onclick = () => getDetailedAnswer(text);
        batch.appendChild(btn);
    });
    llmDiv.prepend(batch);
	
	suggestionHistory.push({ time: new Date().toLocaleTimeString(), suggestions: suggestions.slice(0, 3) });

}
	
	
	
function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const batch = document.createElement('div');
    batch.className = "suggestion-batch";
    batch.style.marginBottom = "20px";
    batch.innerHTML = `<small style="color:gray;">Suggestions (${new Date().toLocaleTimeString()}):</small>`;

    // 1. Split by newlines and clean up numbering/bullets
    const lines = response.split('\n')
        .map(line => line.replace(/^\d+\.\s*|[*•-]\s*/, '').trim())
        .filter(line => line.includes('|')); // Only take lines that follow our format

    // 2. Take the first 3 valid suggestions
    lines.slice(0, 3).forEach(raw => {
        const parts = raw.split('|');
        const previewText = parts[0].replace(/PREVIEW:/i, '').trim();
        const detailText = parts[1] ? parts[1].replace(/DETAIL:/i, '').trim() : previewText;
        
        const card = document.createElement('div');
        card.style.cssText = `
            background: white; border: 2px solid #e0e6ed; border-radius: 10px;
            padding: 12px; margin: 8px 0; cursor: pointer; transition: transform 0.1s;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05); text-align: left;
        `;
        
        card.innerHTML = `
            <div style="font-weight: bold; color: #2c3e50; font-size: 0.95em;">${previewText}</div>
            <div style="font-size: 0.8em; color: #007bff; margin-top: 5px;">+ Click for deep dive</div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batch.appendChild(card);
    });

    // If the AI failed to provide the format, the batch might be empty. 
    // This ensures we at least see the raw response for debugging.
    if (batch.children.length <= 1) {
        batch.innerHTML += `<div style="font-size:0.8em; color:red;">Formatting error. Raw: ${response.substring(0, 50)}...</div>`;
    }

    llmDiv.prepend(batch);
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const batch = document.createElement('div');
    batch.className = "suggestion-batch";
    batch.style.marginBottom = "20px";
    batch.innerHTML = `<small style="color:gray;">Suggestions (${new Date().toLocaleTimeString()}):</small>`;

    // 1. Clean the response: remove markdown bolding and handle newlines
    const cleanResponse = response.replace(/\*\*/g, ''); 
    const lines = cleanResponse.split('\n')
        .map(line => line.replace(/^\d+\.\s*|[-•]\s*/, '').trim())
        .filter(line => line.includes('|'));

    // 2. Generate exactly 3 cards
    lines.slice(0, 3).forEach(raw => {
        const parts = raw.split('|');
        const previewText = parts[0].replace(/PREVIEW:/i, '').trim();
        const detailText = parts[1] ? parts[1].replace(/DETAIL:/i, '').trim() : previewText;
        
        const card = document.createElement('div');
        card.style.cssText = `
            background: white; border: 2px solid #e0e6ed; border-radius: 10px;
            padding: 12px; margin: 8px 0; cursor: pointer; transition: transform 0.1s;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05); text-align: left;
        `;
        
        card.innerHTML = `
            <div style="font-weight: bold; color: #2c3e50; font-size: 0.95em;">${previewText}</div>
            <div style="font-size: 0.8em; color: #007bff; margin-top: 5px;">+ Click for deep dive</div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batch.appendChild(card);
    });

    // Fallback: If AI completely failed the format, show a raw fallback card
    if (batch.children.length <= 1) {
        const errorCard = document.createElement('div');
        errorCard.style.cssText = "padding: 10px; color: #666; font-size: 0.85em; background: #fff5f5; border: 1px solid #feb2b2; border-radius: 8px;";
        errorCard.innerText = "Suggestion format error. Retrying in next cycle...";
        batch.appendChild(errorCard);
    }

    llmDiv.prepend(batch);
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const batch = document.createElement('div');
    batch.className = "suggestion-batch";
    batch.style.marginBottom = "20px";
    batch.innerHTML = `<small style="color:gray;">Suggestions (${new Date().toLocaleTimeString()}):</small>`;

    // 1. Split into lines and clean up markdown/bullets
    const lines = response.split('\n')
        .map(line => line.replace(/\*\*/g, '').replace(/^\d+\.\s*|[-•]\s*/, '').trim())
        .filter(line => line.length > 10); // Ignore empty/tiny lines

    // 2. Process up to 3 lines
    const validLines = lines.slice(0, 3);

    validLines.forEach(raw => {
        let previewText, detailText;

        if (raw.includes('|')) {
            const parts = raw.split('|');
            previewText = parts[0].replace(/PREVIEW:/i, '').trim();
            detailText = parts[1].replace(/DETAIL:/i, '').trim();
        } else {
            // FALLBACK: If the AI forgot the '|', use the whole line as both
            previewText = raw.split(':')[1] || raw;
            detailText = raw;
        }
        
        const card = document.createElement('div');
        card.style.cssText = `
            background: white; border: 2px solid #e0e6ed; border-radius: 10px;
            padding: 12px; margin: 8px 0; cursor: pointer; text-align: left;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        `;
        
        card.innerHTML = `
            <div style="font-weight: bold; color: #2c3e50; font-size: 0.95em;">${previewText}</div>
            <div style="font-size: 0.8em; color: #007bff; margin-top: 5px;">+ Click for deep dive</div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batch.appendChild(card);
    });

    if (batch.children.length > 1) {
        llmDiv.prepend(batch);
    }
}



function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. Clean and Parse lines
    const lines = response.replace(/\*\*/g, '').split('\n')
        .map(line => line.replace(/^\d+\.\s*|[-•]\s*/, '').trim())
        .filter(line => line.includes('|'));

    const currentBatchSuggestions = [];

    const batchContainer = document.createElement('div');
    batchContainer.className = "suggestion-batch";
    batchContainer.style.marginBottom = "20px";
    batchContainer.innerHTML = `<small style="color:gray;">Suggestions (${timestamp}):</small>`;

    lines.slice(0, 3).forEach(raw => {
        const [preview, detail] = raw.split('|').map(s => s.trim());
        const previewText = preview.replace(/PREVIEW:/i, '');
        const detailText = detail ? detail.replace(/DETAIL:/i, '') : previewText;

        // Store for export
        currentBatchSuggestions.push({ preview: previewText, detail: detailText });

        const card = document.createElement('div');
        card.style.cssText = `background:white; border:2px solid #e0e6ed; border-radius:10px; padding:12px; margin:8px 0; cursor:pointer; text-align:left; box-shadow:0 2px 4px rgba(0,0,0,0.05);`;
        card.innerHTML = `<div style="font-weight:bold; color:#2c3e50;">${previewText}</div><div style="font-size:0.8em; color:#007bff; margin-top:5px;">+ Click for deep dive</div>`;

        card.onclick = () => getDetailedAnswer(detailText);
        batchContainer.appendChild(card);
    });

    // Save batch to history for export
    if (currentBatchSuggestions.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatchSuggestions });
        llmDiv.prepend(batchContainer);
    }
}


async function getDetailedAnswer(text) {
    const chatHistoryDiv = document.getElementById('chatHistory');
    const userTime = new Date().toLocaleTimeString();
    
    // Log user selection
    fullChatHistory.push({ time: userTime, role: "user", text: text });
    chatHistoryDiv.innerHTML += `<div class="user-msg"><strong>Selected:</strong> ${text} <small>(${userTime})</small></div>`;

    try {
        const apiKey = getConfig('groqKey');
        const windowSize = parseInt(getConfig('detailWindow')) || 12000;
        const detailCtx = fullTranscript.slice(-windowSize);

        const res = await fetch('http://localhost:8787', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                type: "chat", 
                apiKey: apiKey,
                systemPrompt: getConfig('detailPrompt'),
                content: `CONTEXT: ${detailCtx}\n\nUSER SELECTED: ${text}` 
            })
        });

        const data = await response.json();
        const aiTime = new Date().toLocaleTimeString();

        // Log AI response
        fullChatHistory.push({ time: aiTime, role: "ai", text: data.response });
        chatHistoryDiv.innerHTML += `<div class="ai-msg"><strong>Deep Dive:</strong> ${data.response} <small>(${aiTime})</small></div>`;
        chatHistoryDiv.scrollTop = chatHistoryDiv.scrollHeight;

    } catch (err) {
        console.error("Detail error:", err);
    }
}

rawLines.slice(0, 3).forEach(line => {
        let previewText, detailText;

        if (line.includes('|')) {
            // Standard format
            const parts = line.split('|');
            previewText = parts[0].replace(/PREVIEW:/i, '').replace(/^\d+\.\s*/, '').trim();
            detailText = parts[1] ? parts[1].replace(/DETAIL:/i, '').trim() : previewText;
        } else {
            // FALLBACK: Use the whole line for both if formatting failed
            previewText = line.replace(/^\d+\.\s*/, '').trim();
            detailText = previewText;
        }

        currentBatchSuggestions.push({ preview: previewText, detail: detailText });

        const card = document.createElement('div');
        card.className = 'suggestion-card';
        card.style.cssText = `background:white; border:2px solid #e0e6ed; border-radius:10px; padding:12px; margin:8px 0; cursor:pointer; text-align:left; box-shadow:0 2px 4px rgba(0,0,0,0.05); transition: 0.1s;`;
        card.onmouseover = () => card.style.borderColor = "#007bff";
        card.onmouseout = () => card.style.borderColor = "#e0e6ed";
        
        card.innerHTML = `
            <div style="font-weight:bold; color:#2c3e50; font-size:0.95em;">${previewText}</div>
            <div style="font-size:0.8em; color:#007bff; margin-top:5px;">+ Click for deep dive</div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batchContainer.appendChild(card);
    });
	
	
	
	
function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. Clean up markdown (like **) and split by lines
    const rawLines = response.replace(/\*\*/g, '').split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 5); // Ignore empty lines

    const currentBatchSuggestions = [];
    const batchContainer = document.createElement('div');
    batchContainer.className = "suggestion-batch";
    batchContainer.style.marginBottom = "20px";
    batchContainer.innerHTML = `<small style="color:gray;">Suggestions (${timestamp}):</small>`;

    // 2. Process up to 3 lines, even if they don't have a '|'
    
	rawLines.slice(0, 3).forEach(line => {
    let previewText, detailText;

    // 1. Split the line into its two parts
    const parts = line.split('|');
    
    // 2. Clean up the Preview: Remove "PREVIEW:", numbers, and generic labels
    let rawPreview = parts[0] || "";
    previewText = rawPreview
        .replace(/PREVIEW:/i, '')                  // Remove "PREVIEW:"
        .replace(/^\d+\.\s*/, '')                  // Remove "1. "
        .replace(/^(Thoughtful Question|Fact-check of a statement|Talking point|Fact-Check|Thoughtful Question to ask):/i, '') // Remove generic labels
        .trim();

    // 3. Clean up the Detail
    let rawDetail = parts[1] || parts[0]; // Fallback to preview if no detail exists
    detailText = rawDetail.replace(/DETAIL:/i, '').trim();

    // 4. Verification: If preview is empty or too short, use the detail instead
    if (previewText.length < 5) previewText = detailText.substring(0, 60) + "...";

    // ... (Your card creation code remains the same) ...
    card.innerHTML = `
        <div style="font-weight:bold; color:#2c3e50; font-size:0.95em;">${previewText}</div>
        <div style="font-size:0.8em; color:#007bff; margin-top:5px;">+ Click for deep dive</div>
    `;
});


    if (currentBatchSuggestions.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatchSuggestions });
        llmDiv.prepend(batchContainer);
    }
}



async function getDetailedAnswer(text) {
    const chatHistoryDiv = document.getElementById('chatHistory');
    const userTime = new Date().toLocaleTimeString();
    
    // 1. Log user selection to export history and UI
    fullChatHistory.push({ time: userTime, role: "user", text: text });
    chatHistoryDiv.innerHTML += `<div class="user-msg" style="margin-bottom:10px;"><strong>Selected:</strong> ${text} <small style="color:gray;">(${userTime})</small></div>`;
    chatHistoryDiv.scrollTop = chatHistoryDiv.scrollHeight;

    try {
        const apiKey = getConfig('groqKey');
        const windowSize = parseInt(getConfig('detailWindow')) || 12000;
        const detailCtx = fullTranscript.slice(-windowSize);

        // 2. Fetch from Worker
        const res = await fetch('http://localhost:8787', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                type: "chat", 
                apiKey: apiKey,
                systemPrompt: getConfig('detailPrompt'),
                content: `CONTEXT: ${detailCtx}\n\nUSER SELECTED: ${text}` 
            })
        });

        // FIX: Changed 'response' to 'res' to match the variable above
        const data = await res.json(); 
        const aiTime = new Date().toLocaleTimeString();

        if (data.response) {
            // 3. Log AI response to export history and UI
            fullChatHistory.push({ time: aiTime, role: "ai", text: data.response });
            chatHistoryDiv.innerHTML += `<div class="ai-msg" style="margin-bottom:15px; background:#eef; padding:10px; border-radius:8px;"><strong>Deep Dive:</strong> ${data.response} <small style="color:gray;">(${aiTime})</small></div>`;
            chatHistoryDiv.scrollTop = chatHistoryDiv.scrollHeight;
        }

    } catch (err) {
        console.error("Detail error:", err);
        chatHistoryDiv.innerHTML += `<div style="color:red;">Error: ${err.message}</div>`;
    }
}



async function getDetailedAnswer(detailText) {
    const chatHistoryDiv = document.getElementById('chatHistory');
    const userTime = new Date().toLocaleTimeString();
    
    // 1. Log the selection to export history
    fullChatHistory.push({ time: userTime, role: "user", text: detailText });

    // 2. UI: Immediately show the "More Useful Details" from the card
    // We style this slightly differently to show it was the context for the deep dive
    chatHistoryDiv.innerHTML += `
        <div class="user-msg" style="margin-bottom:15px; border-left: 4px solid #007bff; padding-left: 10px; background: #f8f9fa; padding: 10px; border-radius: 4px;">
            <strong style="color: #007bff;">Selected Suggestion:</strong><br>
            ${detailText} 
            <div style="font-size: 0.75em; color: gray; margin-top: 5px;">${userTime}</div>
        </div>`;
    
    chatHistoryDiv.scrollTop = chatHistoryDiv.scrollHeight;

    try {
        const apiKey = getConfig('groqKey');
        if (!apiKey) return;

        // 3. Get the larger context window for the Deep Dive
        const windowSize = parseInt(getConfig('detailWindow')) || 12000;
        const detailCtx = fullTranscript.slice(-windowSize);

        // 4. Fetch the long-form analysis from the Worker
        const res = await fetch('http://localhost:8787', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                type: "chat", 
                apiKey: apiKey,
                systemPrompt: getConfig('detailPrompt'),
                content: `CONTEXT FROM TRANSCRIPT: ${detailCtx}\n\nUSER SELECTED THIS SPECIFIC POINT: ${detailText}\n\nINSTRUCTION: Provide a comprehensive, direct deep-dive answer.` 
            })
        });

        const data = await res.json();
        const aiTime = new Date().toLocaleTimeString();

        if (data.response) {
            // 5. Log and Display the AI Deep Dive
            fullChatHistory.push({ time: aiTime, role: "ai", text: data.response });
            chatHistoryDiv.innerHTML += `
                <div class="ai-msg" style="margin-bottom:20px; background:#eef; padding:12px; border-radius:8px; border: 1px solid #d1d1f0;">
                    <strong>Deep Dive Analysis:</strong><br>
                    <div style="margin-top: 8px; line-height: 1.5;">${data.response}</div>
                    <div style="font-size: 0.75em; color: gray; margin-top: 10px;">${aiTime}</div>
                </div>`;
            chatHistoryDiv.scrollTop = chatHistoryDiv.scrollHeight;
        }

    } catch (err) {
        console.error("Detail error:", err);
        chatHistoryDiv.innerHTML += `<div style="color:red; margin-bottom:10px;">Error generating deep dive: ${err.message}</div>`;
    }
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. Clean up the AI response and split into lines
    const rawLines = response.replace(/\*\*/g, '').split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 5);

    const currentBatchSuggestions = [];
    const batchContainer = document.createElement('div');
    batchContainer.className = "suggestion-batch";
    batchContainer.style.marginBottom = "20px";
    batchContainer.innerHTML = `<small style="color:gray;">Suggestions (${timestamp}):</small>`;

    // 2. The loop where the 'card' is defined and created
    rawLines.slice(0, 3).forEach(line => {
        let previewText, detailText;

        if (line.includes('|')) {
            const parts = line.split('|');
            // Clean labels like "Fact-Check:" or "Thoughtful Question:"
            previewText = parts[0]
                .replace(/PREVIEW:/i, '')
                .replace(/^\d+\.\s*/, '')
                .replace(/^(Thoughtful Question|Fact-check|Talking point|Question):/i, '')
                .trim();
            detailText = parts[1] ? parts[1].replace(/DETAIL:/i, '').trim() : previewText;
        } else {
            previewText = line.replace(/^\d+\.\s*/, '').trim();
            detailText = previewText;
        }

        // --- THE FIX: Define 'card' inside the loop ---
        const card = document.createElement('div');
        card.className = 'suggestion-card';
        card.style.cssText = `
            background:white; border:2px solid #e0e6ed; border-radius:10px; 
            padding:12px; margin:8px 0; cursor:pointer; text-align:left; 
            box-shadow:0 2px 4px rgba(0,0,0,0.05); transition: 0.1s;
        `;
        
        card.onmouseover = () => card.style.borderColor = "#007bff";
        card.onmouseout = () => card.style.borderColor = "#e0e6ed";

        // Push to history for the export requirement
        currentBatchSuggestions.push({ preview: previewText, detail: detailText });

        card.innerHTML = `
            <div style="font-weight:bold; color:#2c3e50; font-size:0.95em;">${previewText}</div>
            <div style="font-size:0.8em; color:#007bff; margin-top:5px;">+ Click for deep dive</div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batchContainer.appendChild(card);
    });

    if (currentBatchSuggestions.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatchSuggestions });
        llmDiv.prepend(batchContainer);
    }
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. Clean up markdown and split by lines
    const rawLines = response.replace(/\*\*/g, '').split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 5);

    const currentBatchSuggestions = [];
    const batchContainer = document.createElement('div');
    batchContainer.className = "suggestion-batch";
    batchContainer.style.marginBottom = "24px";
    batchContainer.innerHTML = `<small style="color:#888; font-weight:bold;">Batch: ${timestamp}</small>`;

    // 2. Filter out generic headers (e.g., "Thoughtful question to ask") 
    // and keep only the lines that contain actual content or the "|" separator.
    const genericLabels = ["thoughtful question", "fact-check", "talking point", "suggestion"];
    const contentLines = rawLines.filter(line => {
        const isGeneric = genericLabels.some(label => 
            line.toLowerCase() === label || line.toLowerCase() === label + ":"
        );
        return !isGeneric;
    });

    // 3. Process up to 3 content-rich lines
    contentLines.slice(0, 3).forEach(line => {
        let previewText, detailText;

        if (line.includes('|')) {
            const parts = line.split('|');
            // Clean up the parts
            previewText = parts[0].replace(/PREVIEW:/i, '').replace(/^\d+\.\s*/, '').trim();
            detailText = parts[1] ? parts[1].replace(/DETAIL:/i, '').trim() : previewText;
        } else {
            // Fallback if AI forgot the "|" - use the whole line as both
            previewText = line.replace(/^\d+\.\s*/, '').trim();
            detailText = previewText;
        }

        // Add to export history
        currentBatchSuggestions.push({ preview: previewText, detail: detailText });

        // 4. Create the visual card
        const card = document.createElement('div');
        card.style.cssText = `
            background: white; 
            border: 1px solid #d1d9e0; 
            border-radius: 12px; 
            padding: 14px; 
            margin: 10px 0; 
            cursor: pointer; 
            text-align: left; 
            box-shadow: 0 2px 6px rgba(0,0,0,0.06); 
            transition: all 0.2s ease;
        `;
        
        card.onmouseover = () => {
            card.style.borderColor = "#007bff";
            card.style.transform = "translateY(-2px)";
            card.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
        };
        card.onmouseout = () => {
            card.style.borderColor = "#d1d9e0";
            card.style.transform = "translateY(0)";
            card.style.boxShadow = "0 2px 6px rgba(0,0,0,0.06)";
        };

        card.innerHTML = `
            <div style="font-weight: 700; color: #1a202c; font-size: 0.95em; line-height: 1.4;">
                ${previewText}
            </div>
            <div style="font-size: 0.8em; color: #007bff; margin-top: 8px; font-weight: 600;">
                → Click for Deep Dive Analysis
            </div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batchContainer.appendChild(card);
    });

    if (currentBatchSuggestions.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatchSuggestions });
        llmDiv.prepend(batchContainer);
        llmDiv.scrollTop = 0;
    }
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. SPLIT BY "PREVIEW:" instead of newlines. 
    // This ensures the label and content stay grouped together.
    const blocks = response.split(/PREVIEW:/i).filter(b => b.trim().length > 10);

    const currentBatchSuggestions = [];
    const batchContainer = document.createElement('div');
    batchContainer.className = "suggestion-batch";
    batchContainer.style.marginBottom = "24px";
    batchContainer.innerHTML = `<small style="color:#888; font-weight:bold;">Batch: ${timestamp}</small>`;

    // 2. Process each block as ONE card
    blocks.slice(0, 3).forEach(block => {
        // Clean up the block (remove bolding and leading labels)
        const cleanBlock = block.replace(/\*\*/g, '').trim();
        
        let previewText, detailText;
        if (cleanBlock.includes('|')) {
            const parts = cleanBlock.split('|');
            previewText = parts[0].trim();
            detailText = parts[1] ? parts[1].replace(/DETAIL:/i, '').trim() : previewText;
        } else {
            previewText = cleanBlock;
            detailText = cleanBlock;
        }

        // PREVIEW CLEANUP: If the AI left a label at the start, remove it
        previewText = previewText.replace(/^(Thoughtful Question|Fact-check|Talking point|Suggestion|Question|Fact-check of a statement|Thoughtful question to ask)[:\-\s]*/i, '');

        currentBatchSuggestions.push({ preview: previewText, detail: detailText });

        const card = document.createElement('div');
        card.style.cssText = `background:white; border:1px solid #d1d9e0; border-radius:12px; padding:14px; margin:10px 0; cursor:pointer; text-align:left; box-shadow:0 2px 6px rgba(0,0,0,0.06);`;
        
        // THE PREVIEW: This bold text will now be the ACTUAL content
        card.innerHTML = `
            <div style="font-weight: 700; color: #1a202c; font-size: 0.95em;">${previewText}</div>
            <div style="font-size: 0.8em; color: #007bff; margin-top: 8px;">→ Click for Deep Dive Analysis</div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batchContainer.appendChild(card);
    });

    if (currentBatchSuggestions.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatchSuggestions });
        llmDiv.prepend(batchContainer);
    }
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. Clean the text and split into 3 chunks based on common AI markers
    // We look for where the AI starts a new suggestion (1., 2., 3. or Question:, Fact:)
    const suggestions = response
        .replace(/\*\*/g, '')
        .split(/(?=\d\.\s+|Thoughtful [Qq]uestion:|Fact [Cc]heck:|Interesting [Tt]alking [Pp]oint:)/g)
        .map(s => s.trim())
        .filter(s => s.length > 10);

    const batchContainer = document.createElement('div');
    batchContainer.className = "suggestion-batch";
    batchContainer.style.marginBottom = "20px";
    batchContainer.innerHTML = `<small style="color:#888;">Batch: ${timestamp}</small>`;

    const currentBatch = [];

    // 2. Loop through and create exactly 3 distinct cards
    suggestions.slice(0, 3).forEach(text => {
        // Clean off the labels to get the "Value Preview"
        const cleanPreview = text
            .replace(/^\d\.\s+/, '')
            .replace(/^(Thoughtful [Qq]uestion|Fact [Cc]heck|Interesting [Tt]alking [Pp]oint|Question|Fact|Point):?\s*/i, '')
            .split('|')[0] // Take the preview part if '|' exists
            .trim();

        const detailText = text.includes('|') ? text.split('|')[1] : text;

        currentBatch.push({ preview: cleanPreview, detail: detailText });

        const card = document.createElement('div');
        card.style.cssText = `
            background: white; border: 1px solid #d1d9e0; border-radius: 12px;
            padding: 12px; margin: 10px 0; cursor: pointer; text-align: left;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        `;
        
        card.innerHTML = `
            <div style="font-weight:bold; color:#2c3e50; font-size:0.95em; line-height:1.3;">${cleanPreview}</div>
            <div style="font-size:0.8em; color:#007bff; margin-top:6px; font-weight:600;">→ Click for Deep Dive</div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batchContainer.appendChild(card);
    });

    if (currentBatch.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatch });
        llmDiv.prepend(batchContainer);
    }
}



function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. HARD SPLIT: Look for any common way the AI starts a new point
    // This splits on numbers, pipes, or specific keywords like "Fact-check:" or "Thoughtful question:"
    const rawPoints = response
        .replace(/\*\*/g, '')
        .split(/(?=\d\.\s+|PREVIEW:|Thoughtful [Qq]uestion:|Fact-check:|Interesting [Tt]alking [Pp]oint:|[Qq]uestion:|Fact:)/g)
        .map(s => s.trim())
        .filter(s => s.length > 15);

    const batchContainer = document.createElement('div');
    batchContainer.className = "suggestion-batch";
    batchContainer.style.marginBottom = "24px";
    batchContainer.innerHTML = `<small style="color:#888; font-weight:bold;">Batch: ${timestamp}</small>`;

    const currentBatch = [];

    // 2. Create up to 3 cards
    rawPoints.slice(0, 3).forEach(point => {
        // Separate preview and detail if the pipe exists, otherwise use the whole thing
        let [previewPart, detailPart] = point.includes('|') ? point.split('|') : [point, point];

        // CLEANUP: Strip off every possible header to get to the "Value"
        const cleanPreview = previewPart
            .replace(/PREVIEW:/i, '')
            .replace(/^\d+\.\s*/, '')
            .replace(/^(Thoughtful [Qq]uestion|Fact-check|Interesting [Tt]alking [Pp]oint|Question|Fact|Point)[:\s-]*/i, '')
            .trim();

        const cleanDetail = detailPart.replace(/DETAIL:/i, '').trim();

        currentBatch.push({ preview: cleanPreview, detail: cleanDetail });

        const card = document.createElement('div');
        card.style.cssText = `
            background: white; border: 1px solid #d1d9e0; border-radius: 12px;
            padding: 14px; margin: 10px 0; cursor: pointer; text-align: left;
            box-shadow: 0 2px 6px rgba(0,0,0,0.06); transition: all 0.2s;
        `;
        
        card.onmouseover = () => { card.style.borderColor = "#007bff"; card.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"; };
        card.onmouseout = () => { card.style.borderColor = "#d1d9e0"; card.style.boxShadow = "0 2px 6px rgba(0,0,0,0.06)"; };

        card.innerHTML = `
            <div style="font-weight: 700; color: #1a202c; font-size: 0.95em; line-height: 1.4;">${cleanPreview}</div>
            <div style="font-size: 0.8em; color: #007bff; margin-top: 8px; font-weight: 600;">→ Click for Deep Dive</div>
        `;

        card.onclick = () => getDetailedAnswer(cleanDetail);
        batchContainer.appendChild(card);
    });

    if (currentBatch.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatch });
        llmDiv.prepend(batchContainer);
    }
}



function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. Split into lines and remove any AI "yapping" like bolding
    const rawLines = response.replace(/\*\*/g, '').split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 20); // Only keep substantial thoughts

    const currentBatchSuggestions = [];
    const batchContainer = document.createElement('div');
    batchContainer.className = "suggestion-batch";
    batchContainer.style.marginBottom = "24px";
    batchContainer.innerHTML = `<small style="color:#888; font-weight:bold;">Batch: ${timestamp}</small>`;

    // 2. Process up to 3 lines
    rawLines.slice(0, 3).forEach(fullText => {
        
        // --- JS-BASED SEPARATION (No AI needed) ---
        // Find the first sentence ending. If none found, take first 80 chars.
        const firstSentenceMatch = fullText.match(/^.*?[.!?](?:\s|$)/);
        let previewText = firstSentenceMatch ? firstSentenceMatch[0].trim() : fullText.substring(0, 80) + "...";
        
        // The Detail is always the full text provided by the AI
        let detailText = fullText;

        currentBatchSuggestions.push({ preview: previewText, detail: detailText });

        const card = document.createElement('div');
        card.style.cssText = `
            background:white; border:1px solid #d1d9e0; border-radius:12px; 
            padding:14px; margin:10px 0; cursor:pointer; text-align:left; 
            box-shadow:0 2px 6px rgba(0,0,0,0.06); transition: 0.2s;
        `;
        
        card.innerHTML = `
            <div style="font-weight:700; color:#1a202c; font-size:0.95em; line-height:1.4;">
                ${previewText}
            </div>
            <div style="font-size:0.8em; color:#007bff; margin-top:8px; font-weight:600;">
                → Click for Deep Dive Analysis
            </div>
        `;

        // Clicking sends the FULL text to the deep dive logic
        card.onclick = () => getDetailedAnswer(detailText);
        batchContainer.appendChild(card);
    });

    if (currentBatchSuggestions.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatchSuggestions });
        llmDiv.prepend(batchContainer);
    }
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. Clean response and split into lines
    const lines = response.replace(/\*\*/g, '').split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 5);

    // 2. THE HARD FILTER: If a line is just a label, IGNORE it.
    const genericHeaders = [
        "thoughtful question to ask", "thoughtful question", "fact-check of a statement", 
        "fact-check", "interesting talking point", "talking point", "suggestion", "question"
    ];

    const contentLines = lines.filter(line => {
        const lowerLine = line.toLowerCase().replace(/[:\-\s]+$/, ''); // Clean trailing colons/dashes
        return !genericHeaders.includes(lowerLine);
    });

    const currentBatchSuggestions = [];
    const batchContainer = document.createElement('div');
    batchContainer.style.marginBottom = "24px";
    batchContainer.innerHTML = `<small style="color:#888; font-weight:bold;">Batch: ${timestamp}</small>`;

    // 3. Process the remaining ACTUAL content
    contentLines.slice(0, 3).forEach(fullText => {
        // Find the first sentence for the preview
        const firstSentenceMatch = fullText.match(/^.*?[.!?](?:\s|$)/);
        let previewText = firstSentenceMatch ? firstSentenceMatch.trim() : fullText.substring(0, 80) + "...";
        
        currentBatchSuggestions.push({ preview: previewText, detail: fullText });

        const card = document.createElement('div');
        card.style.cssText = `background:white; border:1px solid #d1d9e0; border-radius:12px; padding:15px; margin:10px 0; cursor:pointer; text-align:left; box-shadow:0 2px 6px rgba(0,0,0,0.06);`;
        
        card.innerHTML = `
            <div style="font-weight:700; color:#1a202c; font-size:0.95em;">${previewText}</div>
            <div style="font-size:0.8em; color:#007bff; margin-top:8px; font-weight:600;">→ Click for Deep Dive Analysis</div>
        `;

        card.onclick = () => getDetailedAnswer(fullText);
        batchContainer.appendChild(card);
    });

    if (currentBatchSuggestions.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatchSuggestions });
        llmDiv.prepend(batchContainer);
    }
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. CHOP the response into 3 pieces based on numbers (1. 2. 3.)
    // This is the code "separating" the suggestions, NOT the AI.
    const suggestions = response
        .replace(/\*\*/g, '') // Remove bolding
        .split(/\d\.\s+/)     // Split by "1. ", "2. ", etc.
        .map(s => s.trim())
        .filter(s => s.length > 20); // Remove empty chunks

    const currentBatch = [];
    const batchContainer = document.createElement('div');
    batchContainer.style.marginBottom = "24px";
    batchContainer.innerHTML = `<small style="color:#888; font-weight:bold;">Batch: ${timestamp}</small>`;

    // 2. For each piece, MANUALLY slice the preview
    suggestions.slice(0, 3).forEach(fullText => {
        
        // Find the first sentence ending (. ! or ?)
        const match = fullText.match(/^.*?[.!?](?:\s|$)/);
        
        // PREVIEW = The first sentence (separated by JS)
        const previewText = match ? match[0].trim() : fullText.substring(0, 80) + "...";
        
        // DETAIL = The entire chunk (everything after the number)
        const detailText = fullText;

        currentBatch.push({ preview: previewText, detail: detailText });

        const card = document.createElement('div');
        card.style.cssText = `background:white; border:1px solid #d1d9e0; border-radius:12px; padding:15px; margin:10px 0; cursor:pointer; text-align:left; box-shadow:0 2px 6px rgba(0,0,0,0.06);`;
        
        card.innerHTML = `
            <div style="font-weight:700; color:#1a202c; font-size:0.95em;">${previewText}</div>
            <div style="font-size:0.8em; color:#007bff; margin-top:8px; font-weight:600;">→ Click for Deep Dive Analysis</div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batchContainer.appendChild(card);
    });

    if (currentBatch.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatch });
        llmDiv.prepend(batchContainer);
    }
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. SPLIT BY NEWLINES: Each line becomes a potential card
    // We filter for lines that actually have content (more than 20 chars)
    const rawLines = response.replace(/\*\*/g, '').split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 20);

    const currentBatch = [];
    const batchContainer = document.createElement('div');
    batchContainer.style.marginBottom = "24px";
    batchContainer.innerHTML = `<small style="color:#888; font-weight:bold;">Batch: ${timestamp}</small>`;

    // 2. PROCESS EACH LINE: JavaScript handles the separation
    rawLines.slice(0, 3).forEach(fullText => {
        
        // CLEANUP: Remove common AI labels like "Thoughtful question to ask -"
        // This ensures the preview starts with the actual value
        const cleanText = fullText.replace(/^(Thoughtful question to ask|Fact-check of a statement|Interesting talking point|Question|Fact|Point)[:\s-—]*/i, '');

        // EXTRACTION: Find the first sentence ending
        const match = cleanText.match(/^.*?[.!?](?:\s|$)/);
        const previewText = match ? match.trim() : cleanText.substring(0, 80) + "...";
        const detailText = fullText; // Keep the full original text for the Deep Dive

        currentBatch.push({ preview: previewText, detail: detailText });

        const card = document.createElement('div');
        card.style.cssText = `background:white; border:1px solid #d1d9e0; border-radius:12px; padding:15px; margin:10px 0; cursor:pointer; text-align:left; box-shadow:0 2px 6px rgba(0,0,0,0.06);`;
        
        card.innerHTML = `
            <div style="font-weight:700; color:#1a202c; font-size:0.95em;">${previewText}</div>
            <div style="font-size:0.8em; color:#007bff; margin-top:8px; font-weight:600;">→ Click for Deep Dive Analysis</div>
        `;

        card.onclick = () => getDetailedAnswer(detailText);
        batchContainer.appendChild(card);
    });

    if (currentBatch.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatch });
        llmDiv.prepend(batchContainer);
    }
}

<!--
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TypeScript Runner</title>
</head>
<body>
    <!-- This script loads and executes your TypeScript file -->
<!--    
	<script type="module">
        import "https://esm.sh";
    </script>
</body>
</html>
-->

<!--
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TypeScript Runner</title>
    
    <script src="https://esm.sh" type="module"></script>
    
    <link rel="icon" href="data:,">
</head>
<body>
    <h1>Check the Console (F12)</h1>

    <script type="text/ts" src="./transcript.ts"></script>
</body>
</html>
-->
<!--
<!DOCTYPE html>
<html>
<head>
    <title>TypeScript Runner</title>
   
    <script type="module" src="https://esm.sh"></script>
    <link rel="icon" href="data:,">
</head>
<body>
    <h1>Check Console (F12)</h1>
   
    <script type="text/ts" src="./transcript.ts"></script>
</body>
</html>
-->
<!--
<!DOCTYPE html>
<html>
<head>
    <title>TypeScript Assignment</title>
   
    <link rel="icon" href="data:,">
    
    <script src="https://unpkg.com"></script>
</head>
<body>
    <h1>Check the Console (F12)</h1>

    <script>
        async function runTypeScript() {
            try {
               
                const response = await fetch('./transcript.ts');
                const tsCode = await response.text();

                // 2. Convert (transpile) it to JavaScript
                const jsCode = window.ts.transpile(tsCode);

                // 3. Execute the resulting JavaScript
                const script = document.createElement('script');
                script.text = jsCode;
                document.body.appendChild(script);
            } catch (err) {
                console.error("Failed to load or run transcript.ts:", err);
            }
        }

        runTypeScript();
    </script>
</body>
</html>
-->


<!--
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>TypeScript Assignment</title>
   
    <script src="https://cloudflare.com"></script>
    <link rel="icon" href="data:,">
</head>
<body>
    <h1>Check the Console (F12)</h1>

    
    <script 
        type="text/babel" 
        data-type="module" 
        data-presets="typescript" 
        src="./transcript.ts">
    </script>

    <script>
        // Check if Babel loaded correctly
        if (typeof Babel === 'undefined') {
            document.body.innerHTML += "<p style='color:red'>Babel was blocked! Try turning off 'Tracking Prevention' or 'AdBlock' for this page.</p>";
        }
    </script>
</body>
</html>
-->

<!--
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>TypeScript Assignment</title>
    
    <link rel="icon" href="data:,">
</head>
<body>
    <h1>Check the Console (F12)</h1>

   
    <script src="transcript.js"></script>
</body>
</html>
-->

<!--
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>AI Transcriber</title>
    <link rel="icon" href="data:,">
    <style>
        body { font-family: sans-serif; padding: 20px; max-width: 600px; margin: auto; }
        #result { margin-top: 20px; padding: 10px; border: 1px solid #ddd; min-height: 50px; background: #f9f9f9; }
    </style>
</head>
<body>
    <h1>Whisper AI Transcriber</h1>
    
    <input type="file" id="audioFile" accept="audio/*">
    <button id="btn">Transcribe</button>

    <div id="result">Transcription will appear here...</div>

    <script>
        const btn = document.getElementById('btn');
        const fileInput = document.getElementById('audioFile');
        const resultDiv = document.getElementById('result');

        btn.onclick = async () => {
            if (!fileInput.files[0]) return alert("Select a file first!");
            
            resultDiv.innerText = "Transcribing... please wait...";
            
            try {
                // We call your LOCAL worker running on port 8787
                const response = await fetch('http://localhost:8787', {
                    method: 'POST',
                    body: await fileInput.files[0].arrayBuffer()
                });

                const text = await response.text();
                resultDiv.innerText = text;
            } catch (err) {
                resultDiv.innerText = "Error: " + err.message;
            }
        };
    </script>
</body>
</html>
-->
<!--
<body>
    <h1>Whisper AI Voice Transcriber</h1>
    <button id="recordBtn">Start Recording</button>
    <div id="result">Transcription will appear here...</div>

    <script>
        const recordBtn = document.getElementById('recordBtn');
        const resultDiv = document.getElementById('result');
        
        let mediaRecorder;
        let audioChunks = [];
        let isRecording = false;

        recordBtn.onclick = async () => {
            if (!isRecording) {
                // START RECORDING
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorder = new MediaRecorder(stream);
                audioChunks = [];

                mediaRecorder.ondataavailable = (event) => {
                    audioChunks.push(event.data);
                };

                mediaRecorder.onstop = async () => {
                    const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
                    sendToWorker(audioBlob);
                };

                mediaRecorder.start();
                isRecording = true;
                recordBtn.innerText = "Stop & Transcribe";
                recordBtn.style.backgroundColor = "red";
                resultDiv.innerText = "Recording... speak now.";
            } else {
                // STOP RECORDING
                mediaRecorder.stop();
                isRecording = false;
                recordBtn.innerText = "Start Recording";
                recordBtn.style.backgroundColor = "";
            }
        };

        async function sendToWorker(blob) {
            resultDiv.innerText = "Transcribing... please wait...";
            try {
                const response = await fetch('http://localhost:8787', {
                    method: 'POST',
                    body: await blob.arrayBuffer()
                });

                const text = await response.text();
                resultDiv.innerText = text;
            } catch (err) {
                resultDiv.innerText = "Error: " + err.message;
            }
        }
    </script>
</body>
-->
<!--
<body>
    <h1>Whisper AI Voice Transcriber</h1>
    <button id="recordBtn">Start Recording</button>
    <div id="result">Transcription will appear here...</div>

    <script>

let mediaRecorder;
let isRecording = false;
let intervalId;

const recordBtn = document.getElementById('recordBtn');
const resultDiv = document.getElementById('result');

recordBtn.onclick = async () => {
    if (!isRecording) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Use a standard mimeType for better compatibility
        mediaRecorder = new MediaRecorder(stream);
        
        mediaRecorder.ondataavailable = async (event) => {
            if (event.data.size > 0) {
                const blob = new Blob([event.data], { type: 'audio/wav' });
                streamToWorker(blob);
            }
        };

        // This triggers 'ondataavailable' every 3000ms (3 seconds)
        mediaRecorder.start(3000); 
        
        isRecording = true;
        recordBtn.innerText = "Stop Recording";
        resultDiv.innerText = ""; // Clear old text
    } else {
        mediaRecorder.stop();
        clearInterval(intervalId);
        isRecording = false;
        recordBtn.innerText = "Start Recording";
    }
};

async function streamToWorker(blob) {
    try {
        const response = await fetch('http://localhost:8787', {
            method: 'POST',
            body: await blob.arrayBuffer()
        });
        const text = await response.text();
        // Append the new chunk of text to the display
        if (text.trim()) {
            resultDiv.innerText += " " + text;
        }
    } catch (err) {
        console.error("Chunk failed:", err);
    }
}

 </script>
</body>
-->

/*
const DEFAULTS = {
    groqKey: "",
    liveWindow: 3000,
    detailWindow: 12000,
    livePrompt: `Act as a real-time conversation assistant. Based on the transcript, provide exactly 3 distinct suggestions. 

STRICT FORMATTING RULES:
1. Start each suggestion with the word 'PREVIEW:'
2. Use a pipe character '|' to separate the preview from the detail.
3. Each suggestion must be on its own new line.
4. Do not include any introductory or concluding text.

EXAMPLE:
PREVIEW: This is the short insight | DETAIL: This is the deep explanation`,
    detailPrompt: "You are an expert analyst. The user has selected a specific point from a conversation. Provide a detailed, long-form explanation, deep-dive, or comprehensive answer using the full transcript provided as context."
};
*/
/*
const DEFAULTS = {
    groqKey: "",
    liveWindow: 3000,
    detailWindow: 12000,
    livePrompt: `Analyze the transcript and provide exactly 3 distinct suggestions. 
    
RULES:
1. Each suggestion must be exactly one informative paragraph.
2. Provide exactly one suggestion per line.
3. Do not use any bolding (**), bullet points, or numbering.
4. Do not include introductory text or category labels like 'Fact-check:'.
5. Each line must be a direct insight, question, or talking point.`,
    detailPrompt: "You are a subject matter expert. The user has selected a specific point from a conversation. Provide a direct, comprehensive deep-dive answer or analysis based on the full transcript context. Do not use AI disclaimers or meta-commentary."
};
*/

/*
const DEFAULTS = {
    groqKey: "",
    liveWindow: 3000,
    detailWindow: 12000,
    livePrompt: `Analyze the transcript and provide 3 distinct suggestions. 
    Format them naturally as a list, such as:
    1. [Your first point]
    2. [Your second point]
    3. [Your third point]
    
    Make each point a clear, informative paragraph.`,
    detailPrompt: "Provide a direct, comprehensive deep-dive answer. Do not use AI disclaimers."
};
*/

const DEFAULTS = {
    groqKey: "",
    liveWindow: 3000,
    detailWindow: 12000,
    livePrompt: `Analyze the transcript and provide 3 distinct suggestions. 

STRICT RULES:
1. Provide exactly 3 suggestions.
2. Put each suggestion on its own NEW LINE. 
3. Do not use numbers (1, 2, 3), bullet points, or bolding.
4. Start each line immediately with the insight, question, or fact. 
5. Do not use labels like 'Fact-check:' or 'Thoughtful question:'.`,
    detailPrompt: `You are a subject matter expert. Based on the transcript context and the specific suggestion provided, give a direct, comprehensive deep-dive answer. Do not use AI disclaimers or meta-talk like 'As an AI...'.`
};


/*
let isRecording = false;
let recordInterval;

async function startChunkedRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    const recordNextChunk = () => {
        const mediaRecorder = new MediaRecorder(stream);
        const chunks = [];

        mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
        
        mediaRecorder.onstop = async () => {
            const blob = new Blob(chunks, { type: 'audio/webm' }); // webm is highly compatible
            if (isRecording) sendToWorker(blob);
        };

        // Record for 3 seconds, then stop and trigger the next one
        mediaRecorder.start();
        setTimeout(() => {
            if (isRecording) {
                mediaRecorder.stop();
                recordNextChunk(); // Recursive call for next 3 seconds
            } else {
                mediaRecorder.stop();
            }
        }, 3000);
    };

    recordNextChunk();
}

recordBtn.onclick = async () => {
    if (!isRecording) {
        isRecording = true;
        recordBtn.innerText = "Stop Recording";
        recordBtn.style.background = "red";
        resultDiv.innerText = ""; 
        await startChunkedRecording();
    } else {
        isRecording = false;
        recordBtn.innerText = "Start Recording";
        recordBtn.style.background = "";
    }
};
*/
/*
let mediaRecorder;
let isRecording = false;

recordBtn.onclick = async () => {
    if (!isRecording) {
        isRecording = true;
        recordBtn.innerText = "Stop Recording";
        recordBtn.style.background = "red";
        resultDiv.innerText = "";

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        // Use audio/webm;codecs=opus as it's the most widely supported live format
        mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });

        mediaRecorder.ondataavailable = async (event) => {
            if (event.data.size > 0 && isRecording) {
                // Wrap each slice in a fresh Blob to help with decoding
                const blob = new Blob([event.data], { type: 'audio/webm' });
                sendToWorker(blob);
            }
        };

        // This triggers a 'dataavailable' event every 4000ms (4 seconds)
        // 4 seconds gives the AI enough context to actually "understand" a sentence
        mediaRecorder.start(4000); 
        
    } else {
        isRecording = false;
        mediaRecorder.stop();
        recordBtn.innerText = "Start Recording";
        recordBtn.style.background = "";
    }
};

async function sendToWorker(blob) {
    try {
        const response = await fetch('http://localhost:8787', {
            method: 'POST',
            body: await blob.arrayBuffer()
        });
        const text = await response.text();
        if (text && !text.includes("Error")) {
            resultDiv.innerText += " " + text;
        }
    } catch (err) {
        console.error("Transcription chunk failed:", err);
    }
}
*/



    // 1. Define variables at the very top (Global Scope)
	/*
    const recordBtn = document.getElementById('recordBtn');
    const resultDiv = document.getElementById('result');
    let mediaRecorder; 
    let isRecording = false;

    recordBtn.onclick = async () => {
        if (!isRecording) {
            try {
                // Request microphone access
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                
                // Initialize the recorder
                mediaRecorder = new MediaRecorder(stream);
                
                mediaRecorder.ondataavailable = async (event) => {
                    if (event.data.size > 0 && isRecording) {
                        sendToWorker(event.data);
                    }
                };

                // Start recording in 4-second chunks
                mediaRecorder.start(4000);
                
                isRecording = true;
                recordBtn.innerText = "Stop Recording";
                recordBtn.style.background = "red";
                resultDiv.innerText = "Listening...";
                
            } catch (err) {
                alert("Microphone access denied or not available on file:// URLs");
                console.error(err);
            }
        } else {
            // Check if mediaRecorder exists before stopping
            if (mediaRecorder && mediaRecorder.state !== "inactive") {
                mediaRecorder.stop();
            }
            isRecording = false;
            recordBtn.innerText = "Start Recording";
            recordBtn.style.background = "";
        }
    };

    async function sendToWorker(audioData) {
        try {
            const response = await fetch('http://localhost:8787', {
                method: 'POST',
                body: await audioData.arrayBuffer()
            });
            const text = await response.text();
            if (text && !text.includes("Error")) {
                // Append the text
                resultDiv.innerText = resultDiv.innerText === "Listening..." ? text : resultDiv.innerText + " " + text;
            }
        } catch (err) {
            console.error("Worker error:", err);
        }
    }
*/



function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. Clean response and split by newlines
    const lines = response.replace(/\*\*/g, '').split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 10);

    const currentBatch = [];
    const batchContainer = document.createElement('div');
    batchContainer.style.marginBottom = "24px";
    batchContainer.innerHTML = `<small style="color:#888; font-weight:bold;">Batch: ${timestamp}</small>`;

    // 2. Loop through up to 3 lines
    lines.slice(0, 3).forEach(fullText => {
        // CLEANUP: Strip generic labels
        const cleanText = fullText.replace(/^(Thoughtful question|Fact-check|Talking point|Question|Fact|Point)[:\s-—]*/i, '');

        // FIX: Access match[0] because .match() returns an array
        const match = cleanText.match(/^.*?[.!?](?:\s|$)/);
        const previewText = (match && match[0]) ? match[0].trim() : cleanText.substring(0, 80) + "...";
        
        currentBatch.push({ preview: previewText, detail: fullText });

        const card = document.createElement('div');
        card.style.cssText = `background:white; border:1px solid #d1d9e0; border-radius:12px; padding:15px; margin:10px 0; cursor:pointer; text-align:left; box-shadow:0 2px 6px rgba(0,0,0,0.06);`;
        
        card.innerHTML = `
            <div style="font-weight:700; color:#1a202c; font-size:0.95em;">${previewText}</div>
            <div style="font-size:0.8em; color:#007bff; margin-top:8px; font-weight:600;">→ Click for Deep Dive Analysis</div>
        `;

        card.onclick = () => getDetailedAnswer(fullText);
        batchContainer.appendChild(card);
    });

    if (batchContainer.children.length > 1) {
        llmDiv.prepend(batchContainer);
    }
}


function displaySuggestions(response) {
    const llmDiv = document.getElementById('llmResponse');
    const timestamp = new Date().toLocaleTimeString();
    
    // 1. Clean the AI response and split into lines
    const rawLines = response.replace(/\*\*/g, '').split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 5);

    // 2. THE FIX: Filter out lines that are JUST headers (like "Fact-check:")
    const genericHeaders = ["thoughtful question", "fact-check", "talking point", "suggestion", "question"];
    const actualContent = rawLines.filter(line => {
        const lowerLine = line.toLowerCase().replace(/[:\-\s]+$/, '');
        return !genericHeaders.includes(lowerLine);
    });

    const currentBatchSuggestions = [];
    const batchContainer = document.createElement('div');
    batchContainer.style.marginBottom = "24px";
    batchContainer.innerHTML = `<small style="color:gray;">Batch: ${timestamp}</small>`;

    // 3. Process the remaining lines (Actual content) into cards
    actualContent.slice(0, 3).forEach(fullText => {
        // CLEANUP: Remove leading dashes or quotes (the "UX Polish")
        const cleanText = fullText.replace(/^[-\s—:•*"']+|["']+$/g, '').trim();

        // EXTRACTION: Find the first sentence for the bold preview
        const match = cleanText.match(/^.*?[.!?](?:\s|$)/);
        const previewText = match ? match[0].trim() : cleanText.substring(0, 80) + "...";

        currentBatchSuggestions.push({ preview: previewText, detail: fullText });

        const card = document.createElement('div');
        card.style.cssText = `background:white; border:1px solid #d1d9e0; border-radius:12px; padding:15px; margin:10px 0; cursor:pointer; text-align:left; box-shadow:0 2px 6px rgba(0,0,0,0.06);`;
        
        card.innerHTML = `
            <div style="font-weight:700; color:#1a202c; font-size:0.95em;">${previewText}</div>
            <div style="font-size:0.8em; color:#007bff; margin-top:8px; font-weight:600;">→ Click for Deep Dive Analysis</div>
        `;

        card.onclick = () => getDetailedAnswer(fullText);
        batchContainer.appendChild(card);
    });

    if (currentBatchSuggestions.length > 0) {
        suggestionHistory.push({ time: timestamp, suggestions: currentBatchSuggestions });
        llmDiv.prepend(batchContainer);
    }
}



async function startRecordingCycle() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    const recordNextChunk = () => {
        if (!isRecording) return;

        const mediaRecorder = new MediaRecorder(stream);
        const chunks = [];

        mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
        
        mediaRecorder.onstop = async () => {
            const blob = new Blob(chunks, { type: 'audio/webm' }); 
            if (isRecording) sendToWorker(blob);
        };

        // Start the recorder
        mediaRecorder.start();

        // After 3 seconds, stop it to trigger onstop/sendToWorker, 
        // then immediately start the next one.
        setTimeout(() => {
            if (isRecording) {
                mediaRecorder.stop();
                recordNextChunk(); // The "Loop"
            } else {
                mediaRecorder.stop();
                stream.getTracks().forEach(track => track.stop()); // Turn off mic
            }
        }, 10000);
    };

    recordNextChunk();
}




document.getElementById('manualRefreshBtn').onclick = async () => {
    const apiKey = getConfig('groqKey');
    if (!apiKey || !fullTranscript.trim()) {
        alert("Wait for some transcription or add your API key first!");
        return;
    }

    const btn = document.getElementById('manualRefreshBtn');
    const originalText = btn.innerText;
    btn.innerText = "Refreshing...";
    btn.disabled = true;

    try {
        const windowSize = parseInt(getConfig('liveWindow')) || 3000;
        const liveCtx = fullTranscript.slice(-windowSize);

        const response = await fetch(link1, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                type: "chat", 
                apiKey: apiKey,
                systemPrompt: getConfig('livePrompt'),
                content: liveCtx 
            })
        });

        const data = await response.json();
        if (data.response) {
            displaySuggestions(data.response);
        }
    } catch (err) {
        console.error("Manual refresh failed:", err);
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
};


livePrompt: `Analyze the transcript and provide exactly 3 distinct suggestions. 

RULES:
1. Each suggestion must be exactly one informative paragraph.
2. Provide each suggestion on its own NEW LINE. 
3. START IMMEDIATELY with the insight. 
4. DO NOT use labels (e.g., 'Fact-check:', 'Question:').
5. DO NOT use bolding (**), bullet points, or numbering.`



async function startRecordingCycle() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    const recordNextChunk = () => {
        if (!isRecording) return;

        globalMediaRecorder = new MediaRecorder(stream); // 2. Assign to global
        const chunks = [];

        globalMediaRecorder.ondataavailable = (e) => chunks.push(e.data);
        
        globalMediaRecorder.onstop = async () => {
            const blob = new Blob(chunks, { type: 'audio/webm' }); 
            if (isRecording) {
                await sendToWorker(blob); // 3. Ensure this is 'await' so transcript finishes
            }
        };

        globalMediaRecorder.start();

        setTimeout(() => {
            if (isRecording && globalMediaRecorder.state === "recording") {
                globalMediaRecorder.stop();
                recordNextChunk(); 
            }
        }, 30000); // 4. Set to 30s as per requirement
    };

    recordNextChunk();
}



document.getElementById('manualRefreshBtn').onclick = async () => {
    const btn = document.getElementById('manualRefreshBtn');
    const originalText = btn.innerText;
    const apiKey = getConfig('groqKey');

    if (!apiKey) {
        alert("Please add your API key first!");
        return;
    }

    btn.innerText = "Updating Transcript...";
    btn.disabled = true;

    try {
        // 1. FORCE TRANSCRIPT UPDATE
        // Stopping the recorder triggers the onstop event, 
        // which sends the audio to the worker and updates fullTranscript.
        if (globalMediaRecorder && globalMediaRecorder.state === "recording") {
            globalMediaRecorder.stop();
            
            // Wait briefly for the 'transcribe' fetch to finish updating fullTranscript
            await new Promise(resolve => setTimeout(resolve, 2000));
        }

        if (!fullTranscript.trim()) {
            alert("Nothing has been said yet!");
            btn.innerText = originalText;
            btn.disabled = false;
            return;
        }

        // 2. GET FRESH SUGGESTIONS
        btn.innerText = "Getting Suggestions...";
        const windowSize = parseInt(getConfig('liveWindow')) || 3000;
        const liveCtx = fullTranscript.slice(-windowSize);

        const response = await fetch( 'https://transcript-app.skropff.workers.dev', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                type: "chat", 
                apiKey: apiKey,
                systemPrompt: getConfig('livePrompt'),
                content: liveCtx 
            })
        });

        const data = await response.json();
        if (data.response) {
            displaySuggestions(data.response);
        }

    } catch (err) {
        console.error("Manual refresh failed:", err);
        alert("Error during refresh. Check console.");
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
};

livePrompt: `Analyze the transcript and provide EXACTLY 3 helpful suggestions for the user. 
AIM FOR A MIX: 
Include a combination of: a thoughtful question to ask, a relevant talking point, a fact-check of a recent statement, or a clarification of a complex point.

RULES:
1. Provide exactly 3 distinct paragraphs.
2. DO NOT use labels (e.g., 'Talking Point:', 'Fact-check:').
3. Each paragraph must be a self-contained, valuable insight.
4. If a question was just asked in the transcript, prioritize providing a helpful answer as one of the 3 suggestions.
5. START IMMEDIATELY with the text of the suggestion.`
,
    
    // THE DETAIL PROMPT: Ensures the deep dive is factual and direct
    detailPrompt: `You are a subject matter expert. Based on the transcript and the specific suggestion provided, provide a direct, comprehensive deep-dive answer. Do not use AI disclaimers, do not say "As an AI...", and do not give conversation advice. Just provide the facts and analysis.`
};



window.onload = () => {
    Object.keys(DEFAULTS).forEach(key => {
        const savedValue = localStorage.getItem(`config_${key}`);
        document.getElementById(key).value = savedValue || DEFAULTS[key];
    });
};