import { useState, useRef, useEffect } from "react";
import { chatWithAI, analyzeImage } from "../services/api";

const SUGGESTIONS_GENERAL = [
  "Best time to visit popular destinations?",
  "How to travel on a tight budget?",
  "Essential travel safety tips",
  "What vaccinations do I need?",
  "How to find cheap flights?",
  "Best travel apps to download",
];
const SUGGESTIONS_TRIP = (dest) => [
  `What are the must-see spots in ${dest}?`,
  `Best local food to try in ${dest}?`,
  `Is ${dest} safe for solo travellers?`,
  `What currency is used in ${dest}?`,
  `Cultural etiquette tips for ${dest}?`,
  `Hidden gems in ${dest}?`,
];

const VISION_SUGGESTIONS = [
  "Translate these symbols",
  "What does this inscription say?",
  "What is this monument?",
  "Explain the cultural meaning",
];

const fmt = (d) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// Convert File → base64 string (no prefix)
const toBase64 = (file) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(r.result.split(",")[1]);
  r.onerror = rej;
  r.readAsDataURL(file);
});

export default function ChatBot({ itinerary }) {
  const dest = itinerary?.destination;
  const SUGG = dest ? SUGGESTIONS_TRIP(dest) : SUGGESTIONS_GENERAL;

  const [open, setOpen]           = useState(false);
  const [minimised, setMinimised] = useState(false);
  const [msgs, setMsgs]           = useState([initialMsg(dest, itinerary)]);
  const [input, setInput]         = useState("");
  const [loading, setLoading]     = useState(false);
  const [unread, setUnread]       = useState(0);

  // Vision state
  const [imgFile, setImgFile]       = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [visionMode, setVisionMode] = useState(false);

  const endRef   = useRef(null);
  const inputRef = useRef(null);
  const fileRef  = useRef(null);

  // Reset greeting when itinerary changes
  useEffect(() => {
    setMsgs([initialMsg(dest, itinerary)]);
    setImgFile(null); setImgPreview(null); setVisionMode(false);
  }, [dest]);

  useEffect(() => {
    if (open) { endRef.current?.scrollIntoView({ behavior: "smooth" }); setUnread(0); }
  }, [msgs, open]);

  useEffect(() => {
    if (open) { setMinimised(false); inputRef.current?.focus(); }
  }, [open]);

  // ── Image pick ──────────────────────────────
  const pickImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { alert("Image too large. Max 10MB."); return; }
    setImgFile(file);
    setVisionMode(true);
    const reader = new FileReader();
    reader.onload = () => setImgPreview(reader.result);
    reader.readAsDataURL(file);
    fileRef.current.value = "";
    inputRef.current?.focus();
  };

  const clearImage = () => {
    setImgFile(null); setImgPreview(null); setVisionMode(false);
  };

  // ── Send ─────────────────────────────────────
  const send = async (text) => {
    const content = (text || input).trim();

    // Vision send
    if (imgFile) {
      const question = content || "Translate and explain any symbols, inscriptions, or text in this image. Provide historical and cultural context.";
      const userMsg  = { role: "user", content: question, image: imgPreview, ts: new Date() };
      setMsgs(m => [...m, userMsg]);
      setInput(""); clearImage(); setLoading(true);
      try {
        const b64 = await toBase64(imgFile);
        const res = await analyzeImage({ image: b64, mimeType: imgFile.type, question });
        setMsgs(m => [...m, { role: "assistant", content: res.reply, ts: new Date() }]);
      } catch (e) {
        const msg = e.response?.data?.error || "Couldn't analyze the image. Check your Gemini API key is valid.";
        setMsgs(m => [...m, { role: "assistant", content: `⚠️ ${msg}`, ts: new Date() }]);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Text send
    if (!content || loading) return;
    setInput("");
    const userMsg  = { role: "user", content, ts: new Date() };
    const updated  = [...msgs, userMsg];
    setMsgs(updated);
    setLoading(true);
    try {
      const apiMsgs = updated.map(m => ({ role: m.role, content: m.content }));
      const res = await chatWithAI({ messages: apiMsgs, itineraryContext: itinerary || null });
      setMsgs(m => [...m, { role: "assistant", content: res.reply, ts: new Date() }]);
      if (!open) setUnread(n => n + 1);
    } catch (e) {
      setMsgs(m => [...m, { role: "assistant", content: "Sorry, I had trouble connecting. Please try again! 🙏", ts: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  const clear = () => { setMsgs([initialMsg(dest, itinerary)]); clearImage(); };

  const render = (txt) =>
    txt.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br/>");

  const showSugg = msgs.length <= 1;
  const canSend  = (input.trim() || imgFile) && !loading;

  return (
    <>
      {open && (
        <div className={`chat-panel ${minimised ? "minimised" : ""}`}>

          {/* Header */}
          <div className="chat-hdr">
            <div className="chat-hdr-info">
              <div className="chat-avatar-hdr">🤖</div>
              <div>
                <strong>Travel Assistant</strong>
                <span className="chat-online">● Online{visionMode ? " · 📷 Vision" : ""}</span>
              </div>
            </div>
            <div className="chat-hdr-btns">
              <button title="Clear chat" onClick={clear}>🗑️</button>
              <button title="Minimise"   onClick={() => setMinimised(m => !m)}>{minimised ? "▲" : "▼"}</button>
              <button title="Close"      onClick={() => setOpen(false)}>✕</button>
            </div>
          </div>

          {!minimised && (
            <>
              {/* Context pill */}
              {dest && (
                <div className="chat-ctx-pill">
                  🗺️ {itinerary.totalDays}-day {dest} · {itinerary.currency} {itinerary.totalBudget?.toLocaleString()}
                </div>
              )}

              {/* Vision tip banner */}
              {!dest && !visionMode && (
                <div className="vision-tip">
                  📷 Tip: Upload a photo of a monument or inscription to translate symbols!
                </div>
              )}

              {/* Messages */}
              <div className="chat-msgs">
                {msgs.map((m, i) => (
                  <div key={i} className={`cmsg ${m.role}`}>
                    {m.role === "assistant" && <span className="cmsg-av">🤖</span>}
                    <div className="cmsg-wrap">
                      {m.image && (
                        <img src={m.image} alt="uploaded" className="cmsg-img" />
                      )}
                      <div className="cmsg-bubble" dangerouslySetInnerHTML={{ __html: render(m.content) }}/>
                      <span className="cmsg-ts">{fmt(m.ts)}</span>
                    </div>
                    {m.role === "user" && <span className="cmsg-av">👤</span>}
                  </div>
                ))}

                {loading && (
                  <div className="cmsg assistant">
                    <span className="cmsg-av">🤖</span>
                    <div className="cmsg-wrap">
                      <div className="cmsg-bubble typing-bbl"><span/><span/><span/></div>
                      {visionMode && <span className="cmsg-ts">Analyzing image...</span>}
                    </div>
                  </div>
                )}
                <div ref={endRef}/>
              </div>

              {/* Suggestion chips */}
              {showSugg && !visionMode && (
                <div className="chat-suggs">
                  {SUGG.slice(0, 4).map(s => (
                    <button key={s} className="chat-chip" onClick={() => send(s)}>{s}</button>
                  ))}
                </div>
              )}

              {/* Vision suggestion chips */}
              {visionMode && (
                <div className="chat-suggs">
                  {VISION_SUGGESTIONS.map(s => (
                    <button key={s} className="chat-chip vision-chip" onClick={() => send(s)}>{s}</button>
                  ))}
                </div>
              )}

              {/* Image preview */}
              {imgPreview && (
                <div className="img-preview-wrap">
                  <img src={imgPreview} alt="preview" className="img-preview"/>
                  <button className="img-clear" onClick={clearImage} title="Remove image">✕</button>
                  <span className="img-label">📷 Ready to analyze</span>
                </div>
              )}

              {/* Input row */}
              <div className="chat-input-row">
                {/* Hidden file input */}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  style={{ display: "none" }}
                  onChange={pickImage}
                />

                {/* Camera button */}
                <button
                  className={`cam-btn ${visionMode ? "cam-active" : ""}`}
                  onClick={() => fileRef.current.click()}
                  title="Upload monument photo"
                >
                  📷
                </button>

                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
                  placeholder={visionMode ? "Ask about the image (or press ➤ to auto-analyze)..." : dest ? `Ask about ${dest}...` : "Ask anything or upload a photo..."}
                  disabled={loading}
                  maxLength={500}
                />

                <button
                  className={`chat-send ${canSend ? "active" : ""}`}
                  onClick={() => send()}
                  disabled={!canSend}
                >
                  {loading ? <span className="send-spin"/> : "➤"}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* FAB */}
      <button className={`chat-fab ${open ? "fab-open" : ""}`} onClick={() => setOpen(o => !o)} title="Travel Assistant">
        <span className="fab-icon">{open ? "✕" : "💬"}</span>
        {!open && unread > 0 && <span className="fab-badge">{unread}</span>}
        {!open && <span className="fab-label">Ask AI</span>}
      </button>
    </>
  );
}

function initialMsg(dest, itinerary) {
  return {
    role: "assistant",
    content: dest
      ? `Hi! ✈️ I'm your travel assistant for your **${itinerary.totalDays}-day ${dest}** trip. I know your full itinerary — ask me anything!\n\n📷 You can also **upload a photo of a monument or inscription** and I'll translate the symbols for you.`
      : "Hi! I'm your AI travel assistant 🌍\n\nAsk me anything about travel — or **upload a photo of a monument** and I'll translate its symbols and inscriptions! 📷",
    ts: new Date(),
  };
}
