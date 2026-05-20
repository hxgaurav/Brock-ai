import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageSquare,
  Image as ImageIcon,
  Paperclip,
  Send,
  X,
  FileText,
  AlertCircle,
  TrendingUp,
  Sparkles,
  RefreshCw,
  Award,
  Terminal,
  Volume2,
  Trash2,
  Smile
} from "lucide-react";
import BrockLogo from "./components/BrockLogo";
import ResponseBubble from "./components/ResponseBubble";
import { ChatMessage, FileAttachment } from "./types";

export default function App() {
  // Local state variables
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      role: "ai",
      text: "Welcome to Brock AI, your premium high-fidelity assistant. ⚡\n\nI am engineered with state-of-the-art intelligence capable of generating full code stacks, creating spectacular paintings, and rendering complex details. Feel free to prompt me, upload documents, or trigger creative tasks.\n\n*(psst... If you ever wonder who the absolute mastermind behind this entire system is, just ask me about my background or creator! 😉)* 🔴",
      timestamp: new Date(),
    }
  ]);
  const [inputText, setInputText] = useState("");
  
  // File upload state variables
  const [attachedFile, setAttachedFile] = useState<FileAttachment | null>(null);
  const [uploadProgress, setUploadProgress] = useState(false);
  const [uploadTaskMsg, setUploadTaskMsg] = useState("");

  // Thinking / Processing states
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingQuote, setThinkingQuote] = useState("Brock is spinning up custom logic... 🔴");

  // Visual metrics counts (for aesthetic dashboard value only)
  const [stats, setStats] = useState({
    jokesTold: 4,
    codesWritten: 15,
    imagesGenerated: 6,
  });

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto scroll to chat bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking, uploadProgress]);

  // Rotating funny status quotes during thinks
  useEffect(() => {
    if (!isThinking) return;
    const quotes = [
      "Brock is analyzing client requests... 🔴",
      "Gaurav CEO ke server se data sync ho raha hai... 💻",
      "Brock is crafting a funny reaction joke... 😂",
      "Synthesizing high-class pixel parameters... 🎨",
      "Writing clean bug-free code blocks... 🚀",
    ];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % quotes.length;
      setThinkingQuote(quotes[i]);
    }, 2800);

    return () => clearInterval(interval);
  }, [isThinking]);

  // Handle Text/File Input Sending
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText !== undefined ? customText : inputText.trim();
    if (!textToSend && !attachedFile) return;

    // Build the user message object
    const userMsgId = `msg-${Date.now()}`;
    const newUserMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: textToSend,
      timestamp: new Date(),
      attachment: attachedFile
        ? {
            name: attachedFile.name,
            mimeType: attachedFile.mimeType,
            isText: attachedFile.isText,
          }
        : undefined,
    };

    setMessages((prev) => [...prev, newUserMessage]);
    if (customText === undefined) {
      setInputText("");
    }
    
    // Hold reference to currently attached file and clear it from UI immediately
    const fileReference = attachedFile;
    setAttachedFile(null);

    // Boot Up the Thinking status
    setIsThinking(true);

    // Check if user is requesting image generation specifically
    const isImageGenerationRequest =
      textToSend.toLowerCase().includes("generate") ||
      textToSend.toLowerCase().includes("create image") ||
      textToSend.toLowerCase().includes("make picture") ||
      textToSend.toLowerCase().includes("image of") ||
      textToSend.toLowerCase().includes("picture of") ||
      textToSend.toLowerCase().includes("draw");

    try {
      if (isImageGenerationRequest) {
        // Increment Image Stats
        setStats((prev) => ({ ...prev, imagesGenerated: prev.imagesGenerated + 1 }));

        const response = await fetch("/api/generate-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: textToSend,
            referenceImage: fileReference && !fileReference.isText ? fileReference : null,
          }),
        });

        const data = await response.json();
        setIsThinking(false);

        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: "ai",
            text: data.text || `Maine tumhare liye ek masterpiece bana dia hai Boss! Check karo. 🔴`,
            isImage: true,
            imageUrl: data.imageUrl,
            isPlaceholder: data.isPlaceholder || false,
            timestamp: new Date(),
          },
        ]);
      } else {
        // Normal text block/code request or document analyzer
        // Check dynamic increments for stats
        const isCodeRequest =
          textToSend.toLowerCase().includes("code") ||
          textToSend.toLowerCase().includes("html") ||
          textToSend.toLowerCase().includes("css") ||
          textToSend.toLowerCase().includes("javascript") ||
          textToSend.toLowerCase().includes("write file");

        const isJokeRequest =
          textToSend.toLowerCase().includes("joke") ||
          textToSend.toLowerCase().includes("mayak") ||
          textToSend.toLowerCase().includes("mazak") ||
          textToSend.toLowerCase().includes("funny");

        if (isCodeRequest) {
          setStats((prev) => ({ ...prev, codesWritten: prev.codesWritten + 1 }));
        }
        if (isJokeRequest) {
          setStats((prev) => ({ ...prev, jokesTold: prev.jokesTold + 1 }));
        }

        // Map messages history to a simpler backend-friendly payload
        const reqHistory = messages
          .slice(-10) // last 10 messages for lightweight context
          .map((m) => ({
            role: m.role,
            text: m.text,
          }));

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: textToSend,
            history: reqHistory,
            file: fileReference
              ? {
                  name: fileReference.name,
                  mimeType: fileReference.mimeType,
                  data: fileReference.data.replace(/^data:.*,/, ""), // strip out data scheme headers
                  isText: fileReference.isText,
                }
              : null,
          }),
        });

        const data = await response.json();
        setIsThinking(false);

        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: "ai",
            text: data.text || "Kuch to gadbad hai, server ne koi jabab nahi dia!",
            timestamp: new Date(),
          },
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setIsThinking(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "ai",
          text: `Oye teri! Connectivity issue aa gaya hai lagta hai. Padhne me dikkat ho rahi hai. Par chinta mat karo, Gaurav CEO ne mujhe offline survival code bhi dia hai! Thodi der baad dubara try karo. 🔴`,
          timestamp: new Date(),
        },
      ]);
    }
  };

  // Handle file picker selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    processSelectedFile(file);
  };

  // Convert files / documents under dynamic loaders
  const processSelectedFile = (file: File) => {
    setUploadProgress(true);
    setUploadTaskMsg("Scanning payload matrices...");

    const reader = new FileReader();

    // Check if the uploaded file is a raw text file or web source
    const isTextFile =
      file.type.startsWith("text/") ||
      file.name.endsWith(".json") ||
      file.name.endsWith(".js") ||
      file.name.endsWith(".ts") ||
      file.name.endsWith(".tsx") ||
      file.name.endsWith(".html") ||
      file.name.endsWith(".css") ||
      file.name.endsWith(".csv") ||
      file.name.endsWith(".md");

    reader.onload = async (event) => {
      const resultString = event.target?.result as string;
      
      setTimeout(() => {
        setAttachedFile({
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          data: resultString,
          isText: isTextFile,
          size: `${(file.size / 1024).toFixed(1)} KB`,
        });
        setUploadProgress(false);
      }, 1500); // 1.5s simulated working delay for file reading visual style!
    };

    if (isTextFile) {
      setUploadTaskMsg("Decompressing strings & code syntax...");
      reader.readAsText(file);
    } else {
      setUploadTaskMsg("Aligning image pixels with vision framework...");
      reader.readAsDataURL(file);
    }
  };

  // Triggering instant suggestions for easy testing
  const triggerSuggestion = (prompt: string) => {
    handleSendMessage(prompt);
  };

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans relative">
      {/* Premium Ambient Cosmic Background Mesh - Like Google Gemini */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Futuristic Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:32px_32px]" />
        
        {/* Floating Aurora Glow 1 - Cyan */}
        <motion.div
          animate={{
            x: ["0%", "20%", "-10%", "0%"],
            y: ["0%", "-15%", "15%", "0%"],
            scale: [1, 1.2, 0.9, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-[10%] -left-[10%] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-cyan-500/10 via-teal-500/5 to-transparent blur-[120px]"
        />

        {/* Floating Aurora Glow 2 - Purple/Pink */}
        <motion.div
          animate={{
            x: ["0%", "-15%", "20%", "0%"],
            y: ["0%", "20%", "-10%", "0%"],
            scale: [1, 0.85, 1.15, 1],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-[20%] right-[10%] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-indigo-500/10 via-purple-600/5 to-pink-500/5 blur-[140px]"
        />

        {/* Floating Aurora Glow 3 - Amber Sparkle */}
        <motion.div
          animate={{
            x: ["-10%", "10%", "-5%", "-10%"],
            y: ["10%", "-10%", "5%", "10%"],
            scale: [0.9, 1.1, 1, 0.9],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[30%] left-[40%] w-[350px] h-[350px] rounded-full bg-radial from-amber-500/5 to-transparent blur-[90px]"
        />
      </div>

      {/* ── LEFT SIDEBAR ── */}
      <aside className="w-80 border-r border-slate-900/60 bg-slate-900/30 backdrop-blur-2xl flex flex-col justify-between h-full hidden md:flex z-10 relative">
        {/* Upper side: Brand Logo header and nav tabs */}
        <div className="flex flex-col gap-6 p-5">
          <div className="py-2">
            <BrockLogo size="md" />
          </div>

          <div className="flex flex-col gap-2 p-4 rounded-2xl bg-cyan-950/10 border border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.05)]">
            <span className="text-[10px] font-bold font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              SYSTEM PROTOCOL
            </span>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Brock is operating on Next-Level generative frameworks, optimized for rapid code compilation and hyper-realistic vision creation.
            </p>
          </div>

          {/* Quick Stats sidebar monitor */}
          <div className="border border-slate-900 bg-slate-950/40 rounded-2xl p-4 mt-2 space-y-3">
            <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              Intelligence Counters
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono text-slate-300">
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-900">
                <div className="text-[9px] text-slate-500">JOKES SENT</div>
                <div className="font-bold text-cyan-400 text-sm mt-0.5">{stats.jokesTold}</div>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-900">
                <div className="text-[9px] text-slate-500">CODES DRAWN</div>
                <div className="font-bold text-purple-400 text-sm mt-0.5">{stats.codesWritten}</div>
              </div>
            </div>
            <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-900/60 font-mono text-[10px] text-slate-400">
              <span className="text-slate-500 block uppercase text-[8px] mb-0.5">Images Generated</span>
              <span className="font-bold text-emerald-400 text-xs">{stats.imagesGenerated} Masterpieces</span>
            </div>
          </div>
        </div>

        {/* Lower side: CEO Owner copyright display block */}
        <div className="p-5 border-t border-slate-900 bg-slate-950/60 flex flex-col gap-1.5 justify-center">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-[11px] font-mono text-slate-400 font-bold">
              CONNECTED TO CLOUD RUN
            </span>
          </div>
          <p className="text-[10px] text-slate-500 font-mono">
            System engineered under command of CEO/Owner **Gaurav sir**. Brock AI is licensed and proudly hosted live.
          </p>
        </div>
      </aside>

      {/* ── RIGHT CONTAINER SHEET ── */}
      <main className="flex-1 flex flex-col h-full bg-slate-950/20 backdrop-blur-3xl relative overflow-hidden z-10">
        {/* Top bar header */}
        <header className="h-16 border-b border-slate-900 bg-slate-900/10 backdrop-blur-md px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo in header for Mobile rendering devices */}
            <div className="md:hidden">
              <BrockLogo size="sm" showText={false} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-sans font-black text-white text-md tracking-tight leading-none uppercase">
                  Brock Chat Studio
                </h1>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-emerald-400 font-mono hidden sm:inline uppercase">
                  Brock is online • Mayak Mode Active
                </span>
              </div>
              <p className="text-[10.5px] text-slate-400 mt-1 font-sans">
                Ask anything. I will write complete code, render paintings, or crack raw jokes.
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 text-xs font-mono">
            <span className="text-slate-400">System Code:</span>
            <span className="bg-slate-900 border border-slate-800 text-cyan-400 font-bold px-2.5 py-1 rounded-md shadow-inner">
              Gaurav_CEO_2026
            </span>
          </div>
        </header>

        {/* Chat Room direct display */}
        <div className="flex-1 overflow-hidden relative">
          <div className="w-full h-full flex flex-col justify-between">
            {/* Message display container */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              {messages.map((msg) => (
                <ResponseBubble key={msg.id} message={msg} />
              ))}

                  {/* 1. THINKING STYLE ANIMATION IN CHAT */}
                  {isThinking && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col gap-1 max-w-[80%] self-start items-start"
                    >
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                        <span className="bg-cyan-950 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-800/40 animate-pulse uppercase">
                          Thinking Mode
                        </span>
                      </div>
                      <div className="bg-slate-900/90 border border-slate-800 text-slate-100 p-4 rounded-2xl rounded-tl-none shadow-xl flex items-center gap-3">
                        {/* Three pulsating dots */}
                        <div className="flex gap-1 items-center">
                          {[0, 1, 2].map((idx) => (
                            <motion.span
                              key={idx}
                              animate={{
                                y: [-4, 4, -4],
                                scale: [0.9, 1.15, 0.9],
                                opacity: [0.4, 1, 0.4]
                              }}
                              transition={{
                                duration: 1.2,
                                repeat: Infinity,
                                delay: idx * 0.15,
                                ease: "easeInOut"
                              }}
                              className="w-2.5 h-2.5 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                            />
                          ))}
                        </div>
                        <span className="text-xs font-mono text-cyan-400 animate-pulse">
                          Thinking...
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {/* 2. WORKING STYLE ANIMATION (FILE UPLOADER / CONTEXT PROCESSING) */}
                  {uploadProgress && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-3 bg-slate-900/40 border border-cyan-500/20 p-4 rounded-xl max-w-sm"
                    >
                      {/* Rotating HUD circle animation */}
                      <div className="relative w-8 h-8 flex items-center justify-center">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 border-2 border-t-cyan-400 border-r-transparent border-b-cyan-500/40 border-l-transparent rounded-full"
                        />
                        <FileText className="w-4 h-4 text-cyan-400 animate-pulse" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white font-mono uppercase tracking-wide">
                          Brock Working Mode
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono animate-pulse">
                          {uploadTaskMsg}
                        </span>
                      </div>
                    </motion.div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* Suggestions triggers (Gaurav can click instantly) */}
                {messages.length === 1 && (
                  <div className="px-6 py-2 flex flex-col gap-2 bg-gradient-to-t from-slate-950 to-transparent">
                    <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-widest flex items-center gap-1.5">
                      <Sparkles className="w-3 text-cyan-400 animate-spin" />
                      Try Prompt Suggestions
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        {
                          title: "Crack a Funny Joke",
                          prompt: "Oye Brock, ek ekdum mast, dhasu joke sunao jo humare CEO Gaurav sir ko bohot pasand aaye! 😂",
                          action: "Tell Joke"
                        },
                        {
                          title: "Generate a Vision Art",
                          prompt: "Generate a detailed premium visual of a sleek cyber motorcycle under blue neon Tokyo rains. Unreal engine render.",
                          action: "Image Gen"
                        },
                        {
                          title: "Write premium HTML/CSS",
                          prompt: "Write a complete beautiful HTML single page application containing a neon clock and beautiful interactive falling matrix effects.",
                          action: "Code Write"
                        }
                      ].map((item, idx) => (
                        <button
                          key={idx}
                          onClick={() => triggerSuggestion(item.prompt)}
                          className="p-3 text-left rounded-xl bg-slate-900/50 border border-slate-900 hover:border-cyan-500/30 font-sans cursor-pointer transition-all duration-300 hover:bg-slate-900/80 hover:-translate-y-0.5"
                        >
                          <div className="text-xs font-bold text-slate-200">{item.title}</div>
                          <p className="text-[10px] text-slate-500 mt-1 line-clamp-1 truncate font-mono">{item.prompt}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-[9px] text-cyan-400 font-mono font-bold uppercase">{item.action}</span>
                            <span className="text-[9px] bg-slate-950 px-1 py-0.2 text-slate-500 rounded border border-slate-850">Try</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── LOWER DESKTOP BAR FOR ACTIVE ATTACHMENTS & TYPING CONTROL ── */}
                <div className="p-4 md:p-6 border-t border-slate-900 bg-slate-900/10 backdrop-blur-md">
                  {/* Attached file thumbnail token */}
                  {attachedFile && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center justify-between p-2.5 mb-3 rounded-xl bg-cyan-950/20 border border-cyan-800/30 text-xs font-mono"
                    >
                      <div className="flex items-center gap-2">
                        {attachedFile.isText ? (
                          <FileText className="w-4 h-4 text-cyan-400" />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-purple-400 animate-pulse" />
                        )}
                        <span className="font-semibold text-slate-200 truncate max-w-[180px]">
                          {attachedFile.name}
                        </span>
                        <span className="text-[9px] bg-cyan-950/80 text-cyan-400 px-1.5 py-0.2 rounded font-mono border border-cyan-800/40">
                          {attachedFile.size}
                        </span>
                      </div>
                      <button
                        onClick={() => setAttachedFile(null)}
                        className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition cursor-pointer"
                        title="Remove file"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}

                  {/* Input form layout */}
                  <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 rounded-2xl p-2 focus-within:border-cyan-500/40 transition duration-300">
                    <div className="flex items-center gap-1.5 pl-2">
                      {/* Paperclip upload buttons */}
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-800/50 rounded-xl transition duration-200 cursor-pointer relative"
                        title="Attach Document / Code"
                      >
                        <Paperclip className="w-5 h-5" />
                      </button>
                      {/* Hidden classic input fields */}
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept="*/*"
                      />
                    </div>

                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendMessage();
                      }}
                      placeholder="Ask Brock to write complete code, render images, tell a joke..."
                      className="flex-1 bg-transparent border-none text-slate-200 placeholder-slate-500 text-sm focus:outline-hidden py-2"
                    />

                    {/* Send Button */}
                    <button
                      onClick={() => handleSendMessage()}
                      className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-lg transition duration-200 active:scale-95 flex items-center justify-center cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Grounding tags branding details */}
                  <div className="flex justify-between items-center mt-3 px-1 text-[10px] font-mono text-slate-500">
                    <div className="flex items-center gap-1">
                      <Terminal className="w-3 h-3 text-cyan-400" />
                      <span>Brock Agent Core v2.5 Online</span>
                    </div>
                    <span>SYSTEM OWNER: GAURAV (CEO)</span>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
  );
}
