import { useState, useEffect, useRef, useCallback } from "react";

// ─── UTILITY HOOKS ────────────────────────────────────────────────────────────

function useTypewriter(text, speed = 45, startDelay = 0, active = true) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!active) return;
    setDisplayed("");
    setDone(false);
    let i = 0;
    const delay = setTimeout(() => {
      const iv = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) { clearInterval(iv); setDone(true); }
      }, speed);
      return () => clearInterval(iv);
    }, startDelay);
    return () => clearTimeout(delay);
  }, [text, speed, startDelay, active]);
  return [displayed, done];
}

function useAchievements() {
  const [achievements, setAchievements] = useState([]);
  const [toast, setToast] = useState(null);
  const unlock = useCallback((id, label) => {
    setAchievements(prev => {
      if (prev.includes(id)) return prev;
      setToast(label);
      setTimeout(() => setToast(null), 3500);
      return [...prev, id];
    });
  }, []);
  return { achievements, toast, unlock };
}

// ─── PARTICLE FIELD ───────────────────────────────────────────────────────────

function ParticleField({ count = 60, color = "#a78bfa" }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.4 + 0.1,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      });
      pts.forEach((p, i) => {
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 90) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = color;
            ctx.globalAlpha = (1 - d / 90) * 0.07;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [count, color]);
  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}

// ─── ACHIEVEMENT TOAST ────────────────────────────────────────────────────────

function AchievementToast({ message }) {
  if (!message) return null;
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 9999,
      background: "#0f0f0f", border: "1px solid #a78bfa",
      borderRadius: 10, padding: "12px 20px", fontFamily: "monospace",
      color: "#a78bfa", fontSize: 12, letterSpacing: "0.05em",
      boxShadow: "0 4px 24px rgba(167,139,250,0.15)",
      animation: "slideIn 0.3s ease"
    }}>
      <div style={{ color: "#f59e0b", fontSize: 10, marginBottom: 4 }}>🏆 ACHIEVEMENT UNLOCKED</div>
      <div>{message}</div>
    </div>
  );
}

// ─── PHASE 0: INTRO ───────────────────────────────────────────────────────────

function IntroScreen({ onContinue, unlock }) {
  const [line1, done1] = useTypewriter("Hi, Prachi.", 80, 600);
  const [line2, done2] = useTypewriter("Someone built something just for you.", 50, 2200);
  const [line3, done3] = useTypewriter("It took an embarrassingly long time.", 50, 4600);
  const [line4, done4] = useTypewriter("Worth it though.", 60, 7000);
  const [showBtn, setShowBtn] = useState(false);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const iv = setInterval(() => setBlink(b => !b), 530);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (done4) setTimeout(() => setShowBtn(true), 900);
  }, [done4]);

  return (
    <div style={{
      minHeight: "100vh", background: "#080810",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'JetBrains Mono', 'Courier New', monospace",
      position: "relative", overflow: "hidden"
    }}>
      <ParticleField count={45} color="#a78bfa" />
      <div style={{ position: "relative", zIndex: 2, maxWidth: 580, padding: "0 32px" }}>
        <div style={{ color: "#a78bfa", fontSize: "clamp(28px, 5vw, 48px)", letterSpacing: "0.04em", marginBottom: 32, fontWeight: 400 }}>
          {line1}<span style={{ opacity: blink && !done1 ? 1 : 0 }}>█</span>
        </div>
        {done1 && (
          <div style={{ color: "#d4d4d8", fontSize: "clamp(14px, 2.2vw, 18px)", marginBottom: 20, lineHeight: 1.6 }}>
            {line2}<span style={{ opacity: blink && !done2 ? 1 : 0 }}>█</span>
          </div>
        )}
        {done2 && (
          <div style={{ color: "#71717a", fontSize: "clamp(13px, 1.9vw, 16px)", marginBottom: 16, lineHeight: 1.6 }}>
            {line3}<span style={{ opacity: blink && !done3 ? 1 : 0 }}>█</span>
          </div>
        )}
        {done3 && (
          <div style={{ color: "#52525b", fontSize: "clamp(12px, 1.7vw, 15px)", marginBottom: 56, lineHeight: 1.6, fontStyle: "italic" }}>
            {line4}<span style={{ opacity: blink && !done4 ? 1 : 0 }}>█</span>
          </div>
        )}
        {showBtn && (
          <button
            onClick={() => { unlock("showed_up", "Actually clicked the button"); onContinue(); }}
            style={{
              background: "transparent", border: "1px solid #a78bfa",
              color: "#a78bfa", padding: "14px 40px", fontFamily: "monospace",
              fontSize: 14, letterSpacing: "0.12em", cursor: "pointer",
              borderRadius: 6, transition: "all 0.25s",
              animation: "fadeIn 0.8s ease"
            }}
            onMouseEnter={e => { e.target.style.background = "#a78bfa"; e.target.style.color = "#080810"; }}
            onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = "#a78bfa"; }}
          >[ ENTER ]</button>
        )}
      </div>
    </div>
  );
}

// ─── PHASE 1: PROFILE ─────────────────────────────────────────────────────────

const profileQuestions = [
  {
    q: "It's 11 PM. You're in bed. You:",
    opts: ["Asleep instantly", "Scrolling for one more hour", "Overthinking something from 3 years ago", "Watching something for the 4th time"],
    reactions: {
      "Asleep instantly": "Impressive. Suspicious, even.",
      "Scrolling for one more hour": "The algorithm has won. We accept this.",
      "Overthinking something from 3 years ago": "That specific memory is about to resurface. Sorry.",
      "Watching something for the 4th time": "Comfort rewatch? Genuinely valid life choice."
    }
  },
  {
    q: "Someone cancels plans last minute. You feel:",
    opts: ["Honestly relieved", "Annoyed but I'll live", "A little hurt", "Already making new plans"],
    reactions: {
      "Honestly relieved": "The introvert wins again.",
      "Annoyed but I'll live": "Balanced. Mature. Slightly annoyed.",
      "A little hurt": "That's fair. Plans matter.",
      "Already making new plans": "Respect. Zero time wasted."
    }
  },
  {
    q: "Your ideal Sunday is:",
    opts: ["Completely unplanned", "One thing, done slowly", "Packed but fun", "Why is it Sunday already"],
    reactions: {
      "Completely unplanned": "No agenda. Just vibes.",
      "One thing, done slowly": "The correct answer. Objectively.",
      "Packed but fun": "You're the person who adds things to your done list.",
      "Why is it Sunday already": "Monday is filing paperwork. Understood."
    }
  },
  {
    q: "You see a text. You read it and don't reply for 2 hours. You're:",
    opts: ["Busy, actually", "Composing the perfect response", "Forgot it existed", "Sending a vibe"],
    reactions: {
      "Busy, actually": "Sure.",
      "Composing the perfect response": "We appreciate the craft.",
      "Forgot it existed": "Happens to the best of us. Frequently.",
      "Sending a vibe": "A deliberate move. Power."
    }
  },
  {
    q: "Coffee or tea?",
    opts: ["Coffee. Non-negotiable.", "Tea, actually", "Both. At different times.", "Neither and I'm thriving"],
    reactions: {
      "Coffee. Non-negotiable.": "Noted for the date planner.",
      "Tea, actually": "Also noted.",
      "Both. At different times.": "Diplomatically indecisive. Loveable.",
      "Neither and I'm thriving": "Water superiority. Respect."
    }
  }
];

function ProfilePhase({ onDone, unlock }) {
  const [qIdx, setQIdx] = useState(0);
  const [reaction, setReaction] = useState("");
  const [answers, setAnswers] = useState([]);
  const [showReaction, setShowReaction] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleChoice = (opt) => {
    unlock("answered", "Answered Something Honestly (Maybe)");
    const r = profileQuestions[qIdx].reactions[opt];
    setReaction(r);
    setShowReaction(true);
    const newAnswers = [...answers, opt];
    setAnswers(newAnswers);
    setTimeout(() => {
      setShowReaction(false);
      setTimeout(() => {
        if (qIdx < profileQuestions.length - 1) {
          setQIdx(i => i + 1);
        } else {
          setProcessing(true);
          setTimeout(() => onDone(newAnswers), 2200);
        }
      }, 200);
    }, 1700);
  };

  const current = profileQuestions[qIdx];
  const progress = (qIdx / profileQuestions.length) * 100;

  return (
    <div style={{
      minHeight: "100vh", background: "#08080f",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "monospace", position: "relative", overflow: "hidden"
    }}>
      <ParticleField count={25} color="#818cf8" />
      <div style={{ position: "relative", zIndex: 2, width: "100%", maxWidth: 580, padding: "0 28px" }}>

        <div style={{ marginBottom: 44 }}>
          <div style={{ color: "#6366f1", fontSize: 11, letterSpacing: "0.2em", marginBottom: 6, textTransform: "uppercase" }}>
            Getting to know you
          </div>
          <div style={{ height: 2, background: "#1c1c2e", borderRadius: 2, marginTop: 12 }}>
            <div style={{
              height: "100%", background: "linear-gradient(90deg, #6366f1, #a78bfa)",
              borderRadius: 2, width: `${progress}%`, transition: "width 0.6s ease"
            }} />
          </div>
        </div>

        {processing ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#a78bfa", fontSize: 20, marginBottom: 12 }}>Analyzing...</div>
            <div style={{ color: "#3f3f50", fontSize: 12 }}>(the answers don't actually do anything)</div>
          </div>
        ) : (
          <div>
            <div style={{
              color: "#f4f4f5", fontSize: "clamp(17px, 3vw, 24px)",
              marginBottom: 36, lineHeight: 1.5, fontWeight: 400
            }}>
              {current.q}
            </div>
            {showReaction ? (
              <div style={{
                color: "#f59e0b", fontSize: 17, fontStyle: "italic",
                padding: "16px 0", minHeight: 56, animation: "fadeIn 0.3s ease"
              }}>
                {reaction}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {current.opts.map(opt => (
                  <button key={opt} onClick={() => handleChoice(opt)} style={{
                    background: "transparent", border: "1px solid #27272a",
                    color: "#a1a1aa", padding: "15px 20px", fontFamily: "monospace",
                    fontSize: 14, textAlign: "left", cursor: "pointer",
                    borderRadius: 8, transition: "all 0.2s", letterSpacing: "0.01em"
                  }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = "#a78bfa";
                      e.currentTarget.style.color = "#f4f4f5";
                      e.currentTarget.style.background = "rgba(167,139,250,0.07)";
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = "#27272a";
                      e.currentTarget.style.color = "#a1a1aa";
                      e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span style={{ color: "#3f3f50", marginRight: 12 }}>›</span>{opt}
                  </button>
                ))}
              </div>
            )}
            <div style={{ color: "#27272a", fontSize: 11, marginTop: 24 }}>
              {qIdx + 1} / {profileQuestions.length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PHASE 2: THE APOLOGY ─────────────────────────────────────────────────────

function ApologyPhase({ onDone }) {
  const [step, setStep] = useState(0);
  const [blink, setBlink] = useState(true);
  const [showContinue, setShowContinue] = useState(false);

  const lines = [
    { text: "Actually, hold on.", color: "#a78bfa", size: "clamp(20px, 3.5vw, 30px)" },
    { text: "Before we continue.", color: "#71717a", size: "clamp(14px, 2vw, 18px)" },
    { text: "I need to say something.", color: "#52525b", size: "clamp(13px, 1.8vw, 16px)" },
  ];

  useEffect(() => {
    const iv = setInterval(() => setBlink(b => !b), 530);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (step < lines.length) {
      const t = setTimeout(() => setStep(s => s + 1), step === 0 ? 1200 : 2000);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => setShowContinue(true), 1000);
      return () => clearTimeout(t);
    }
  }, [step]);

  return (
    <div style={{
      minHeight: "100vh", background: "#06060d",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "monospace", position: "relative", overflow: "hidden"
    }}>
      <ParticleField count={20} color="#6366f1" />
      <div style={{ position: "relative", zIndex: 2, maxWidth: 540, padding: "0 28px", textAlign: "center" }}>
        {lines.slice(0, step).map((l, i) => (
          <div key={i} style={{
            color: l.color, fontSize: l.size, marginBottom: 24,
            animation: "fadeIn 0.8s ease", lineHeight: 1.5
          }}>
            {l.text}
          </div>
        ))}
        {showContinue && (
          <div style={{ animation: "fadeIn 1s ease", marginTop: 20 }}>
            <div style={{
              background: "#0f0f1e", border: "1px solid #27272a",
              borderRadius: 12, padding: "32px 36px", marginBottom: 32,
              textAlign: "left"
            }}>
              <div style={{ color: "#f4f4f5", fontSize: "clamp(14px, 2vw, 17px)", lineHeight: 1.9, marginBottom: 0 }}>
                <span style={{ color: "#a78bfa" }}>Sorry about last Friday.</span>
                <br /><br />
                <span style={{ color: "#71717a" }}>
                  I handled that badly and I know it. You didn't deserve that, and I should've been better.
                  <br /><br />
                  I'm not saying it here because it's easier than in person.
                  <br />
                  I'm saying it here because I meant to and kept not doing it.
                  <br /><br />
                  So — genuinely — I'm sorry.
                </span>
              </div>
            </div>
            <button onClick={onDone} style={{
              background: "transparent", border: "1px solid #3f3f50",
              color: "#71717a", padding: "13px 36px", fontFamily: "monospace",
              fontSize: 13, cursor: "pointer", borderRadius: 6,
              letterSpacing: "0.1em", transition: "all 0.2s"
            }}
              onMouseEnter={e => { e.target.style.borderColor = "#a78bfa"; e.target.style.color = "#a78bfa"; }}
              onMouseLeave={e => { e.target.style.borderColor = "#3f3f50"; e.target.style.color = "#71717a"; }}
            >[ okay, continue ]</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PHASE 3: OBSERVATIONS ────────────────────────────────────────────────────

const observations = [
  "You read the apology twice.",
  "You're still not sure how you feel about this website.",
  "You've already decided what you're going to say about this to someone.",
  "You're a little curious what comes next. Admit it.",
  "You're more patient than you give yourself credit for.",
  "You kept going. That means something.",
];

function ObservationsPhase({ onDone, unlock }) {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTimeout(() => setReady(true), 1600);
  }, []);

  const handleNext = () => {
    unlock("curious", "Completed The Observation Sequence");
    setVisible(false);
    setTimeout(() => {
      if (idx < observations.length - 1) {
        setIdx(i => i + 1);
        setVisible(true);
      } else {
        onDone();
      }
    }, 400);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#060610",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: "monospace", position: "relative", overflow: "hidden"
    }}>
      <ParticleField count={20} color="#f59e0b" />
      <div style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: 560, padding: "0 28px" }}>
        <div style={{ color: "#f59e0b", fontSize: 10, letterSpacing: "0.3em", marginBottom: 60, textTransform: "uppercase" }}>
          Observations
        </div>

        {ready && (
          <div style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(10px)",
            transition: "all 0.4s ease"
          }}>
            <div style={{
              color: "#f4f4f5", fontSize: "clamp(18px, 3.5vw, 26px)",
              fontWeight: 400, lineHeight: 1.6, marginBottom: 56
            }}>
              "{observations[idx]}"
            </div>
            <button onClick={handleNext} style={{
              background: "transparent", border: "none",
              color: "#3f3f50", padding: "10px 28px", fontFamily: "monospace",
              fontSize: 12, cursor: "pointer", letterSpacing: "0.12em",
              transition: "color 0.2s"
            }}
              onMouseEnter={e => e.target.style.color = "#f4f4f5"}
              onMouseLeave={e => e.target.style.color = "#3f3f50"}
            >continue →</button>
            <div style={{ color: "#1c1c2e", fontSize: 11, marginTop: 20 }}>
              {idx + 1} / {observations.length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PHASE 4: MINI GAMES ──────────────────────────────────────────────────────

function HiddenButton({ unlock }) {
  const [found, setFound] = useState(false);
  return (
    <div style={{
      position: "relative", height: 180, border: "1px dashed #1c1c2e",
      borderRadius: 10, marginBottom: 16, overflow: "hidden"
    }}>
      <div style={{ color: "#3f3f50", fontSize: 12, padding: 20, lineHeight: 1.6 }}>
        There's a button hidden somewhere on this surface.
        <br />Find it.
      </div>
      <button
        onClick={() => { if (!found) { setFound(true); unlock("finder", "Finds What Isn't Obvious"); }}}
        style={{
          position: "absolute", bottom: 16, right: 20,
          width: 10, height: 10, background: found ? "#a78bfa" : "transparent",
          border: found ? "none" : "none", cursor: "pointer", borderRadius: "50%",
          transition: "all 0.3s"
        }}
      />
      {found && (
        <div style={{ color: "#a78bfa", fontSize: 13, padding: "0 20px", animation: "fadeIn 0.4s ease" }}>
          Found it. Good eyes.
        </div>
      )}
    </div>
  );
}

function MovingTarget({ unlock }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [caught, setCaught] = useState(false);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (caught) return;
    const iv = setInterval(() => {
      setPos({ x: 15 + Math.random() * 68, y: 20 + Math.random() * 60 });
    }, 850);
    return () => clearInterval(iv);
  }, [caught]);

  return (
    <div style={{
      position: "relative", height: 180, border: "1px dashed #1c1c2e",
      borderRadius: 10, marginBottom: 16, overflow: "hidden"
    }}>
      <div style={{ color: "#3f3f50", fontSize: 12, padding: 20 }}>
        {caught
          ? <span style={{ color: "#a78bfa" }}>Got it. {attempts === 1 ? "First try. Wow." : `${attempts} attempt${attempts > 1 ? "s" : ""}. Worth it."` }</span>
          : `Catch the dot. Attempts: ${attempts}`}
      </div>
      {!caught && (
        <button
          onClick={() => { setAttempts(a => a + 1); setCaught(true); unlock("catcher", "Surprisingly Good Reflexes"); }}
          style={{
            position: "absolute",
            left: `${pos.x}%`, top: `${pos.y}%`,
            width: 22, height: 22, background: "#f59e0b",
            border: "none", borderRadius: "50%", cursor: "pointer",
            transition: "left 0.75s cubic-bezier(0.34,1.56,0.64,1), top 0.75s cubic-bezier(0.34,1.56,0.64,1)",
            transform: "translate(-50%, -50%)"
          }}
        />
      )}
    </div>
  );
}

const wouldYouRather = [
  {
    q: "Would you rather:",
    opts: ["Know exactly how a movie ends before watching it", "Never know how a movie ends until it happens"],
    comment: "The suspense people always win this one."
  },
  {
    q: "Would you rather:",
    opts: ["Only be able to whisper for the rest of your life", "Only be able to shout"],
    comment: "Both are deeply inconvenient in restaurants."
  },
  {
    q: "Would you rather:",
    opts: ["Live in a city where it's always raining", "Live in a city where it's always sunny but crowded"],
    comment: "The correct answer is rain and you know it."
  }
];

function WouldYouRather({ unlock }) {
  const [qIdx, setQIdx] = useState(0);
  const [chosen, setChosen] = useState(null);
  const q = wouldYouRather[qIdx];

  return (
    <div style={{ border: "1px dashed #1c1c2e", borderRadius: 10, padding: 20, marginBottom: 16 }}>
      <div style={{ color: "#71717a", fontSize: 13, marginBottom: 16 }}>{q.q}</div>
      {chosen ? (
        <div>
          <div style={{ color: "#a78bfa", fontSize: 13, marginBottom: 12 }}>{q.comment}</div>
          {qIdx < wouldYouRather.length - 1 && (
            <button onClick={() => { setQIdx(i => i + 1); setChosen(null); }}
              style={{
                background: "transparent", border: "1px solid #1c1c2e",
                color: "#52525b", padding: "8px 16px", fontFamily: "monospace",
                fontSize: 11, cursor: "pointer", borderRadius: 6, transition: "all 0.2s"
              }}
              onMouseEnter={e => { e.target.style.borderColor = "#a78bfa"; e.target.style.color = "#a78bfa"; }}
              onMouseLeave={e => { e.target.style.borderColor = "#1c1c2e"; e.target.style.color = "#52525b"; }}
            >next →</button>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {q.opts.map(opt => (
            <button key={opt} onClick={() => { setChosen(opt); unlock("chooser", "Makes Impossible Decisions"); }}
              style={{
                background: "transparent", border: "1px solid #1c1c2e",
                color: "#71717a", padding: "10px 16px", fontFamily: "monospace",
                fontSize: 12, cursor: "pointer", borderRadius: 6,
                textAlign: "left", transition: "all 0.2s", lineHeight: 1.4
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#f59e0b"; e.currentTarget.style.color = "#f59e0b"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#1c1c2e"; e.currentTarget.style.color = "#71717a"; }}
            >› {opt}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function GamesPhase({ onDone, unlock }) {
  const [titleText] = useTypewriter("CHALLENGE SEQUENCE", 70, 300);

  return (
    <div style={{
      minHeight: "100vh", background: "#070710",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: "monospace", position: "relative",
      overflow: "hidden", padding: "48px 24px"
    }}>
      <ParticleField count={18} color="#818cf8" />
      <div style={{ position: "relative", zIndex: 2, width: "100%", maxWidth: 560 }}>
        <div style={{ color: "#6366f1", fontSize: 11, letterSpacing: "0.2em", marginBottom: 6, textTransform: "uppercase" }}>
          {titleText}
        </div>
        <div style={{ color: "#27272a", fontSize: 11, marginBottom: 36 }}>No instructions. Figure it out.</div>

        <HiddenButton unlock={unlock} />
        <MovingTarget unlock={unlock} />
        <WouldYouRather unlock={unlock} />

        <button onClick={onDone} style={{
          marginTop: 20, background: "transparent",
          border: "1px solid #1c1c2e", color: "#3f3f50",
          padding: "14px 32px", fontFamily: "monospace",
          fontSize: 12, cursor: "pointer", borderRadius: 8,
          letterSpacing: "0.1em", transition: "all 0.2s", width: "100%"
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#a78bfa"; e.currentTarget.style.color = "#a78bfa"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#1c1c2e"; e.currentTarget.style.color = "#3f3f50"; }}
        >[ next phase ] →</button>
      </div>
    </div>
  );
}

// ─── PHASE 5: SELF-AWARE ──────────────────────────────────────────────────────

const selfAwareLines = [
  { text: "I need to be honest with you.", delay: 0, color: "#a78bfa" },
  { text: "This website has exactly one purpose.", delay: 2200, color: "#71717a" },
  { text: "Everything before this was just...", delay: 4200, color: "#52525b" },
  { text: "courage-building infrastructure.", delay: 5800, color: "#52525b" },
  { text: "Which worked, by the way.", delay: 7600, color: "#71717a" },
  { text: "Mostly.", delay: 9000, color: "#3f3f50" },
  { text: "Here we go.", delay: 10800, color: "#a78bfa" },
];

function SelfAwarePhase({ onDone }) {
  const [visibleLines, setVisibleLines] = useState([]);
  const [showExit, setShowExit] = useState(false);

  useEffect(() => {
    selfAwareLines.forEach((l, i) => {
      setTimeout(() => {
        setVisibleLines(prev => [...prev, { text: l.text, color: l.color }]);
        if (i === selfAwareLines.length - 1) {
          setTimeout(() => setShowExit(true), 1400);
        }
      }, l.delay);
    });
  }, []);

  return (
    <div style={{
      minHeight: "100vh", background: "#050510",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: "monospace", position: "relative", overflow: "hidden"
    }}>
      <ParticleField count={12} color="#a78bfa" />
      <div style={{
        position: "relative", zIndex: 2, maxWidth: 480,
        padding: "0 28px", textAlign: "center"
      }}>
        {visibleLines.map((line, i) => (
          <div key={i} style={{
            color: line.color,
            fontSize: "clamp(14px, 2.5vw, 20px)",
            marginBottom: 20,
            animation: "fadeIn 0.9s ease",
            lineHeight: 1.5
          }}>
            {line.text}
          </div>
        ))}
        {showExit && (
          <button onClick={onDone} style={{
            marginTop: 48,
            background: "#a78bfa",
            border: "none",
            color: "#080810",
            padding: "16px 52px",
            fontFamily: "monospace",
            fontSize: 14, cursor: "pointer",
            borderRadius: 6, letterSpacing: "0.15em",
            fontWeight: 700, transition: "all 0.2s",
            animation: "fadeIn 0.8s ease"
          }}
            onMouseEnter={e => { e.target.style.background = "#c4b5fd"; }}
            onMouseLeave={e => { e.target.style.background = "#a78bfa"; }}
          >[ I'M READY ]</button>
        )}
      </div>
    </div>
  );
}

// ─── PHASE 6: GLITCH ─────────────────────────────────────────────────────────

function GlitchTransition({ onDone }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setFrame(i);
      if (i >= 9) { clearInterval(iv); setTimeout(onDone, 300); }
    }, 110);
    return () => clearInterval(iv);
  }, [onDone]);

  const bgs = ["#080810", "#a78bfa", "#f43f5e", "#080810", "#f59e0b", "#080810", "#6366f1", "#080810", "#f4f4f5"];
  const texts = ["loading the question...", "████████████████████", "loading the question...", "████████████████", "the question", "████████████████████", "the question", "loading...", "almost."];

  return (
    <div style={{
      minHeight: "100vh",
      background: bgs[frame % bgs.length],
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "monospace", overflow: "hidden", transition: "background 0.06s"
    }}>
      <div style={{
        color: frame % 2 === 0 ? "#f4f4f5" : "#080810",
        fontSize: "clamp(16px, 4vw, 36px)",
        letterSpacing: "0.06em",
        transform: `translateX(${(frame % 3 - 1) * 6}px)`,
        transition: "all 0.06s", textAlign: "center"
      }}>
        {texts[frame % texts.length]}
      </div>
    </div>
  );
}

// ─── PHASE 7: THE QUESTION ────────────────────────────────────────────────────

function RevealPhase({ onResponse }) {
  const [step, setStep] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);
  const [showButtons, setShowButtons] = useState(false);

  const preamble = [
    { text: "Okay.", delay: 400, color: "#a78bfa", size: "clamp(22px, 4vw, 32px)" },
    { text: "This is the part I've been stalling on.", delay: 1800, color: "#71717a", size: "clamp(13px, 2vw, 17px)" },
    { text: "No more games.", delay: 3400, color: "#52525b", size: "clamp(12px, 1.8vw, 15px)" },
  ];

  useEffect(() => {
    preamble.forEach((l, i) => {
      setTimeout(() => {
        setStep(s => s + 1);
        if (i === preamble.length - 1) {
          setTimeout(() => setShowQuestion(true), 1600);
          setTimeout(() => setShowButtons(true), 3400);
        }
      }, l.delay);
    });
  }, []);

  return (
    <div style={{
      minHeight: "100vh", background: "#fafafa",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: "'JetBrains Mono', monospace", padding: "0 28px"
    }}>
      <div style={{ maxWidth: 520, textAlign: "center" }}>
        {preamble.slice(0, step).map((l, i) => (
          <div key={i} style={{
            color: l.color, fontSize: l.size,
            marginBottom: 20, animation: "fadeIn 1s ease", lineHeight: 1.5
          }}>
            {l.text}
          </div>
        ))}

        {showQuestion && (
          <div style={{
            color: "#111", fontSize: "clamp(24px, 5vw, 42px)",
            fontWeight: 500, marginTop: 48, marginBottom: 52,
            lineHeight: 1.35, animation: "fadeIn 1.2s ease"
          }}>
            Would you like to go on a date with me?
          </div>
        )}

        {showButtons && (
          <div style={{ animation: "fadeIn 0.8s ease" }}>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 36 }}>
              {[
                { label: "YES", bg: "#111", color: "#fff", hoverBg: "#333" },
                { label: "MAYBE", bg: "transparent", color: "#999", border: "#ddd" },
                { label: "NO", bg: "transparent", color: "#ccc", border: "#eee" }
              ].map(opt => (
                <button key={opt.label} onClick={() => onResponse(opt.label)} style={{
                  background: opt.bg,
                  border: `1px solid ${opt.border || opt.bg}`,
                  color: opt.color,
                  padding: "14px 36px", fontFamily: "monospace", fontSize: 14,
                  cursor: "pointer", borderRadius: 6, letterSpacing: "0.12em",
                  transition: "all 0.2s"
                }}
                  onMouseEnter={e => {
                    if (opt.label === "YES") e.target.style.background = "#333";
                    else { e.target.style.borderColor = "#999"; e.target.style.color = "#555"; }
                  }}
                  onMouseLeave={e => {
                    if (opt.label === "YES") e.target.style.background = "#111";
                    else { e.target.style.borderColor = opt.border || "#ddd"; e.target.style.color = opt.color; }
                  }}
                >{opt.label}</button>
              ))}
            </div>
            <div style={{ color: "#ccc", fontSize: 12, lineHeight: 2 }}>
              Not because of the website.<br />
              Not because you made it to the end.<br />
              Just because I'd genuinely like to.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PHASE 8: RESPONSE ────────────────────────────────────────────────────────

function ResponseScreen({ answer, onDatePlan, unlock }) {
  const [subText, setSubText] = useState("");
  const [showNext, setShowNext] = useState(false);

  useEffect(() => {
    unlock("answered_the_question", "Actually Answered The Question");
    if (answer === "YES") {
      setTimeout(() => setSubText("Excellent.\n\nThe developer is very, very pleased.\n\n(The developer is me.)"), 800);
      setTimeout(() => setShowNext(true), 2800);
    } else if (answer === "MAYBE") {
      setTimeout(() => setSubText("Fair.\n\nProceeding to the date planner anyway.\n\nOptimistic, I know."), 800);
      setTimeout(() => onDatePlan(), 3000);
    } else {
      setTimeout(() => setSubText("Completely understood.\n\nThis website respects your answer.\n\n...\n\nIt would also like to note that 'no' is accepted but not fully processed yet."), 800);
      setTimeout(() => setShowNext(true), 3200);
    }
  }, [answer]);

  return (
    <div style={{
      minHeight: "100vh",
      background: answer === "YES" ? "#06060f" : "#080808",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: "monospace", padding: "0 28px",
      position: "relative", overflow: "hidden"
    }}>
      {answer === "YES" && <ParticleField count={80} color="#a78bfa" />}
      <div style={{ position: "relative", zIndex: 2, maxWidth: 460, textAlign: "center" }}>
        <div style={{
          color: answer === "YES" ? "#a78bfa" : answer === "MAYBE" ? "#f59e0b" : "#52525b",
          fontSize: "clamp(40px, 8vw, 72px)", marginBottom: 36,
          animation: "fadeIn 0.6s ease", letterSpacing: "0.05em"
        }}>
          {answer}
        </div>
        <div style={{
          color: "#52525b", fontSize: 15, lineHeight: 2.2,
          whiteSpace: "pre-line", animation: "fadeIn 0.8s ease"
        }}>
          {subText}
        </div>
        {showNext && (
          <button onClick={onDatePlan} style={{
            marginTop: 44,
            background: answer === "YES" ? "#a78bfa" : "#1c1c2e",
            border: "none",
            color: answer === "YES" ? "#080810" : "#71717a",
            padding: "16px 44px", fontFamily: "monospace",
            fontSize: 13, cursor: "pointer", borderRadius: 6,
            letterSpacing: "0.12em", fontWeight: 700,
            transition: "all 0.2s", animation: "fadeIn 0.8s ease"
          }}>
            {answer === "YES" ? "[ PLAN THE DATE ]" : "[ FILE APPEAL ]"}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── PHASE 9: DATE PLANNER ────────────────────────────────────────────────────

const activities = [
  { id: "coffee", label: "☕  Coffee", desc: "Somewhere quiet enough to actually talk." },
  { id: "walk", label: "🌿  Walk", desc: "No fixed destination. Best kind." },
  { id: "food", label: "🍜  Food", desc: "The correct answer to most things." },
  { id: "movie", label: "🎬  Movie", desc: "Gives us something to argue about after." },
  { id: "icecream", label: "🍦  Ice cream", desc: "Impossible to be unhappy eating ice cream." },
  { id: "surprise", label: "✦  Surprise me", desc: "Full trust. No notes." },
];

function DatePlanner({ unlock }) {
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const canConfirm = selectedDate && selectedTime && selectedActivity;

  const handleConfirm = () => {
    setConfirmed(true);
    unlock("planned", "Actually Made Plans");
  };

  if (confirmed) {
    return (
      <div style={{
        minHeight: "100vh", background: "#fafafa",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        fontFamily: "monospace", padding: "0 28px", textAlign: "center"
      }}>
        <div style={{ maxWidth: 460 }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "#111", display: "flex",
            alignItems: "center", justifyContent: "center",
            margin: "0 auto 36px", fontSize: 26, color: "#fff"
          }}>✓</div>
          <div style={{ color: "#111", fontSize: "clamp(22px, 4vw, 32px)", marginBottom: 20, fontWeight: 400 }}>
            See you soon, Prachi.
          </div>
          <div style={{ color: "#999", fontSize: 14, lineHeight: 2.2 }}>
            <div>{selectedDate} · {selectedTime}</div>
            <div>{activities.find(a => a.id === selectedActivity)?.label}</div>
          </div>
          <div style={{ color: "#ccc", fontSize: 11, marginTop: 56, lineHeight: 1.9, letterSpacing: "0.05em" }}>
            This website has completed its mission.<br />
            It will now stand by.<br />
            Patiently.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#fafafa", fontFamily: "monospace", padding: "64px 28px" }}>
      <div style={{ maxWidth: 540, margin: "0 auto" }}>
        <div style={{ color: "#bbb", fontSize: 11, letterSpacing: "0.2em", marginBottom: 8, textTransform: "uppercase" }}>
          Date Planner
        </div>
        <div style={{ color: "#111", fontSize: "clamp(22px, 4vw, 30px)", marginBottom: 52, fontWeight: 400 }}>
          Let's sort out the details.
        </div>

        <div style={{ marginBottom: 32 }}>
          <div style={{ color: "#aaa", fontSize: 11, letterSpacing: "0.1em", marginBottom: 10, textTransform: "uppercase" }}>Date</div>
          <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
            style={{
              background: "#fff", border: "1px solid #e4e4e7",
              color: "#111", padding: "12px 16px", fontFamily: "monospace",
              fontSize: 14, borderRadius: 8, width: "100%", boxSizing: "border-box",
              outline: "none", transition: "border-color 0.2s"
            }}
            onFocus={e => e.target.style.borderColor = "#a78bfa"}
            onBlur={e => e.target.style.borderColor = "#e4e4e7"}
          />
        </div>

        <div style={{ marginBottom: 44 }}>
          <div style={{ color: "#aaa", fontSize: 11, letterSpacing: "0.1em", marginBottom: 10, textTransform: "uppercase" }}>Time</div>
          <input type="time" value={selectedTime} onChange={e => setSelectedTime(e.target.value)}
            style={{
              background: "#fff", border: "1px solid #e4e4e7",
              color: "#111", padding: "12px 16px", fontFamily: "monospace",
              fontSize: 14, borderRadius: 8, width: "100%", boxSizing: "border-box",
              outline: "none", transition: "border-color 0.2s"
            }}
            onFocus={e => e.target.style.borderColor = "#a78bfa"}
            onBlur={e => e.target.style.borderColor = "#e4e4e7"}
          />
        </div>

        <div style={{ marginBottom: 52 }}>
          <div style={{ color: "#aaa", fontSize: 11, letterSpacing: "0.1em", marginBottom: 16, textTransform: "uppercase" }}>Activity</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 12 }}>
            {activities.map(act => (
              <button key={act.id} onClick={() => setSelectedActivity(act.id)}
                style={{
                  background: selectedActivity === act.id ? "#111" : "#fff",
                  border: `1px solid ${selectedActivity === act.id ? "#111" : "#e8e8e8"}`,
                  color: selectedActivity === act.id ? "#fff" : "#555",
                  padding: "18px", fontFamily: "monospace",
                  borderRadius: 10, cursor: "pointer",
                  textAlign: "left", transition: "all 0.2s"
                }}
                onMouseEnter={e => { if (selectedActivity !== act.id) { e.currentTarget.style.borderColor = "#a78bfa"; e.currentTarget.style.color = "#a78bfa"; }}}
                onMouseLeave={e => { if (selectedActivity !== act.id) { e.currentTarget.style.borderColor = "#e8e8e8"; e.currentTarget.style.color = "#555"; }}}
              >
                <div style={{ fontSize: 15, marginBottom: 6 }}>{act.label}</div>
                <div style={{ fontSize: 11, color: selectedActivity === act.id ? "#888" : "#bbb", lineHeight: 1.5 }}>
                  {act.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        <button onClick={handleConfirm} disabled={!canConfirm} style={{
          background: canConfirm ? "#111" : "#f4f4f5",
          border: "none",
          color: canConfirm ? "#fff" : "#d4d4d8",
          padding: "17px 40px", fontFamily: "monospace",
          fontSize: 13, cursor: canConfirm ? "pointer" : "not-allowed",
          borderRadius: 8, letterSpacing: "0.1em",
          fontWeight: 700, transition: "all 0.25s", width: "100%"
        }}
          onMouseEnter={e => { if (canConfirm) e.target.style.background = "#333"; }}
          onMouseLeave={e => { if (canConfirm) e.target.style.background = "#111"; }}
        >
          {canConfirm ? "[ CONFIRM ]" : "[ select date, time & activity to continue ]"}
        </button>
      </div>
    </div>
  );
}

// ─── EASTER EGGS ──────────────────────────────────────────────────────────────

function useEasterEggs(unlock) {
  const konamiRef = useRef([]);
  const konami = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  useEffect(() => {
    const handleKey = (e) => {
      konamiRef.current = [...konamiRef.current, e.key].slice(-10);
      if (konamiRef.current.join(",") === konami.join(",")) {
        unlock("konami", "Knows The Konami Code");
      }
      if (e.key === "Escape") unlock("escape", "Tried To Escape (Nice Try)");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [unlock]);
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [phase, setPhase] = useState("intro");
  const [dateResponse, setDateResponse] = useState(null);
  const { achievements, toast, unlock } = useAchievements();

  useEasterEggs(unlock);

  const next = (p) => setPhase(p);

  return (
    <div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #080810; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #080810; }
        ::-webkit-scrollbar-thumb { background: #27272a; border-radius: 2px; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.5); cursor: pointer; }
        input[type="time"]::-webkit-calendar-picker-indicator { filter: invert(0.5); cursor: pointer; }
      `}</style>

      <AchievementToast message={toast} />

      {phase === "intro" && <IntroScreen onContinue={() => next("profile")} unlock={unlock} />}
      {phase === "profile" && <ProfilePhase onDone={() => next("apology")} unlock={unlock} />}
      {phase === "apology" && <ApologyPhase onDone={() => next("observations")} />}
      {phase === "observations" && <ObservationsPhase onDone={() => next("games")} unlock={unlock} />}
      {phase === "games" && <GamesPhase onDone={() => next("selfaware")} unlock={unlock} />}
      {phase === "selfaware" && <SelfAwarePhase onDone={() => next("glitch")} />}
      {phase === "glitch" && <GlitchTransition onDone={() => next("reveal")} />}
      {phase === "reveal" && <RevealPhase onResponse={(r) => { setDateResponse(r); next("response"); }} />}
      {phase === "response" && <ResponseScreen answer={dateResponse} onDatePlan={() => next("dateplan")} unlock={unlock} />}
      {phase === "dateplan" && <DatePlanner unlock={unlock} />}

      {achievements.length > 0 && (
        <div style={{
          position: "fixed", top: 16, left: 16,
          zIndex: 9998, fontFamily: "monospace"
        }}>
          <div style={{ color: "#27272a", fontSize: 10, letterSpacing: "0.1em", marginBottom: 6 }}>
            ACHIEVEMENTS ({achievements.length})
          </div>
          {achievements.map(a => (
            <div key={a} style={{ fontSize: 9, color: "#3f3f50", padding: "2px 0" }}>■ {a}</div>
          ))}
        </div>
      )}
    </div>
  );
}