import { useNavigate } from 'react-router-dom';
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const navigate = useNavigate();
  const mainRef = useRef(null);

  useGSAP(() => {
    document.title = 'AidFlow — AI-Powered Food & Medicine Redistribution';

    // Hero Animations
    gsap.fromTo('.hero-badge', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
    gsap.fromTo('.hero-title', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, delay: 0.2, ease: 'power3.out' });
    gsap.fromTo('.hero-subtitle', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, delay: 0.4, ease: 'power3.out' });
    gsap.fromTo('.hero-buttons', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, delay: 0.6, ease: 'power3.out' });

    // Floating emojis
    gsap.to('.float-slow', { y: -20, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.float-med', { y: -15, duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 0.5 });
    gsap.to('.float-fast', { y: -10, duration: 1.5, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1 });

    // Standard Vertical Scroll Animations
    const sections = gsap.utils.toArray('.standard-section');
    sections.forEach((sec) => {
      gsap.fromTo(
        sec.querySelectorAll('.gsap-reveal'),
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sec,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });

    // Horizontal Scroll Animation
    const horizontalSection = mainRef.current.querySelector('.horizontal-scroll-section');
    if (horizontalSection) {
      const container = horizontalSection.querySelector('.horizontal-container');
      const panels = gsap.utils.toArray(container.querySelectorAll('.panel'));
      
      gsap.to(container, {
        x: () => -(container.scrollWidth - document.documentElement.clientWidth) + "px",
        ease: 'none',
        scrollTrigger: {
          trigger: horizontalSection,
          pin: true,
          scrub: 1,
          snap: 1 / (panels.length - 1),
          end: () => "+=" + container.offsetWidth,
        }
      });
      
      // Reveal the title when reaching the section
      gsap.fromTo(horizontalSection.querySelector('.h-title'), 
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.5, scrollTrigger: { trigger: horizontalSection, start: 'top center' } }
      );
    }

    // Feature Cards Dealer Animation
    const featureSection = mainRef.current.querySelector('.features-section');
    if (featureSection) {
      const cards = gsap.utils.toArray(featureSection.querySelectorAll('.feature-card-anim'));
      gsap.fromTo(cards, 
        { 
          opacity: 0,
          scale: 0.2,
          rotation: () => Math.random() * 90 - 45,
          x: (i, el) => {
             // Use local DOM offsets (immune to scroll position and pin spacing)
             const grid = el.parentElement;
             const gridCenterX = grid.offsetWidth / 2;
             const elCenterX = el.offsetLeft + el.offsetWidth / 2;
             return gridCenterX - elCenterX;
          },
          y: (i, el) => {
             const grid = el.parentElement;
             const gridBottom = grid.offsetHeight + 200; // 200px below the grid
             const elCenterY = el.offsetTop + el.offsetHeight / 2;
             return gridBottom - elCenterY;
          }
        },
        {
          opacity: 1,
          scale: 1,
          rotation: 0,
          y: 0,
          x: 0,
          duration: 1.5,
          stagger: 0.3,
          ease: 'back.out(1.2)', 
          scrollTrigger: {
            trigger: featureSection,
            start: 'top 40%', 
          }
        }
      );
    }

    // Navbar hide/show on scroll
    ScrollTrigger.create({
      trigger: 'body',
      start: 'top -50%',
      end: 'bottom bottom',
      onEnter: () => gsap.to('.nav-glass', { yPercent: -100, duration: 0.3, ease: 'power2.out', overwrite: 'auto' }),
      onLeaveBack: () => gsap.to('.nav-glass', { yPercent: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' }),
    });

    // Counters animation
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target'));
      ScrollTrigger.create({
        trigger: counter,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            innerHTML: target,
            duration: 2,
            snap: { innerHTML: 1 },
            ease: 'power2.out',
            onUpdate: function() {
              counter.innerHTML = Math.ceil(this.targets()[0].innerHTML);
            }
          });
        }
      });
    });

  }, { scope: mainRef });

  return (
    <div ref={mainRef} className="bg-gray-50 text-gray-800 overflow-x-hidden">
      <style>{`
        * { font-family: 'Inter', sans-serif; }
        .hero-gradient {
          background: linear-gradient(135deg, #064e3b 0%, #065f46 30%, #047857 60%, #059669 100%);
          position: relative; overflow: hidden;
        }
        .hero-gradient::before {
          content: ''; position: absolute; top: -50%; right: -20%; width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%);
          border-radius: 50%;
        }
        .glass-card { background:rgba(255,255,255,0.08); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.15); }
        .feature-card { transition:all 0.3s ease; border:1px solid #e5e7eb; }
        .feature-card:hover { transform:translateY(-6px); box-shadow:0 20px 40px rgba(0,0,0,0.08); border-color:#4f46e5; }
        .pulse-glow { animation: pulseGlow 2s ease-in-out infinite; }
        @keyframes pulseGlow { 0%,100%{box-shadow:0 0 0 0 rgba(79,70,229,0.4)} 50%{box-shadow:0 0 0 12px rgba(79,70,229,0)} }
        .nav-glass { background:rgba(6,78,59,0.85); backdrop-filter:blur(16px); }
      `}</style>

      {/* Navbar */}
      <nav className="nav-glass text-white fixed w-full top-0 z-50 shadow-lg">
        <div className="container mx-auto px-6 py-5 flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <span className="text-indigo-400">💊</span> AidFlow
          </h1>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/auth')}
              className="text-white hover:text-indigo-300 font-semibold transition hidden sm:inline">
              Login
            </button>
            <button onClick={() => navigate('/auth')}
              className="bg-white text-indigo-800 px-6 py-2.5 rounded-full font-bold shadow-lg hover:bg-indigo-50 hover:shadow-xl transition hover:scale-105">
              Get Started →
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-section hero-gradient text-white pt-32 pb-24 md:pb-32 relative min-h-screen flex flex-col justify-center">
        <div className="absolute top-24 left-[10%] text-5xl float-slow opacity-20 select-none">🍎</div>
        <div className="absolute top-40 right-[15%] text-4xl float-med opacity-20 select-none">💊</div>
        <div className="absolute bottom-20 left-[20%] text-3xl float-fast opacity-15 select-none">🥗</div>
        <div className="absolute top-32 right-[35%] text-4xl float-slow opacity-15 select-none">🏥</div>
        <div className="absolute bottom-32 right-[10%] text-5xl float-med opacity-15 select-none">🤝</div>

        <div className="container mx-auto px-6 text-center relative z-10">
          <div className="hero-badge inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-sm font-semibold mb-6 border border-white/20">
            <span className="w-2 h-2 bg-indigo-400 rounded-full pulse-glow inline-block"></span>
            AI-Powered Goods Redistribution
          </div>
          <h2 className="hero-title text-4xl md:text-6xl lg:text-7xl font-black mb-6 leading-tight tracking-tight">
            Don't Waste Food or Medicine.<br />
            <span style={{ background: 'linear-gradient(to right,#818cf8,#6366f1,#4f46e5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Rescue It With AI.
            </span>
          </h2>
          <p className="hero-subtitle text-lg md:text-xl text-indigo-100/80 mb-10 max-w-2xl mx-auto leading-relaxed">
            AidFlow uses Machine Learning and LangGraph multi-agent orchestration to verify food freshness and pharmaceutical viability — connecting donors with NGOs so nothing goes to waste.
          </p>
          <div className="hero-buttons flex flex-col sm:flex-row justify-center gap-4">
            <button onClick={() => navigate('/auth')}
              className="bg-white text-indigo-800 text-lg px-8 py-4 rounded-xl font-bold shadow-xl hover:shadow-2xl hover:bg-indigo-50 transition hover:scale-105 flex items-center justify-center gap-2">
              🤲 Start Donating
            </button>
            <button onClick={() => navigate('/auth')}
              className="glass-card text-white text-lg px-8 py-4 rounded-xl font-bold hover:bg-white/15 transition flex items-center justify-center gap-2">
              🏢 I'm an NGO
            </button>
          </div>
        </div>
      </section>

      {/* The Problem / Need Section */}
      <section className="standard-section py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="w-full lg:w-1/2 gsap-reveal">
              <span className="text-sm font-bold uppercase tracking-widest text-fuchsia-600">The Global Crisis</span>
              <h3 className="text-4xl md:text-5xl font-black text-gray-900 mt-3 mb-6 leading-tight">
                Why AidFlow Exists.
              </h3>
              <p className="text-gray-600 text-lg leading-relaxed mb-6">
                Every year, billions of dollars worth of perfectly viable food and life-saving medicine are destroyed or discarded simply due to logistical friction and strict expiration tracking policies.
              </p>
              <ul className="space-y-4 text-gray-600 font-medium">
                <li className="flex items-center gap-3">
                  <span className="text-fuchsia-500 bg-fuchsia-50 p-2 rounded-lg">⚠️</span> 
                  1/3 of all food produced globally goes to waste.
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-fuchsia-500 bg-fuchsia-50 p-2 rounded-lg">⚠️</span> 
                  $10B+ of unused medicine is incinerated annually.
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-fuchsia-500 bg-fuchsia-50 p-2 rounded-lg">⚠️</span> 
                  NGOs struggle to verify safety before distributing.
                </li>
              </ul>
            </div>
            <div className="w-full lg:w-1/2 relative gsap-reveal">
              <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-500/20 to-indigo-500/20 rounded-3xl transform rotate-3 scale-105 blur-xl"></div>
              <img src="/src/assets/landing_waste_problem.png" alt="Waste Problem" className="relative rounded-3xl shadow-2xl border border-gray-100 object-cover w-full h-auto aspect-[4/3] bg-gray-100" onError={(e) => { e.target.src='https://images.unsplash.com/photo-1594708767771-a7502209ff51?q=80&w=800&auto=format&fit=crop' }} />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="standard-section py-12 bg-indigo-50 border-y border-indigo-100">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { target: 5000, suffix: '+', label: 'Medicine Records Trained', color: 'text-indigo-700' },
              { target: 99, suffix: '.4%', label: 'Viability Model Accuracy', color: 'text-indigo-700' },
              { target: 10, suffix: '+', label: 'ML Features per Domain', color: 'text-sky-700' },
              { target: 5, suffix: '', label: 'LangGraph Agent Nodes', color: 'text-fuchsia-700' },
            ].map((s, i) => (
              <div key={i} className="gsap-reveal">
                <div className={`text-3xl md:text-4xl font-black ${s.color}`}>
                  <span className="counter" data-target={s.target}>0</span>{s.suffix}
                </div>
                <p className="text-sm text-gray-600 mt-1 font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works - HORIZONTAL SCROLL */}
      <section className="horizontal-scroll-section bg-gray-900 overflow-hidden relative" style={{ height: '100vh' }}>
        <div className="absolute top-16 w-full text-center z-10 h-title">
          <span className="text-sm font-bold uppercase tracking-widest text-indigo-400">The Process</span>
          <h3 className="text-4xl md:text-5xl font-black text-white mt-3">Three Simple Steps</h3>
        </div>
        
        <div className="horizontal-container flex w-[300vw] h-full">
          {/* Panel 1 */}
          <div className="panel w-screen h-full flex items-center justify-center relative px-6">
            <div className="bg-gray-800 border border-gray-700/50 rounded-[2rem] p-8 md:p-16 max-w-5xl w-full flex flex-col md:flex-row items-center gap-12 shadow-2xl mt-10">
              <div className="w-full md:w-1/2 flex justify-center">
                <div className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-full flex items-center justify-center text-7xl text-white shadow-2xl shadow-indigo-500/40 relative">
                  📝
                  <div className="absolute inset-0 rounded-full border-4 border-white/20 border-dashed animate-[spin_10s_linear_infinite]"></div>
                </div>
              </div>
              <div className="w-full md:w-1/2 text-white">
                <div className="text-indigo-400 font-bold tracking-widest mb-2 uppercase">Step 1</div>
                <h4 className="text-4xl font-black mb-6">Donors Submit Safely</h4>
                <p className="text-gray-300 text-lg mb-6 leading-relaxed">
                  Restaurants, pharmacies, and individuals can list excess inventory directly. To remove friction, donors can simply upload an image of the medicine box.
                </p>
                <ul className="space-y-3 text-gray-400">
                  <li className="flex items-center gap-3"><span className="text-indigo-400">✓</span> Automated Tesseract OCR extraction</li>
                  <li className="flex items-center gap-3"><span className="text-indigo-400">✓</span> Instant expiration date validation</li>
                  <li className="flex items-center gap-3"><span className="text-indigo-400">✓</span> Zero manual data entry required</li>
                </ul>
              </div>
            </div>
          </div>
          
          {/* Panel 2 */}
          <div className="panel w-screen h-full flex items-center justify-center relative px-6">
            <div className="bg-gray-800 border border-gray-700/50 rounded-[2rem] p-8 md:p-16 max-w-5xl w-full flex flex-col md:flex-row items-center gap-12 shadow-2xl mt-10">
              <div className="w-full md:w-1/2 flex justify-center">
                <div className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-br from-fuchsia-500 to-fuchsia-700 rounded-3xl rotate-12 flex items-center justify-center text-7xl text-white shadow-2xl shadow-fuchsia-500/40">
                  🤖
                </div>
              </div>
              <div className="w-full md:w-1/2 text-white">
                <div className="text-fuchsia-400 font-bold tracking-widest mb-2 uppercase">Step 2</div>
                <h4 className="text-4xl font-black mb-6">AI Agent Verification</h4>
                <p className="text-gray-300 text-lg mb-6 leading-relaxed">
                  Before any item reaches an NGO, it must pass a rigorous multi-agent verification pipeline powered by LangGraph and Machine Learning.
                </p>
                <ul className="space-y-3 text-gray-400">
                  <li className="flex items-center gap-3"><span className="text-fuchsia-400">✓</span> XGBoost predicts food freshness %</li>
                  <li className="flex items-center gap-3"><span className="text-fuchsia-400">✓</span> Deterministic flags catch controlled substances</li>
                  <li className="flex items-center gap-3"><span className="text-fuchsia-400">✓</span> Qdrant vector-matches to relevant NGOs</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Panel 3 */}
          <div className="panel w-screen h-full flex items-center justify-center relative px-6">
            <div className="bg-gray-800 border border-gray-700/50 rounded-[2rem] p-8 md:p-16 max-w-5xl w-full flex flex-col md:flex-row items-center gap-12 shadow-2xl mt-10">
              <div className="w-full md:w-1/2 flex justify-center">
                <div className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center text-7xl text-white shadow-2xl shadow-amber-500/40 relative">
                  🚚
                  <div className="absolute -inset-4 rounded-full border-2 border-amber-500/30 animate-ping"></div>
                </div>
              </div>
              <div className="w-full md:w-1/2 text-white">
                <div className="text-amber-500 font-bold tracking-widest mb-2 uppercase">Step 3</div>
                <h4 className="text-4xl font-black mb-6">NGOs Claim & Rescue</h4>
                <p className="text-gray-300 text-lg mb-6 leading-relaxed">
                  Certified NGOs are instantly notified of safe, relevant donations nearby via their live interactive maps, ready for immediate claim and dispatch.
                </p>
                <ul className="space-y-3 text-gray-400">
                  <li className="flex items-center gap-3"><span className="text-amber-500">✓</span> Real-time geolocation routing</li>
                  <li className="flex items-center gap-3"><span className="text-amber-500">✓</span> One-click immediate claiming system</li>
                  <li className="flex items-center gap-3"><span className="text-amber-500">✓</span> Dedicated dashboards for full audit history</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Solution / AI Mapping Section */}
      <section className="standard-section py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col-reverse lg:flex-row items-center gap-16">
            <div className="w-full lg:w-1/2 relative gsap-reveal">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-sky-500/20 rounded-3xl transform -rotate-3 scale-105 blur-xl"></div>
              <img src="/src/assets/landing_ai_solution.png" alt="AI Solution" className="relative rounded-3xl shadow-2xl border border-gray-100 object-cover w-full h-auto aspect-[4/3] bg-gray-100" onError={(e) => { e.target.src='https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop' }} />
            </div>
            <div className="w-full lg:w-1/2 gsap-reveal">
              <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">The Solution</span>
              <h3 className="text-4xl md:text-5xl font-black text-gray-900 mt-3 mb-6 leading-tight">
                AI-Driven Logistics.
              </h3>
              <p className="text-gray-600 text-lg leading-relaxed mb-6">
                AidFlow replaces manual guesswork with precision AI. Our platform dynamically maps verified, safe donations directly to certified NGOs within the critical delivery window.
              </p>
              <ul className="space-y-4 text-gray-600 font-medium">
                <li className="flex items-center gap-3">
                  <span className="text-indigo-600 bg-indigo-50 p-2 rounded-lg">✓</span> 
                  Real-time Qdrant vector matching
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-indigo-600 bg-indigo-50 p-2 rounded-lg">✓</span> 
                  SHAP-explainable ML predictions
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-indigo-600 bg-indigo-50 p-2 rounded-lg">✓</span> 
                  LangGraph agentic compliance verification
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section standard-section py-24 bg-gray-50 border-t border-gray-100">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16 gsap-reveal">
            <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">Enterprise Features</span>
            <h3 className="text-3xl md:text-5xl font-black text-gray-900 mt-3">Why AidFlow?</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto relative">
            {[
              { icon: '🧠', bg: 'bg-blue-50', color: 'text-blue-700', label: 'Dual ML Models', desc: 'XGBoost freshness prediction for food + pharmaceutical viability modeling for medicine — both with SHAP explainability.' },
              { icon: '🔬', bg: 'bg-fuchsia-50', color: 'text-fuchsia-700', label: 'Medicine Agent', desc: 'Hybrid rules + LLM: known controlled substances caught deterministically, ambiguous drug names escalated to LLM with fail-safe behavior.' },
              { icon: '🗺️', bg: 'bg-indigo-50', color: 'text-indigo-700', label: 'Live Geo-Location', desc: 'Real-time map shows available donations. NGOs navigate directly to pickup points with distance-weighted matching.' },
              { icon: '🛡️', bg: 'bg-amber-50', color: 'text-amber-700', label: 'Safety First', desc: 'Only food above the safe freshness threshold is listed. Expired or unsafe medicine is rejected with CPCB disposal instructions.' },
              { icon: '📊', bg: 'bg-sky-50', color: 'text-sky-700', label: 'Agent Dashboard', desc: 'Real-time pipeline status, step-by-step decision trails, controlled substance flags, and escalation tracking per donation.' },
              { icon: '👥', bg: 'bg-cyan-50', color: 'text-cyan-700', label: 'Multi-Role System', desc: 'Separate dashboards for Donors (food + medicine) and NGOs — each showing role-appropriate information and actions.' },
            ].map((f, i) => (
              <div key={i} className="feature-card-anim feature-card p-8 bg-white rounded-2xl text-center shadow-sm">
                <div className={`w-16 h-16 ${f.bg} rounded-2xl flex items-center justify-center mx-auto mb-6 text-3xl`}>{f.icon}</div>
                <h4 className="text-xl font-bold mb-3 text-gray-900">{f.label}</h4>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="standard-section py-24 hero-gradient text-white relative overflow-hidden">
        <div className="container mx-auto px-6 text-center relative z-10 gsap-reveal">
          <h3 className="text-4xl md:text-5xl font-black mb-6">Ready to Make an Impact?</h3>
          <p className="text-xl text-indigo-100/90 mb-10 max-w-xl mx-auto font-medium">
            Join AidFlow today and be part of the AI-driven solution to food and medicine waste.
          </p>
          <button onClick={() => navigate('/auth')}
            className="inline-flex items-center gap-2 bg-white text-indigo-800 text-lg px-10 py-4 rounded-xl font-bold shadow-xl hover:shadow-2xl hover:bg-indigo-50 transition hover:scale-105">
            Create Free Account →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-indigo-500 text-2xl">💊</span>
            <span className="text-white font-bold text-xl">AidFlow</span>
          </div>
          <div className="flex gap-8 text-sm font-medium">
            <button onClick={() => navigate('/landing')} className="hover:text-indigo-400 transition">Home</button>
            <button onClick={() => navigate('/auth')} className="hover:text-indigo-400 transition">Login</button>
            <button onClick={() => navigate('/auth')} className="hover:text-indigo-400 transition">Sign Up</button>
          </div>
          <p className="text-sm text-gray-500">© 2026 AidFlow. Final Year Project.</p>
        </div>
      </footer>
    </div>
  );
}
