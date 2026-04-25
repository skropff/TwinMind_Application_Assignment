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
};
