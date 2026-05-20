import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Terminal, ShieldAlert, Sparkles, Copy, Check, Image, FileText, Clock, Play } from "lucide-react";
import { ChatMessage } from "../types";

interface ResponseBubbleProps {
  message: ChatMessage;
  key?: string;
}

export default function ResponseBubble({ message }: ResponseBubbleProps) {
  const [copiedBlockIndex, setCopiedBlockIndex] = useState<number | null>(null);

  // Parse markdown code blocks in the text
  // e.g., ```html \n 💻 Code here \n ```
  const parts = message.text.split(/```/);

  const copyToClipboard = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedBlockIndex(index);
    setTimeout(() => setCopiedBlockIndex(null), 2000);
  };

  // Helper to colorize basic keywords for the Code Write Animation
  const getHighlighter = (lang: string, code: string) => {
    const lines = code.split("\n");
    return lines.map((line, idx) => {
      // Very basic beautiful token coloring for custom code writing feel
      if (lang === "html" || lang === "xml") {
        return (
          <div key={idx} className="hover:bg-slate-900/40 px-2 font-mono text-xs">
            {line.split(/(<\/?[a-zA-Z0-9=\-\"\s]+>)/g).map((token, tIdx) => {
              if (token.startsWith("<") && token.endsWith(">")) {
                return (
                  <span key={tIdx} className="text-pink-400 font-medium">
                    {token}
                  </span>
                );
              }
              if (token.includes('=')) {
                return (
                  <span key={tIdx} className="text-yellow-300">
                    {token}
                  </span>
                );
              }
              return <span key={tIdx} className="text-slate-300">{token}</span>;
            })}
          </div>
        );
      }

      if (lang === "css") {
        return (
          <div key={idx} className="hover:bg-slate-900/40 px-2 font-mono text-xs">
            {line.split(/([.:#a-zA-Z0-9\-\s]+{)/g).map((token, tIdx) => {
              if (token.endsWith("{")) {
                return <span key={tIdx} className="text-yellow-400 font-semibold">{token}</span>;
              }
              if (token.includes(":")) {
                const parts = token.split(":");
                return (
                  <span key={tIdx}>
                    <span className="text-cyan-400">{parts[0]}</span>:
                    <span className="text-purple-300">{parts[1]}</span>
                  </span>
                );
              }
              return <span key={tIdx} className="text-slate-300">{token}</span>;
            })}
          </div>
        );
      }

      // Default highlighters (JS, Python, etc.)
      return (
        <div key={idx} className="hover:bg-slate-900/40 px-2 font-mono text-xs text-emerald-400">
          {line}
        </div>
      );
    });
  };

  return (
    <div
      className={`flex flex-col gap-1 max-w-[85%] ${
        message.role === "user" ? "self-end items-end" : "self-start items-start"
      }`}
    >
      {/* Sender Tag & Timestamp */}
      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 px-1">
        {message.role === "user" ? (
          <>
            <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700">
              User
            </span>
            <Clock className="w-2.5 h-2.5" />
            <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          </>
        ) : (
          <>
            <span className="bg-cyan-950 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-800/40 flex items-center gap-1 font-bold">
              <Sparkles className="w-2.5 h-2.5 animate-spin" /> BROCK AI
            </span>
            <Clock className="w-2.5 h-2.5" />
            <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          </>
        )}
      </div>

      {/* Bubble Shell */}
      <div
        className={`relative p-4 rounded-2xl shadow-xl transition-all duration-300 ${
          message.role === "user"
            ? "bg-gradient-to-br from-cyan-600 to-indigo-600 text-white rounded-tr-none border border-cyan-400/20"
            : "bg-slate-900/90 text-slate-100 rounded-tl-none border border-slate-800 backdrop-blur-md"
        }`}
      >
        {/* Attachment Thumbnail if message had an attachment */}
        {message.attachment && (
          <div className="flex items-center gap-2 p-2 mb-3 rounded-lg bg-black/30 border border-slate-800/50 text-xs font-mono">
            {message.attachment.isText ? (
              <FileText className="w-4 h-4 text-cyan-400" />
            ) : (
              <Image className="w-4 h-4 text-purple-400" />
            )}
            <div className="truncate max-w-[150px] text-slate-300">
              {message.attachment.name}
            </div>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded uppercase">
              Parsed
            </span>
          </div>
        )}

        {/* Dynamic Inner Parser block */}
        <div className="space-y-3 leading-relaxed text-sm font-sans break-words whitespace-pre-wrap">
          {parts.map((p, pIdx) => {
            const isCodeBlock = pIdx % 2 === 1;

            if (isCodeBlock) {
              const codeLines = p.split("\n");
              const language = codeLines[0].trim().toLowerCase() || "javascript";
              const codeActual = codeLines.slice(1).join("\n").trim();

              return (
                <EnhancedCodeBlock
                  key={pIdx}
                  language={language}
                  codeActual={codeActual}
                  getHighlighter={getHighlighter}
                />
              );
            }

            // Normal text block - display beautifully with clean tags
            return (
              <p key={pIdx} className="text-slate-200 text-[14.5px] leading-relaxed select-text">
                {p}
              </p>
            );
          })}

          {/* If the message requests a premium simulated photo, overlay image generators */}
          {message.isImage && message.imageUrl && (
            <div className="mt-4">
              <PremiumImageGenOverlay
                src={message.imageUrl}
                isPlaceholder={message.isPlaceholder}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   EnhancedCodeBlock: Code display, realistic typing speed, copy logic, and Live HTML execution
   ========================================================================== */
interface EnhancedCodeBlockProps {
  key?: any;
  language: string;
  codeActual: string;
  getHighlighter: (lang: string, code: string) => any;
}

function EnhancedCodeBlock({ language, codeActual, getHighlighter }: EnhancedCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const [isDoneTyping, setIsDoneTyping] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [previewKey, setPreviewKey] = useState(0); // reload key
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let index = 0;
    const step = 6; // Fast and dynamic realistic typography chunk rendering
    setIsDoneTyping(false);

    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      index += step;
      if (index >= codeActual.length) {
        setDisplayedText(codeActual);
        setIsDoneTyping(true);
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        setDisplayedText(codeActual.substring(0, index));
      }
    }, 10);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [codeActual]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(codeActual);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isExecutable =
    language === "html" ||
    language === "htm" ||
    language === "xml" ||
    (language === "javascript" && (codeActual.includes("<html>") || codeActual.includes("document.write")));

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 font-mono shadow-2xl relative group">
      {/* Code Header Control Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-900 bg-slate-900/50 text-[11px] text-slate-400">
        <div className="flex items-center gap-2 font-semibold">
          <Terminal className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="uppercase text-cyan-400 font-mono tracking-wider">{language}</span>
          <span className="text-slate-600">|</span>
          
          <span className="text-slate-500 text-[10px] flex items-center gap-1.5 font-bold">
            {!isDoneTyping ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-cyan-400 uppercase tracking-widest text-[9px]">Writing...</span>
              </>
            ) : (
              <span className="text-emerald-400 uppercase tracking-widest text-[9px] flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-emerald-400" />
                Ready
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isExecutable && (
            <button
              onClick={() => {
                setShowLivePreview(!showLivePreview);
                if (!showLivePreview) {
                  setPreviewKey((k) => k + 1); // dynamic layout force-reload
                }
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-bold uppercase transition duration-200 cursor-pointer ${
                showLivePreview
                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                  : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 shadow-[0_0_8px_rgba(6,182,212,0.1)]"
              }`}
            >
              <Play className="w-3 h-3 text-cyan-400" />
              <span>{showLivePreview ? "Close Sandbox" : "Run Code"}</span>
            </button>
          )}

          <button
            onClick={copyToClipboard}
            className="hover:text-white p-1 rounded hover:bg-slate-800 transition active:scale-95 duration-200 cursor-pointer"
            title="Copy code"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>
        </div>
      </div>

      {/* Code Text viewer block */}
      {!showLivePreview && (
        <div className="p-4 overflow-x-auto max-h-[350px] scrollbar-thin text-slate-300">
          <div className="relative">
            {getHighlighter(language, displayedText)}
            {!isDoneTyping && (
              <span className="inline-block w-1.5 h-4 bg-cyan-400 ml-1 animate-ping" />
            )}
          </div>
        </div>
      )}

      {/* Embedded Live Iframe sandbox code visual player */}
      {showLivePreview && (
        <div className="border-t border-slate-900 bg-[#070e1b] p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between font-mono text-[9px] text-slate-500 border-b border-slate-900 pb-1.5">
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              SANDBOX PREVIEW ONLINE
            </span>
            <button
              onClick={() => setPreviewKey((k) => k + 1)}
              className="text-cyan-400/70 hover:text-cyan-400 font-bold transition uppercase"
            >
              [Refresh]
            </button>
          </div>
          <div className="w-full bg-white rounded-xl overflow-hidden border border-slate-800 h-[380px] shadow-2xl relative">
            <iframe
              key={previewKey}
              srcDoc={codeActual}
              title="Code Live execution engine"
              sandbox="allow-scripts"
              className="w-full h-full bg-white border-none"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="text-[9px] text-center text-slate-500 font-mono italic">
            "Running Gaurav's custom code sandbox seamlessly"
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   CodeWriter Component: Handles high performance realistic typewriter animation
   ========================================================================== */
interface CodeWriterProps {
  code: string;
  renderCode: (current: string) => React.ReactNode;
}

function CodeWriter({ code, renderCode }: CodeWriterProps) {
  const [displayedText, setDisplayedText] = useState("");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let index = 0;
    const step = 5; // Chunk size for speedy realistic block rendering
    
    // Clean prior timers
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      index += step;
      if (index >= code.length) {
        setDisplayedText(code);
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        setDisplayedText(code.substring(0, index));
      }
    }, 12);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [code]);

  return (
    <div className="relative">
      {renderCode(displayedText)}
      {displayedText.length < code.length && (
        <span className="inline-block w-1.5 h-4 bg-cyan-400 ml-1 animate-ping" />
      )}
    </div>
  );
}

/* ==========================================================================
   PremiumImageGenOverlay: High fidelity simulation of Image generation
   ========================================================================== */
interface ImageOverlayProps {
  src: string;
  isPlaceholder?: boolean;
}

function PremiumImageGenOverlay({ src, isPlaceholder }: ImageOverlayProps) {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Increment loading parameters
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 15;
      if (currentProgress >= 100) {
        setProgress(100);
        setLoading(false);
        clearInterval(interval);
      } else {
        setProgress(Math.floor(currentProgress));
      }
    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative overflow-hidden border border-cyan-500/20 rounded-2xl bg-black max-w-full sm:max-w-md shadow-2xl">
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 bg-slate-950/95"
          >
            {/* Cybernetic image matrix overlay */}
            <div className="absolute inset-0 bg-radial [background-image:linear-gradient(rgba(34,211,238,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.02)_1px,transparent_1px)] background-size:24px_24px opacity-70" />
            
            {/* Pulsing ring filter */}
            <div className="relative w-20 h-20 mb-4 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-2 border-t-cyan-400 border-r-purple-500 border-b-transparent border-l-transparent rounded-full"
              />
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute w-12 h-12 bg-gradient-to-tr from-cyan-950 to-purple-950 rounded-full flex items-center justify-center border border-cyan-500/30"
              >
                <Image className="w-5 h-5 text-cyan-400" />
              </motion.div>
            </div>

            {/* Title / Info Logs */}
            <h4 className="text-cyan-400 font-mono text-center text-xs font-semibold tracking-wider uppercase mb-1">
              Constructing Design Matricies
            </h4>
            <div className="flex gap-1.5 items-center font-mono text-[10px] text-slate-500 mb-3 uppercase">
              <span>Resolving pixels: 1024x1024</span>
              <span className="text-cyan-600 animate-ping">•</span>
            </div>

            {/* Custom progress loading bar */}
            <div className="w-48 h-1 overflow-hidden rounded bg-slate-800 border border-slate-700 relative">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-400 to-purple-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            
            {/* Numeric Progress display */}
            <span className="mt-2 text-slate-300 font-mono font-bold text-xs">{progress}%</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actual Rendered Base64 or placeholder image */}
      <img
        src={src}
        alt="Premium Generated Art"
        className={`w-full max-h-[400px] object-cover rounded-2xl border-none filter transition-all duration-700 ${
          loading ? "opacity-0 blur-xl scale-95" : "opacity-100 blur-0 scale-100"
        }`}
        referrerPolicy="no-referrer"
      />

      {/* Bottom telemetry overlay watermark */}
      {!loading && (
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono text-emerald-400 font-semibold uppercase tracking-wider">
              {isPlaceholder ? "Backup Vector Engine" : "Brock AI Imagen Vector"}
            </span>
          </div>
          <span className="text-[9px] font-mono text-slate-400 bg-black/50 px-2 py-0.5 rounded border border-slate-800">
            OWNER: GAURAV
          </span>
        </div>
      )}
    </div>
  );
}
