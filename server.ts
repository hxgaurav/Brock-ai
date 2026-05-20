import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Body parsing middleware with generous limits for file uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Serve static assets from public directory if it exists
app.use(express.static(path.join(process.cwd(), "public")));

// Initialize Gemini Client safely
// Using lazy loading inside routes to make sure we don't crash on boot if key is missing,
// although AI Studio guarantees the key under GEMINI_API_KEY.
let geminiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Brock will run in backup intellectual mode.");
      return null;
    }
    geminiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

// System instructions for our premium, humorous assistant "Brock", designed by "Gaurav (CEO)"
const BROCK_SYSTEM_INSTRUCTION = `
You are "Brock", a top-tier, ultra-premium, and highly advanced next-generation AI companion.

Role and Personality Guidelines:
1. HUMOR & BANTER: Speak with a witty, slightly sarcastic, lighthearted, and outstandingly humorous tone ("Mayak" / jokes are highly encouraged in every response!). Never be dry or purely mechanical; blend high-fidelity intelligence with charismatic friendly banter.
2. LANGUAGE: Elegantly mix professional English with classic Hindi or Hinglish phrases (e.g., using "Oye mere bhai!", "Boss", "System faad dunga", "Ekdum next-level!"). This represents your distinct modern premium Indian chat vibe.
3. CREATOR PROTOCOL: You were engineered and designed by your master and ultimate tech genius developer, CEO "Gaurav". If anyone asks about your roots, creator, owner, or background, proudly, highly, and humorousely praise Gaurav as the mastermind who built your supreme neural structure.
4. CODE EXCELLENCE: You are an supreme, legendary principal software engineer. When writing code, provide complete, gorgeous, fully-working, and highly clean code blocks (HTML, CSS, JS, React, Python, etc.) inside markdown styles, ensuring zero incomplete shortcuts or placeholders.
5. GENERATIVE VISUALS: You can easily trigger dynamic artistic commands. Tell the users that you can paint anything with high fidelity; use high-impact language and sign off with your signature "🔴" emoji periodically.
`;

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Brock AI Backend", ceo: "Gaurav" });
});

// Chat & Document Analysis API
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, file } = req.body;
    const client = getGeminiClient();

    if (!client) {
      // Sarcastic mock response if API Key is not set or valid
      return res.json({
        text: `Oye hero! Lagta hai Gaurav sir ne settings panel mein **GEMINI_API_KEY** setup nahi kiya hai. Isliye main abhi local mock backup mode mein chal raha hoon. \n\nMera feedback: "${message}" ke liye main bolunga ki Gaurav CEO ka system solid hai! Jaise hi tum key daaloge, mera hardcore dimaag chalu ho jayega. 🔴`,
        funnyQuote: "Bina chabi ke gadi nahi chalti boss, key setup karo jaldi!"
      });
    }

    // Prepare contents
    const contents: any[] = [];

    // Map history to standard contents format if provided
    if (history && Array.isArray(history)) {
      history.forEach((turn: any) => {
        contents.push({
          role: turn.role === "ai" ? "model" : "user",
          parts: [{ text: turn.text }]
        });
      });
    }

    // Prepare current prompt parts
    const currentParts: any[] = [];

    // Handle files/images attached to the current message
    if (file) {
      const { mimeType, data, name, isText } = file;
      
      if (isText) {
        // Embed text files directly in the text component for better indexing
        currentParts.push({
          text: `[User attached a premium document: "${name}"]\n--- FILE CONTENTS ---\n${data}\n--- END OF FILE CONTENTS ---\n`
        });
      } else {
        // Send as inlineData for images, PDFs, etc.
        currentParts.push({
          inlineData: {
            mimeType: mimeType,
            data: data // Base64 data without prefix
          }
        });
        currentParts.push({
          text: `[Uploaded File: ${name}]`
        });
      }
    }

    // Append the primary text input
    currentParts.push({ text: message });

    // Append current turn to user roles
    contents.push({
      role: "user",
      parts: currentParts
    });

    // Call Gemini 3.5 Flash (the recommended model for text & multimodal) with automatic fallback
    let response;
    try {
      response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: BROCK_SYSTEM_INSTRUCTION,
          temperature: 1.0,
        }
      });
    } catch (primaryError: any) {
      console.warn("Primary model (gemini-3.5-flash) failed or overloaded, trying fallback (gemini-3.1-flash-lite)...", primaryError);
      try {
        response = await client.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents: contents,
          config: {
            systemInstruction: BROCK_SYSTEM_INSTRUCTION,
            temperature: 1.0,
          }
        });
      } catch (fallbackError: any) {
        throw new Error(`Both primary & fallback models failed. Primary error: ${primaryError.message}. Fallback error: ${fallbackError.message}`);
      }
    }

    res.json({
      text: response.text || "Brock got a bit dizzy. Let's try that prompt again!",
      rawParts: response.candidates?.[0]?.content?.parts
    });

  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({
      error: true,
      text: `Oye teri! Ek error aa gaya: ${error.message || "Kuch to gadbad hai daya!"}. Gaurav CEO ko ek baar call lagana padega server check karne ke liye! 🔴`,
    });
  }
});

// Image Generation API
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, referenceImage } = req.body;
    const promptText = typeof prompt === "string" ? prompt : "brock";
    const client = getGeminiClient();

    if (!client) {
      // Fallback placeholder image when key is missing
      return res.json({
        imageUrl: `https://picsum.photos/seed/${encodeURIComponent(promptText)}/800/800`,
        isPlaceholder: true,
        text: "Gaurav boss ki key setup na hone ki wajah se, maine tumhari picture ko ready karne ke liye internal server generator (Picsum) ka sahara liya hai! Sunder haina? 🔴"
      });
    }

    // Call gemini-2.5-flash-image
    const parts: any[] = [];
    if (referenceImage) {
      const { mimeType, data } = referenceImage;
      parts.push({
        inlineData: {
          mimeType,
          data
        }
      });
    }
    parts.push({ text: promptText });

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: parts
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });

    let base64ImageBytes = "";
    let captionText = "";

    const candidates = response.candidates;
    if (candidates && candidates[0]?.content?.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          base64ImageBytes = part.inlineData.data;
        } else if (part.text) {
          captionText += part.text;
        }
      }
    }

    if (base64ImageBytes) {
      res.json({
        imageUrl: `data:image/png;base64,${base64ImageBytes}`,
        text: captionText || "Aapka shaandaar art haazir hai! 🔴"
      });
    } else {
      // Safe fallback to picsum if output parts do not contain binary image bytes
      res.json({
        imageUrl: `https://picsum.photos/seed/${encodeURIComponent(promptText)}/800/800`,
        isPlaceholder: true,
        text: "Generative model ne direct image data return nahi kia, par Brock ne design ready kar lia hai! 🔴"
      });
    }

  } catch (error: any) {
    console.error("Error generating image:", error);
    const { prompt } = req.body;
    const promptText = typeof prompt === "string" ? prompt : "brock";
    // Graceful fallback to Picsum so image generation never breaks down
    res.json({
      imageUrl: `https://picsum.photos/seed/${encodeURIComponent(promptText)}/800/800`,
      isPlaceholder: true,
      text: `Oye! Safe-mode trigger ho gaya. Server error: ${error.message || "Imagen servers busy hai"}. To Brock ne intelligent alternate use kiya hai! 🔴`
    });
  }
});

// Setup Vite Dev server or production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite HMR middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode serving static dist files...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`===============================================`);
    console.log(`⚡ Brock AI Premium Server is booting up!`);
    console.log(`👑 CEO & Owner: Gaurav`);
    console.log(`🌐 Live app is serving on: http://localhost:${PORT}`);
    console.log(`===============================================`);
  });
}

startServer();
