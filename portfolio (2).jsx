import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence, useMotionValue, useAnimationFrame } from "framer-motion";

// ─── Utility: Clamp ──────────────────────────────────────────────────────────
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

// ─── Custom Cursor ────────────────────────────────────────────────────────────
function CustomCursor() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const trailX = useSpring(cursorX, { stiffness: 60, damping: 18 });
  const trailY = useSpring(cursorY, { stiffness: 60, damping: 18 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const move = (e) => { cursorX.set(e.clientX); cursorY.set(e.clientY); };
    const over = (e) => { if (e.target.closest("a,button,[data-hover]")) setHovered(true); };
    const out = () => setHovered(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    window.addEventListener("mouseout", out);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseover", over); window.removeEventListener("mouseout", out); };
  }, []);

  return (
    <>
      <motion.div style={{ left: cursorX, top: cursorY }} className="fixed z-[9999] pointer-events-none w-3 h-3 rounded-full bg-violet-400 -translate-x-1/2 -translate-y-1/2 mix-blend-screen" animate={{ scale: hovered ? 0 : 1 }} />
      <motion.div style={{ left: trailX, top: trailY }} className="fixed z-[9998] pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/60 mix-blend-screen" animate={{ width: hovered ? 56 : 36, height: hovered ? 56 : 36, opacity: hovered ? 1 : 0.5 }} transition={{ duration: 0.2 }} />
    </>
  );
}

// ─── Floating Particles ───────────────────────────────────────────────────────
function Particles({ count = 60 }) {
  const particles = useRef(Array.from({ length: count }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: Math.random() * 2 + 0.5, speed: Math.random() * 0.02 + 0.005,
    opacity: Math.random() * 0.4 + 0.1, drift: Math.random() * 0.01 - 0.005,
  }))).current;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map(p => (
        <motion.div key={p.id} className="absolute rounded-full bg-violet-300"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size, opacity: p.opacity }}
          animate={{ y: [0, -30, 0], x: [0, p.drift * 500, 0], opacity: [p.opacity, p.opacity * 1.5, p.opacity] }}
          transition={{ duration: 8 + Math.random() * 8, repeat: Infinity, ease: "easeInOut", delay: Math.random() * 6 }} />
      ))}
    </div>
  );
}

// ─── Scroll Progress Bar ──────────────────────────────────────────────────────
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return <motion.div className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-blue-400 to-violet-500 z-[100] origin-left" style={{ scaleX }} />;
}

// ─── Chapter Side Indicator ───────────────────────────────────────────────────
function ChapterIndicator({ chapters, activeChapter }) {
  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3 hidden md:flex">
      {chapters.map((ch, i) => (
        <motion.a key={i} href={`#${ch.id}`} data-hover className="group flex items-center gap-2 justify-end"
          animate={{ opacity: activeChapter === i ? 1 : 0.35 }} transition={{ duration: 0.3 }}>
          <span className="text-[10px] text-violet-300 font-mono uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">{ch.label}</span>
          <motion.div className="rounded-full bg-violet-400" animate={{ width: activeChapter === i ? 20 : 6, height: activeChapter === i ? 6 : 6 }} transition={{ duration: 0.3 }} />
        </motion.a>
      ))}
    </div>
  );
}

// ─── Word-by-word animated text ───────────────────────────────────────────────
function AnimatedWords({ text, className = "", delay = 0, once = true }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once, margin: "-10% 0px -10% 0px" });
  const words = text.split(" ");
  return (
    <span ref={ref} className={className}>
      {words.map((word, i) => (
        <motion.span key={i} className="inline-block mr-[0.25em]"
          initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
          animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 0.5, delay: delay + i * 0.06, ease: [0.25, 0.1, 0.25, 1] }}>
          {word}
        </motion.span>
      ))}
    </span>
  );
}

// ─── Glowing Section Divider ──────────────────────────────────────────────────
function Divider() {
  return (
    <div className="flex items-center justify-center gap-4 py-4">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-violet-500/40" />
      <div className="w-2 h-2 rounded-full bg-violet-500 shadow-[0_0_12px_3px_rgba(139,92,246,0.6)]" />
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-violet-500/40" />
    </div>
  );
}

// ─── Project Card ─────────────────────────────────────────────────────────────
function ProjectCard({ project, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px -15% 0px" });
  const isEven = index % 2 === 0;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glowing, setGlowing] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / rect.width - 0.5;
    const cy = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: cy * 12, y: cx * 12 });
  };

  return (
    <motion.div ref={ref} className="w-full"
      initial={{ opacity: 0, x: isEven ? -80 : 80 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}>
      <motion.div className="relative rounded-2xl p-px overflow-hidden cursor-pointer"
        style={{ rotateX: tilt.x, rotateY: tilt.y, transformStyle: "preserve-3d", perspective: 1000 }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setGlowing(true)}
        onMouseLeave={() => { setTilt({ x: 0, y: 0 }); setGlowing(false); }}
        whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}
        data-hover>
        {/* Glow border */}
        <motion.div className="absolute inset-0 rounded-2xl"
          animate={{ opacity: glowing ? 1 : 0 }}
          style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.6), rgba(59,130,246,0.4), rgba(139,92,246,0.6))" }} />
        {/* Card body */}
        <div className="relative rounded-2xl bg-[#0d0d1f]/90 backdrop-blur-xl border border-white/5 p-7 overflow-hidden">
          {/* Background glow pulse */}
          <motion.div className="absolute -inset-10 rounded-full blur-3xl"
            animate={{ opacity: glowing ? 0.12 : 0, scale: glowing ? 1.1 : 0.8 }}
            style={{ background: "radial-gradient(circle, rgba(139,92,246,1) 0%, transparent 70%)" }} />
          <div className="relative z-10">
            <div className="flex items-start justify-between mb-4">
              <div>
                <motion.div className="text-xs font-mono text-violet-400/70 mb-1 tracking-widest uppercase">Project {String(index + 1).padStart(2, "0")}</motion.div>
                <h3 className="text-xl font-bold text-white leading-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{project.title}</h3>
              </div>
              <motion.div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)" }}
                animate={{ rotate: glowing ? 15 : 0 }}>
                {project.icon}
              </motion.div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-5">{project.description}</p>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((tag, ti) => (
                <motion.span key={ti} className="px-3 py-1 rounded-full text-xs font-mono"
                  style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.25)", color: "#c4b5fd" }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={inView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ delay: 0.3 + ti * 0.07 }}
                  whileHover={{ scale: 1.1, background: "rgba(139,92,246,0.25)" }}>
                  {tag}
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Skill Orb ────────────────────────────────────────────────────────────────
function SkillOrb({ skill, delay, x, y }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div ref={ref} className="absolute"
      style={{ left: `${x}%`, top: `${y}%` }}
      initial={{ opacity: 0, scale: 0, x: (Math.random() - 0.5) * 200, y: (Math.random() - 0.5) * 200 }}
      animate={inView ? { opacity: 1, scale: 1, x: 0, y: 0 } : {}}
      transition={{ duration: 0.9, delay, ease: [0.34, 1.56, 0.64, 1] }}>
      <motion.div className="relative px-3 py-2 rounded-xl text-xs font-mono text-violet-200 cursor-default"
        style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.3)", backdropFilter: "blur(8px)", whiteSpace: "nowrap" }}
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, ease: "easeInOut", delay: Math.random() * 3 }}
        whileHover={{ scale: 1.15, background: "rgba(139,92,246,0.2)", boxShadow: "0 0 20px rgba(139,92,246,0.4)" }}
        data-hover>
        {skill}
      </motion.div>
    </motion.div>
  );
}

// ─── Certification Card ───────────────────────────────────────────────────────
function CertCard({ cert, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div ref={ref} className="flex-shrink-0 w-72"
      initial={{ opacity: 0, y: 60, scale: 0.9 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.7, delay: index * 0.15, ease: [0.25, 0.1, 0.25, 1] }}>
      <div className="h-full rounded-2xl p-px" style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.4), rgba(59,130,246,0.2))" }}>
        <div className="h-full rounded-2xl p-6" style={{ background: "rgba(10,10,26,0.95)", backdropFilter: "blur(16px)" }}>
          <div className="text-2xl mb-3">{cert.icon}</div>
          <div className="text-xs font-mono text-violet-400/70 mb-2 tracking-widest uppercase">{cert.year}</div>
          <h4 className="text-white font-semibold text-sm leading-tight mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{cert.title}</h4>
          <p className="text-gray-500 text-xs">{cert.org}</p>
        </div>
      </div>
    </motion.div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function Portfolio() {
  const [activeChapter, setActiveChapter] = useState(0);
  const containerRef = useRef(null);
  const { scrollY } = useScroll();

  const chapters = [
    { id: "hero", label: "Intro" },
    { id: "chapter1", label: "Origin" },
    { id: "chapter2", label: "Projects" },
    { id: "chapter3", label: "Skills" },
    { id: "chapter4", label: "Certifications" },
    { id: "chapter5", label: "Vision" },
    { id: "contact", label: "Contact" },
  ];

  // Track active chapter
  useEffect(() => {
    const handleScroll = () => {
      chapters.forEach((ch, i) => {
        const el = document.getElementById(ch.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.3) {
          setActiveChapter(i);
        }
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const projects = [
    {
      icon: "🤖",
      title: "College Admission AI Agent",
      description: "Engineered an end-to-end conversational AI agent that guides prospective students through the entire college admission pipeline — from eligibility assessment to document parsing — reducing manual advisor workload by ~70% and improving student engagement significantly.",
      tech: ["Python", "LangChain", "OpenAI", "FastAPI", "React", "PostgreSQL"],
    },
    {
      icon: "💬",
      title: "AI-Based Student Chatbot",
      description: "Designed and deployed a domain-specific NLP chatbot for academic Q&A, leveraging retrieval-augmented generation (RAG) to surface precise answers from institutional knowledge bases, achieving 89% response accuracy across 2,000+ student queries.",
      tech: ["Python", "Transformers", "FAISS", "Flask", "React", "MongoDB"],
    },
    {
      icon: "📊",
      title: "NIMS – NGO Information Management System",
      description: "Architected a full-stack KPI dashboard for a national NGO, enabling real-time tracking of 50+ operational metrics across 12 district offices — transforming raw operational data into strategic intelligence for governance decision-making.",
      tech: ["React", "Node.js", "MySQL", "Chart.js", "Express", "JWT Auth"],
    },
  ];

  const certifications = [
    { icon: "☁️", title: "Oracle Cloud Infrastructure 2025 AI Foundations Associate", org: "Oracle", year: "2025" },
    { icon: "🛡️", title: "Cisco Cyber Security Internship", org: "Cisco Networking Academy", year: "Jul–Aug 2025" },
    { icon: "🏅", title: "NASSCOM Future Skills Certification", org: "NASSCOM", year: "2024" },
    { icon: "📘", title: "NPTEL – Data Structures & Algorithms", org: "IIT via NPTEL", year: "2024" },
    { icon: "📗", title: "NPTEL – Database Management Systems", org: "IIT via NPTEL", year: "2023" },
  ];

  const skillsLayout = [
    { skill: "Python", x: 8, y: 12, delay: 0.1 },
    { skill: "Java", x: 20, y: 40, delay: 0.2 },
    { skill: "C", x: 5, y: 68, delay: 0.15 },
    { skill: "NumPy", x: 30, y: 18, delay: 0.3 },
    { skill: "MySQL", x: 48, y: 55, delay: 0.25 },
    { skill: "LangChain", x: 62, y: 20, delay: 0.35 },
    { skill: "FastAPI", x: 75, y: 45, delay: 0.2 },
    { skill: "React", x: 85, y: 15, delay: 0.4 },
    { skill: "Node.js", x: 55, y: 78, delay: 0.3 },
    { skill: "FAISS", x: 82, y: 72, delay: 0.35 },
    { skill: "Git", x: 38, y: 82, delay: 0.25 },
    { skill: "OpenAI API", x: 18, y: 85, delay: 0.45 },
    { skill: "Transformers", x: 68, y: 60, delay: 0.4 },
    { skill: "MongoDB", x: 42, y: 35, delay: 0.2 },
  ];

  const heroY = useTransform(scrollY, [0, 600], [0, -120]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [formSent, setFormSent] = useState(false);

  const handleForm = () => {
    if (!formData.name || !formData.email || !formData.message) return;
    setFormSent(true);
    setTimeout(() => setFormSent(false), 3000);
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <div ref={containerRef} className="relative bg-[#070714] min-h-screen text-white overflow-x-hidden" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@300;400;500&display=swap');
        html { scroll-behavior: smooth; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #070714; }
        ::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.4); border-radius: 2px; }
        * { cursor: none !important; }
        @media (max-width: 768px) { * { cursor: auto !important; } }
        .grid-bg {
          background-image: linear-gradient(rgba(139,92,246,0.04) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(139,92,246,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
        }
      `}</style>

      <CustomCursor />
      <ScrollProgress />
      <ChapterIndicator chapters={chapters} activeChapter={activeChapter} />
      <Particles count={50} />

      {/* Grid overlay */}
      <div className="fixed inset-0 grid-bg opacity-40 pointer-events-none z-0" />
      {/* Radial glow center */}
      <div className="fixed inset-0 pointer-events-none z-0" style={{ background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(139,92,246,0.15) 0%, transparent 60%)" }} />

      {/* ──── HERO ──── */}
      <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        <motion.div className="relative z-10 text-center px-6 max-w-5xl mx-auto" style={{ y: heroY, opacity: heroOpacity }}>
          {/* Eyebrow */}
          <motion.div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full text-xs font-mono tracking-widest uppercase text-violet-300"
            style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.3)" }}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}>
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            AI & Software Engineer
          </motion.div>

          {/* Main title */}
          <motion.h1 className="text-6xl md:text-8xl lg:text-9xl font-black leading-[0.9] mb-6"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.5 }}>
            {["Hi,", "I'm", "Anjum", "Shaik."].map((word, i) => (
              <motion.span key={i} className="inline-block mr-[0.2em]"
                initial={{ opacity: 0, y: 60, rotateX: 30 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.8, delay: 0.6 + i * 0.12, ease: [0.25, 0.1, 0.25, 1] }}
                style={{ background: i >= 2 ? "linear-gradient(135deg, #c4b5fd, #818cf8, #60a5fa)" : "white", WebkitBackgroundClip: i >= 2 ? "text" : undefined, WebkitTextFillColor: i >= 2 ? "transparent" : undefined }}>
                {word}
              </motion.span>
            ))}
          </motion.h1>

          {/* Subtitle */}
          <motion.p className="text-lg md:text-2xl text-gray-400 max-w-3xl mx-auto leading-relaxed mb-12 font-light"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.2 }}>
            Building <span className="text-violet-300">Intelligent Systems.</span> Designing with <span className="text-blue-300">Logic.</span> Engineering the <span className="text-violet-200">Future.</span>
          </motion.p>

          {/* CTA */}
          <motion.div className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.5 }}>
            <motion.a href="#chapter2" data-hover
              className="px-8 py-4 rounded-full font-semibold text-sm tracking-wide text-white relative overflow-hidden group"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
              <span className="relative z-10">View My Work</span>
              <motion.div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: "linear-gradient(135deg, #8b5cf6, #6366f1)" }} />
            </motion.a>
            <motion.a href="#contact" data-hover
              className="px-8 py-4 rounded-full font-semibold text-sm tracking-wide text-violet-300"
              style={{ border: "1px solid rgba(139,92,246,0.4)" }}
              whileHover={{ scale: 1.05, borderColor: "rgba(139,92,246,0.8)" }} whileTap={{ scale: 0.97 }}>
              Let's Connect
            </motion.a>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
          <span className="text-[10px] font-mono text-gray-500 tracking-widest uppercase">Scroll to explore</span>
          <motion.div className="w-px h-12 bg-gradient-to-b from-violet-500/60 to-transparent" animate={{ scaleY: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />
        </motion.div>

        {/* Large bg text */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
          <motion.div className="text-[30vw] font-black text-white/[0.015] leading-none"
            style={{ fontFamily: "'Playfair Display', serif" }}
            animate={{ scale: [1, 1.02, 1] }} transition={{ duration: 12, repeat: Infinity }}>
            AS
          </motion.div>
        </div>
      </section>

      {/* ──── CHAPTER 1: ORIGIN ──── */}
      <section id="chapter1" className="relative min-h-screen flex items-center py-32 overflow-hidden">
        <motion.div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 70% at 80% 50%, rgba(59,130,246,0.06) 0%, transparent 70%)" }} />
        <div className="relative z-10 max-w-5xl mx-auto px-6 w-full">
          <motion.div className="font-mono text-xs text-violet-400/60 tracking-widest uppercase mb-4"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>Chapter 01</motion.div>
          <h2 className="text-5xl md:text-7xl font-black mb-16 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            <AnimatedWords text="The Beginning." className="block" />
          </h2>
          <Divider />
          <div className="mt-16 grid md:grid-cols-2 gap-16 items-center">
            <div>
              <motion.p className="text-2xl md:text-3xl font-light text-gray-300 leading-relaxed mb-8"
                initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
                style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic" }}>
                "Every system tells a story. Mine begins with{" "}
                <span style={{ background: "linear-gradient(90deg, #c4b5fd, #60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>curiosity.</span>"
              </motion.p>
              <motion.p className="text-gray-500 leading-relaxed"
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }}>
                From the first line of code to architecting AI-powered systems, every challenge has been a stepping stone. Curiosity isn't just a trait — it's the engine behind every solution I've built.
              </motion.p>
            </div>
            <motion.div initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 }}>
              <div className="rounded-2xl p-px" style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.5), rgba(59,130,246,0.3))" }}>
                <div className="rounded-2xl p-8" style={{ background: "rgba(10,10,26,0.95)" }}>
                  <div className="text-xs font-mono text-violet-400/60 tracking-widest uppercase mb-4">Education</div>
                  <h3 className="text-xl font-bold text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>B.E. Computer Science</h3>
                  <p className="text-violet-300 text-sm mb-2">Madanapalle Institute of Technology & Science</p>
                  <p className="text-gray-500 text-xs mb-6 font-mono">2023 – 2027</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                      <motion.div className="h-full rounded-full" style={{ background: "linear-gradient(90deg, #7c3aed, #3b82f6)" }}
                        initial={{ width: 0 }} whileInView={{ width: "87.3%" }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 0.5, ease: [0.25, 0.1, 0.25, 1] }} />
                    </div>
                    <span className="text-white font-bold text-sm font-mono">8.73</span>
                    <span className="text-gray-500 text-xs">CGPA</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ──── CHAPTER 2: PROJECTS ──── */}
      <section id="chapter2" className="relative min-h-screen py-32 overflow-hidden">
        <motion.div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 60% at 20% 50%, rgba(139,92,246,0.05) 0%, transparent 70%)" }} />
        <div className="relative z-10 max-w-5xl mx-auto px-6">
          <motion.div className="font-mono text-xs text-violet-400/60 tracking-widest uppercase mb-4"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>Chapter 02</motion.div>
          <h2 className="text-5xl md:text-7xl font-black mb-4 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            <AnimatedWords text="The Builder." />
          </h2>
          <motion.p className="text-gray-500 max-w-xl mb-16 text-lg"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
            Ideas that turned into production-grade systems.
          </motion.p>
          <Divider />
          <div className="mt-16 flex flex-col gap-10">
            {projects.map((project, i) => (
              <ProjectCard key={i} project={project} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ──── CHAPTER 3: SKILLS ──── */}
      <section id="chapter3" className="relative min-h-screen py-32 overflow-hidden">
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <motion.div className="font-mono text-xs text-violet-400/60 tracking-widest uppercase mb-4"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>Chapter 03</motion.div>
          <h2 className="text-5xl md:text-7xl font-black mb-4 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            <AnimatedWords text="The Arsenal." />
          </h2>
          <motion.p className="text-gray-500 max-w-xl mb-16 text-lg"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
            Skills assembled in motion — not as static bars.
          </motion.p>
          <Divider />
          <div className="relative mt-16 h-[420px] md:h-[500px] w-full">
            {skillsLayout.map((s, i) => (
              <SkillOrb key={i} {...s} />
            ))}
            {/* Center glow */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 rounded-full" style={{ background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)", border: "1px solid rgba(139,92,246,0.1)" }} />
            </div>
          </div>
          {/* Category legend */}
          <div className="mt-8 flex flex-wrap gap-6 justify-center">
            {[
              { label: "Languages", items: "C · Python · Java" },
              { label: "Database", items: "MySQL · MongoDB" },
              { label: "Libraries", items: "NumPy · Transformers · LangChain" },
              { label: "Frameworks", items: "React · FastAPI · Flask" },
            ].map((cat, i) => (
              <motion.div key={i} className="text-center"
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <div className="text-[10px] font-mono text-violet-400/60 tracking-widest uppercase mb-1">{cat.label}</div>
                <div className="text-xs text-gray-400">{cat.items}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ──── CHAPTER 4: CERTIFICATIONS ──── */}
      <section id="chapter4" className="relative py-32 overflow-hidden">
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <motion.div className="font-mono text-xs text-violet-400/60 tracking-widest uppercase mb-4"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>Chapter 04</motion.div>
          <h2 className="text-5xl md:text-7xl font-black mb-4 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            <AnimatedWords text="Credentials." />
          </h2>
          <motion.p className="text-gray-500 max-w-xl mb-16 text-lg"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
            Verified expertise across AI, cloud, and security domains.
          </motion.p>
          <Divider />
          <div className="mt-16 overflow-x-auto pb-6" style={{ scrollbarWidth: "none" }}>
            <div className="flex gap-5" style={{ minWidth: "max-content" }}>
              {certifications.map((cert, i) => (
                <CertCard key={i} cert={cert} index={i} />
              ))}
            </div>
          </div>
          {/* Timeline line */}
          <div className="mt-8 relative">
            <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.4), transparent)" }} />
            <div className="flex justify-between mt-2">
              {certifications.map((cert, i) => (
                <motion.div key={i} className="w-2 h-2 rounded-full bg-violet-500 -mt-5"
                  initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                  style={{ boxShadow: "0 0 10px rgba(139,92,246,0.6)" }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ──── CHAPTER 5: VISION ──── */}
      <section id="chapter5" className="relative min-h-screen flex items-center justify-center py-32 overflow-hidden">
        <motion.div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, rgba(139,92,246,0.08) 0%, transparent 60%)" }} />
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.div className="font-mono text-xs text-violet-400/60 tracking-widest uppercase mb-12"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>Final Chapter</motion.div>
          <motion.div className="relative"
            initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}>
            <div className="absolute -inset-4 rounded-3xl blur-2xl" style={{ background: "radial-gradient(ellipse, rgba(139,92,246,0.1) 0%, transparent 70%)" }} />
            <h2 className="relative text-4xl md:text-6xl lg:text-7xl font-black leading-tight mb-8" style={{ fontFamily: "'Playfair Display', serif" }}>
              <AnimatedWords text="I don't just write code." className="block text-white mb-2" delay={0.1} />
              <AnimatedWords text="I build intelligent ecosystems." className="block" delay={0.5} />
            </h2>
            <motion.div className="h-1 w-32 mx-auto rounded-full mb-12"
              style={{ background: "linear-gradient(90deg, #7c3aed, #3b82f6)" }}
              initial={{ width: 0 }} whileInView={{ width: 128 }} viewport={{ once: true }} transition={{ duration: 1, delay: 1 }} />
            <motion.p className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.8 }}>
              Seeking internship opportunities where technology meets impact — AI/ML, full-stack engineering, and systems design roles where ambitious ideas become scalable reality.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ──── CONTACT ──── */}
      <section id="contact" className="relative py-32 overflow-hidden">
        <motion.div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 80% at 50% 100%, rgba(139,92,246,0.08) 0%, transparent 70%)" }} />
        <div className="relative z-10 max-w-4xl mx-auto px-6">
          <motion.div className="font-mono text-xs text-violet-400/60 tracking-widest uppercase mb-4"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>Let's Talk</motion.div>
          <h2 className="text-5xl md:text-7xl font-black mb-4 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            <AnimatedWords text="Get in Touch." />
          </h2>
          <motion.p className="text-gray-500 max-w-xl mb-16 text-lg"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
            Open to internships, collaborations, and conversations about building the future.
          </motion.p>
          <Divider />

          <div className="mt-16 grid md:grid-cols-2 gap-12">
            {/* Contact info */}
            <motion.div className="flex flex-col gap-6"
              initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
              {[
                { label: "Email", value: "anjumshaik741@gmail.com", href: "mailto:anjumshaik741@gmail.com", icon: "✉️" },
                { label: "Phone", value: "+91-7793997268", href: "tel:+917793997268", icon: "📞" },
              ].map((item, i) => (
                <motion.a key={i} href={item.href} data-hover className="flex items-center gap-4 group" whileHover={{ x: 6 }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                    style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.3)" }}>
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-[10px] font-mono text-violet-400/60 tracking-widest uppercase">{item.label}</div>
                    <div className="text-white text-sm group-hover:text-violet-300 transition-colors duration-200">{item.value}</div>
                  </div>
                </motion.a>
              ))}
              <motion.a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" data-hover
                className="inline-flex items-center gap-3 px-6 py-3 rounded-full text-sm font-semibold text-white mt-2 w-fit"
                style={{ background: "linear-gradient(135deg, rgba(10,102,194,0.3), rgba(10,102,194,0.1))", border: "1px solid rgba(10,102,194,0.4)" }}
                whileHover={{ scale: 1.05, borderColor: "rgba(10,102,194,0.8)" }}>
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                Connect on LinkedIn
              </motion.a>
            </motion.div>

            {/* Contact form */}
            <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.2 }}>
              <div className="rounded-2xl p-px" style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(59,130,246,0.2))" }}>
                <div className="rounded-2xl p-8" style={{ background: "rgba(10,10,26,0.95)" }}>
                  <AnimatePresence mode="wait">
                    {formSent ? (
                      <motion.div key="sent" className="text-center py-8" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                        <div className="text-4xl mb-4">✨</div>
                        <div className="text-white font-semibold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Message sent!</div>
                        <div className="text-gray-500 text-sm">I'll get back to you soon.</div>
                      </motion.div>
                    ) : (
                      <motion.div key="form" className="flex flex-col gap-4" initial={{ opacity: 1 }}>
                        {[
                          { key: "name", placeholder: "Your name", type: "text" },
                          { key: "email", placeholder: "your@email.com", type: "email" },
                        ].map((field) => (
                          <input key={field.key} type={field.type} placeholder={field.placeholder} value={formData[field.key]}
                            onChange={(e) => setFormData(d => ({ ...d, [field.key]: e.target.value }))}
                            className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-all duration-200"
                            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(139,92,246,0.2)", cursor: "text" }}
                            onFocus={e => e.target.style.borderColor = "rgba(139,92,246,0.6)"}
                            onBlur={e => e.target.style.borderColor = "rgba(139,92,246,0.2)"} />
                        ))}
                        <textarea placeholder="Tell me about your project..." value={formData.message} rows={4}
                          onChange={(e) => setFormData(d => ({ ...d, message: e.target.value }))}
                          className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none resize-none transition-all duration-200"
                          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(139,92,246,0.2)", cursor: "text" }}
                          onFocus={e => e.target.style.borderColor = "rgba(139,92,246,0.6)"}
                          onBlur={e => e.target.style.borderColor = "rgba(139,92,246,0.2)"} />
                        <motion.button onClick={handleForm} data-hover
                          className="w-full py-4 rounded-xl font-semibold text-sm text-white tracking-wide"
                          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
                          whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(124,58,237,0.4)" }}
                          whileTap={{ scale: 0.98 }}>
                          Send Message →
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <motion.div className="mt-32 text-center text-gray-600 text-xs font-mono"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <div className="h-px w-24 mx-auto mb-6" style={{ background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.3), transparent)" }} />
          Designed & Engineered by Anjum Shaik · 2025
        </motion.div>
      </section>
    </div>
  );
}
