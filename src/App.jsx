import { useState, useEffect, useRef } from "react";

const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap');

*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
:root{
  --bg:#050A14;--bg2:#080E1C;--bg3:#0D1526;
  --cyan:#00D4FF;--purple:#7C3AED;--violet:#A78BFA;
  --orange:#F97316;--green:#10B981;
  --text:#E8EDF5;--muted:#4A5568;--subtle:#6B7280;
  --glass:rgba(255,255,255,0.03);--gb:rgba(255,255,255,0.06);
  --font-display:'Bebas Neue',sans-serif;
  --font-title:'Syne',sans-serif;
  --font-body:'DM Sans',sans-serif;
  --font-mono:'JetBrains Mono',monospace;
}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--text);font-family:var(--font-body);overflow-x:hidden;-webkit-font-smoothing:antialiased}
::-webkit-scrollbar{width:3px}
::-webkit-scrollbar-track{background:var(--bg)}
::-webkit-scrollbar-thumb{background:linear-gradient(var(--cyan),var(--purple));border-radius:2px}
canvas{display:block}

.pf-cursor{position:fixed;width:500px;height:500px;border-radius:50%;pointer-events:none;z-index:0;
  background:radial-gradient(circle,rgba(0,212,255,0.035) 0%,rgba(124,58,237,0.02) 40%,transparent 70%);
  transition:left .15s ease,top .15s ease;margin-left:-250px;margin-top:-250px}

.pf-scanlines{position:fixed;inset:0;z-index:9999;pointer-events:none;
  background:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,0.012) 3px,rgba(0,0,0,0.012) 4px)}

@keyframes float{0%,100%{transform:translateY(0px)}50%{transform:translateY(-18px)}}
@keyframes rot{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes rot-rev{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}
@keyframes pulse-dot{0%,100%{opacity:.6;transform:scale(1)}50%{opacity:1;transform:scale(1.4)}}
@keyframes scan{0%{transform:translateY(-100%)}100%{transform:translateY(100vh)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
@keyframes fade-up{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:translateY(0)}}
@keyframes fade-in{from{opacity:0}to{opacity:1}}
@keyframes gradient-shift{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@keyframes grid-appear{from{opacity:0}to{opacity:1}}

.reveal{opacity:0;transform:translateY(24px);transition:opacity .8s cubic-bezier(.16,1,.3,1),transform .8s cubic-bezier(.16,1,.3,1)}
.reveal.vis{opacity:1;transform:translateY(0)}
.reveal-delay-1{transition-delay:.1s}
.reveal-delay-2{transition-delay:.2s}
.reveal-delay-3{transition-delay:.3s}
.reveal-delay-4{transition-delay:.4s}

.pf-nav{position:fixed;top:0;left:0;right:0;z-index:100;padding:1.25rem 4rem;display:flex;align-items:center;justify-content:space-between;transition:all .5s ease}
.pf-nav.scrolled{background:rgba(5,10,20,.9);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border-bottom:1px solid var(--gb)}
.pf-logo{font-family:var(--font-display);font-size:1.4rem;color:var(--cyan);letter-spacing:.18em;cursor:pointer;transition:filter .3s}
.pf-logo:hover{filter:drop-shadow(0 0 12px rgba(0,212,255,.5))}
.pf-nav-links{display:flex;gap:2.5rem;list-style:none}
.pf-nav-link{font-family:var(--font-mono);font-size:.68rem;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);cursor:pointer;transition:color .3s;position:relative;background:none;border:none}
.pf-nav-link::after{content:'';position:absolute;bottom:-3px;left:0;width:0;height:1px;background:var(--cyan);transition:width .3s}
.pf-nav-link:hover{color:var(--text)}
.pf-nav-link:hover::after{width:100%}
.pf-nav-cta{font-family:var(--font-mono);font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;padding:.6rem 1.4rem;border:1px solid rgba(0,212,255,.3);color:var(--cyan);cursor:pointer;background:transparent;transition:all .3s}
.pf-nav-cta:hover{background:rgba(0,212,255,.08);border-color:var(--cyan);box-shadow:0 0 20px rgba(0,212,255,.12)}
.pf-hamburger{display:none;flex-direction:column;gap:5px;cursor:pointer;background:none;border:none;padding:4px}
.pf-hamburger span{display:block;width:22px;height:1px;background:var(--text);transition:all .3s}
.pf-mobile-menu{display:none;position:fixed;inset:0;z-index:200;background:rgba(5,10,20,.98);backdrop-filter:blur(30px);flex-direction:column;align-items:center;justify-content:center;gap:2.5rem}
.pf-mobile-menu.open{display:flex}
.pf-mobile-link{font-family:var(--font-display);font-size:3rem;letter-spacing:.1em;color:var(--muted);cursor:pointer;transition:color .3s}
.pf-mobile-link:hover{color:var(--cyan)}
.pf-mobile-close{position:absolute;top:2rem;right:2rem;font-size:1.5rem;color:var(--muted);cursor:pointer;background:none;border:none}

.pf-hero{min-height:100vh;display:flex;align-items:center;position:relative;overflow:hidden;padding:0 4rem}
.pf-hero-canvas{position:absolute;inset:0;z-index:0}
.pf-hero-grid{position:absolute;inset:0;z-index:1;
  background-image:linear-gradient(rgba(0,212,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,.025) 1px,transparent 1px);
  background-size:70px 70px;animation:grid-appear 3s ease forwards}
.pf-hero-radials{position:absolute;inset:0;z-index:1;
  background:radial-gradient(ellipse at 15% 50%,rgba(0,212,255,.07) 0%,transparent 45%),
              radial-gradient(ellipse at 85% 25%,rgba(124,58,237,.07) 0%,transparent 45%),
              radial-gradient(ellipse at 50% 90%,rgba(249,115,22,.04) 0%,transparent 40%)}
.pf-hero-scanline{position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,rgba(0,212,255,.15),transparent);z-index:1;animation:scan 8s linear infinite}
.pf-hero-content{position:relative;z-index:2;max-width:820px}
.pf-hero-eyebrow{display:inline-flex;align-items:center;gap:.75rem;font-family:var(--font-mono);font-size:.68rem;color:var(--cyan);letter-spacing:.25em;text-transform:uppercase;margin-bottom:2.5rem;animation:fade-up .8s .3s both}
.pf-hero-dot{width:6px;height:6px;border-radius:50%;background:var(--cyan);animation:pulse-dot 2s ease-in-out infinite}
.pf-hero-name{font-family:var(--font-display);font-size:clamp(4.5rem,11vw,10rem);line-height:.88;letter-spacing:.025em;margin-bottom:1rem;animation:fade-up .9s .5s both;
  background:linear-gradient(150deg,#fff 0%,rgba(255,255,255,.8) 60%,rgba(255,255,255,.4) 100%);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.pf-hero-accent{background:linear-gradient(135deg,var(--cyan),var(--violet));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.pf-hero-title{font-family:var(--font-title);font-size:clamp(1rem,2.2vw,1.4rem);font-weight:500;color:var(--subtle);letter-spacing:.06em;margin-bottom:2rem;animation:fade-up .9s .65s both;text-transform:uppercase}
.pf-hero-sub{font-size:clamp(.95rem,1.6vw,1.1rem);color:var(--muted);font-weight:300;line-height:1.85;max-width:520px;margin-bottom:3rem;animation:fade-up .9s .75s both}
.pf-hero-sub em{color:var(--text);font-style:normal}
.pf-hero-actions{display:flex;gap:1.25rem;flex-wrap:wrap;margin-bottom:4rem;animation:fade-up .9s .85s both}
.pf-btn-primary{padding:.9rem 2.5rem;background:linear-gradient(135deg,var(--cyan),var(--purple));color:#fff;font-family:var(--font-mono);font-weight:500;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;border:none;position:relative;overflow:hidden;transition:all .4s}
.pf-btn-primary::after{content:'';position:absolute;inset:0;background:linear-gradient(135deg,var(--purple),var(--cyan));opacity:0;transition:opacity .4s}
.pf-btn-primary:hover::after{opacity:1}
.pf-btn-primary:hover{transform:translateY(-2px);box-shadow:0 16px 40px rgba(0,212,255,.2)}
.pf-btn-primary-label{position:relative;z-index:1}
.pf-btn-ghost{padding:.9rem 2.5rem;border:1px solid var(--gb);color:var(--text);font-family:var(--font-mono);font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;background:var(--glass);backdrop-filter:blur(8px);transition:all .3s}
.pf-btn-ghost:hover{border-color:rgba(0,212,255,.4);color:var(--cyan);background:rgba(0,212,255,.04)}
.pf-hero-socials{display:flex;align-items:center;gap:2rem;animation:fade-up .9s .95s both}
.pf-social-line{width:48px;height:1px;background:var(--gb)}
.pf-social-link{font-family:var(--font-mono);font-size:.65rem;letter-spacing:.18em;color:var(--muted);text-transform:uppercase;cursor:pointer;transition:color .3s;text-decoration:none}
.pf-social-link:hover{color:var(--cyan)}

.pf-hero-orb-wrap{position:absolute;right:5vw;top:50%;transform:translateY(-50%);width:360px;height:360px;z-index:2;animation:fade-in 1.5s .8s both}
.pf-ring{position:absolute;border-radius:50%;border:1px solid}
.pf-ring-1{inset:0;border-color:rgba(0,212,255,.18);animation:rot 22s linear infinite}
.pf-ring-2{inset:36px;border-color:rgba(124,58,237,.14);animation:rot-rev 16s linear infinite}
.pf-ring-3{inset:72px;border-color:rgba(0,212,255,.09);animation:rot 30s linear infinite}
.pf-ring-dot{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--cyan);top:-4px;left:50%;transform:translateX(-50%);box-shadow:0 0 12px var(--cyan)}
.pf-ring-dot-2{width:6px;height:6px;background:var(--violet);box-shadow:0 0 10px var(--violet);top:auto;bottom:-3px}
.pf-orb{position:absolute;inset:90px;border-radius:50%;
  background:radial-gradient(ellipse at 40% 40%,rgba(0,212,255,.15),rgba(124,58,237,.08),transparent);
  animation:float 7s ease-in-out infinite}
.pf-orb-inner{position:absolute;inset:30px;border-radius:50%;
  background:radial-gradient(ellipse,rgba(0,212,255,.08),transparent);
  border:1px solid rgba(0,212,255,.1)}
.pf-orb-node{position:absolute;width:4px;height:4px;border-radius:50%;background:var(--cyan);box-shadow:0 0 8px var(--cyan)}

.pf-section{padding:8rem 4rem;max-width:1280px;margin:0 auto}
.pf-section-label{font-family:var(--font-mono);font-size:.65rem;letter-spacing:.3em;text-transform:uppercase;color:var(--cyan);margin-bottom:1.25rem;display:flex;align-items:center;gap:1rem}
.pf-section-label::before{content:'';width:36px;height:1px;background:var(--cyan)}
.pf-section-title{font-family:var(--font-display);font-size:clamp(2.5rem,5vw,4.5rem);letter-spacing:.03em;line-height:.95;margin-bottom:1rem}
.pf-section-title-alt{font-family:var(--font-title);font-size:clamp(2rem,4vw,3.5rem);font-weight:800;letter-spacing:-.01em;line-height:1.05;margin-bottom:1rem}
.pf-divider{height:1px;background:linear-gradient(90deg,transparent,var(--gb),transparent);margin:0 4rem}

.pf-about-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:6rem;align-items:center;margin-top:5rem}
.pf-about-text p{font-size:1.05rem;color:var(--muted);line-height:1.9;margin-bottom:1.5rem}
.pf-about-text p em{color:var(--text);font-style:normal;font-weight:500}
.pf-about-text p strong{color:var(--cyan);font-weight:500}
.pf-about-quote{margin:2rem 0;padding:1.75rem;border-left:2px solid var(--cyan);background:var(--glass)}
.pf-about-quote p{font-family:var(--font-title);font-size:1.1rem;font-weight:600;color:var(--text);line-height:1.5;font-style:normal;margin:0}
.pf-about-traits{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:2.5rem}
.pf-trait{font-family:var(--font-mono);font-size:.62rem;padding:.45rem .9rem;border:1px solid var(--gb);color:var(--muted);letter-spacing:.1em;text-transform:uppercase;transition:all .3s;cursor:default}
.pf-trait:hover{border-color:rgba(124,58,237,.4);color:var(--violet)}
.pf-about-stats{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem}
.pf-stat{padding:2rem;border-left:2px solid var(--cyan);background:var(--glass);border-top:1px solid var(--gb);border-right:1px solid var(--gb);border-bottom:1px solid var(--gb);transition:all .3s}
.pf-stat:hover{background:rgba(0,212,255,.04)}
.pf-stat-num{font-family:var(--font-display);font-size:3.5rem;color:var(--cyan);line-height:1;margin-bottom:.4rem;background:linear-gradient(135deg,var(--cyan),var(--violet));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.pf-stat-label{font-family:var(--font-mono);font-size:.65rem;color:var(--muted);letter-spacing:.12em;text-transform:uppercase;line-height:1.5}
.pf-about-tech{margin-top:2rem}
.pf-about-tech-label{font-family:var(--font-mono);font-size:.62rem;color:var(--muted);letter-spacing:.2em;text-transform:uppercase;margin-bottom:1rem}
.pf-tech-stack{display:flex;flex-wrap:wrap;gap:.5rem}
.pf-tech-pill{font-family:var(--font-mono);font-size:.62rem;padding:.35rem .8rem;background:rgba(0,212,255,.05);color:var(--cyan);letter-spacing:.06em;border:1px solid rgba(0,212,255,.12);transition:all .3s}
.pf-tech-pill:hover{background:rgba(0,212,255,.1)}

.pf-skills-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:1.25rem;margin-top:4rem}
.pf-skill-card{padding:2rem;background:var(--glass);border:1px solid var(--gb);position:relative;overflow:hidden;cursor:default;transition:all .4s}
.pf-skill-card::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(0,212,255,.04),rgba(124,58,237,.02));opacity:0;transition:opacity .4s}
.pf-skill-card::after{content:'';position:absolute;bottom:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--cyan),var(--purple));transform:scaleX(0);transform-origin:left;transition:transform .4s}
.pf-skill-card:hover{transform:translateY(-6px);border-color:rgba(0,212,255,.25)}
.pf-skill-card:hover::before{opacity:1}
.pf-skill-card:hover::after{transform:scaleX(1)}
.pf-skill-icon{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1rem;margin-bottom:1.25rem;border:1px solid var(--gb);background:var(--glass)}
.pf-skill-title{font-family:var(--font-title);font-size:.9rem;font-weight:700;letter-spacing:.05em;color:var(--text);margin-bottom:1rem;text-transform:uppercase}
.pf-skill-tags{display:flex;flex-wrap:wrap;gap:.4rem}
.pf-skill-tag{font-family:var(--font-mono);font-size:.6rem;padding:.28rem .6rem;background:rgba(0,212,255,.04);color:var(--subtle);letter-spacing:.04em;border:1px solid var(--gb)}

.pf-projects-list{margin-top:4rem;display:flex;flex-direction:column;gap:1.5rem}
.pf-project{padding:2.5rem;background:var(--glass);border:1px solid var(--gb);display:grid;grid-template-columns:auto 1fr auto;gap:2rem;align-items:start;position:relative;overflow:hidden;cursor:pointer;transition:all .4s}
.pf-project::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,var(--cyan),var(--purple));transform:scaleY(0);transform-origin:top;transition:transform .5s cubic-bezier(.16,1,.3,1)}
.pf-project:hover::before{transform:scaleY(1)}
.pf-project:hover{transform:translateX(8px);border-color:rgba(0,212,255,.2);background:rgba(0,212,255,.02)}
.pf-project-num{font-family:var(--font-display);font-size:4rem;color:rgba(0,212,255,.08);line-height:1;min-width:80px;text-align:right;transition:color .4s}
.pf-project:hover .pf-project-num{color:rgba(0,212,255,.18)}
.pf-project-body{}
.pf-project-meta{display:flex;align-items:center;gap:1rem;margin-bottom:.75rem}
.pf-project-category{font-family:var(--font-mono);font-size:.6rem;color:var(--cyan);letter-spacing:.18em;text-transform:uppercase}
.pf-project-title{font-family:var(--font-display);font-size:2rem;letter-spacing:.04em;color:var(--text);margin-bottom:.75rem;transition:color .4s;line-height:1}
.pf-project:hover .pf-project-title{color:var(--cyan)}
.pf-project-desc{font-size:.9rem;color:var(--muted);line-height:1.75;margin-bottom:1.5rem;max-width:580px}
.pf-project-tags{display:flex;gap:.6rem;flex-wrap:wrap}
.pf-project-tag{font-family:var(--font-mono);font-size:.6rem;padding:.3rem .7rem;border:1px solid var(--gb);color:var(--subtle);letter-spacing:.06em;text-transform:uppercase;transition:all .3s}
.pf-project:hover .pf-project-tag{border-color:rgba(0,212,255,.2);color:var(--subtle)}
.pf-project-metrics{display:flex;flex-direction:column;gap:1.25rem;align-items:flex-end;min-width:130px}
.pf-metric-val{font-family:var(--font-display);font-size:2.2rem;line-height:1;background:linear-gradient(135deg,var(--cyan),var(--violet));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.pf-metric-lbl{font-family:var(--font-mono);font-size:.6rem;color:var(--muted);letter-spacing:.1em;text-transform:uppercase;text-align:right}
.pf-project-arrow{font-size:1.25rem;color:var(--muted);transition:all .3s;margin-left:.5rem;align-self:flex-start;margin-top:.25rem}
.pf-project:hover .pf-project-arrow{color:var(--cyan);transform:translate(4px,-2px)}

.pf-timeline{margin-top:4rem;position:relative;padding-left:2.5rem}
.pf-timeline::before{content:'';position:absolute;left:0;top:8px;bottom:0;width:1px;background:linear-gradient(180deg,var(--cyan),var(--purple),rgba(124,58,237,.1))}
.pf-tl-item{padding-bottom:3.5rem;position:relative}
.pf-tl-dot{position:absolute;left:-2.5rem;top:4px;width:11px;height:11px;border-radius:50%;border:1.5px solid var(--cyan);background:var(--bg);margin-left:-5px;transition:all .4s}
.pf-tl-item:hover .pf-tl-dot{background:var(--cyan);box-shadow:0 0 18px rgba(0,212,255,.5)}
.pf-tl-period{font-family:var(--font-mono);font-size:.65rem;color:var(--cyan);letter-spacing:.18em;margin-bottom:.75rem}
.pf-tl-role{font-family:var(--font-display);font-size:1.6rem;letter-spacing:.04em;color:var(--text);margin-bottom:.3rem}
.pf-tl-company{font-family:var(--font-title);font-size:.9rem;font-weight:600;color:var(--violet);margin-bottom:1rem}
.pf-tl-desc{font-size:.9rem;color:var(--muted);line-height:1.8;max-width:600px;margin-bottom:1rem}
.pf-tl-skills{display:flex;flex-wrap:wrap;gap:.4rem}
.pf-tl-skill{font-family:var(--font-mono);font-size:.58rem;padding:.25rem .55rem;border:1px solid var(--gb);color:var(--muted);letter-spacing:.06em}

.pf-blog-grid{display:grid;grid-template-columns:1.5fr 1fr;gap:1.25rem;margin-top:4rem}
.pf-blog-featured{padding:2.5rem;background:var(--glass);border:1px solid var(--gb);position:relative;overflow:hidden;cursor:pointer;transition:all .4s}
.pf-blog-featured::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--cyan),var(--purple))}
.pf-blog-featured:hover{transform:translateY(-4px);border-color:rgba(0,212,255,.2)}
.pf-blog-f-label{font-family:var(--font-mono);font-size:.62rem;color:var(--cyan);letter-spacing:.2em;text-transform:uppercase;margin-bottom:1.5rem;display:flex;align-items:center;gap:.75rem}
.pf-blog-f-label::before{content:'★';font-size:.5rem}
.pf-blog-f-title{font-family:var(--font-display);font-size:2.2rem;letter-spacing:.03em;color:var(--text);line-height:1.05;margin-bottom:1rem;transition:color .4s}
.pf-blog-featured:hover .pf-blog-f-title{color:var(--cyan)}
.pf-blog-f-excerpt{font-size:.9rem;color:var(--muted);line-height:1.75;margin-bottom:2rem}
.pf-blog-meta{display:flex;gap:1.5rem;align-items:center}
.pf-blog-date,.pf-blog-time{font-family:var(--font-mono);font-size:.62rem;color:var(--muted);letter-spacing:.08em}
.pf-blog-list{display:flex;flex-direction:column;gap:1rem}
.pf-blog-card{padding:1.5rem;background:var(--glass);border:1px solid var(--gb);cursor:pointer;transition:all .3s;position:relative;overflow:hidden}
.pf-blog-card::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,var(--purple),transparent);transform:scaleX(0);transform-origin:left;transition:transform .4s}
.pf-blog-card:hover{border-color:rgba(124,58,237,.3);transform:translateX(4px)}
.pf-blog-card:hover::after{transform:scaleX(1)}
.pf-blog-c-label{font-family:var(--font-mono);font-size:.58rem;color:var(--violet);letter-spacing:.18em;text-transform:uppercase;margin-bottom:.5rem}
.pf-blog-c-title{font-family:var(--font-title);font-size:.95rem;font-weight:600;color:var(--text);margin-bottom:.75rem;line-height:1.4;transition:color .3s}
.pf-blog-card:hover .pf-blog-c-title{color:var(--violet)}
.pf-blog-c-meta{font-family:var(--font-mono);font-size:.58rem;color:var(--muted)}

.pf-contact{padding:10rem 4rem;text-align:center;position:relative;overflow:hidden}
.pf-contact::before{content:'';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:700px;height:700px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,212,255,.05),rgba(124,58,237,.03),transparent 70%);pointer-events:none}
.pf-contact-label{font-family:var(--font-mono);font-size:.68rem;color:var(--cyan);letter-spacing:.3em;text-transform:uppercase;margin-bottom:1.5rem;display:flex;align-items:center;justify-content:center;gap:1rem}
.pf-contact-label::before,.pf-contact-label::after{content:'';flex:0 0 36px;height:1px;background:var(--cyan)}
.pf-contact-title{font-family:var(--font-display);font-size:clamp(3rem,7vw,6.5rem);letter-spacing:.04em;margin-bottom:1rem;line-height:.95}
.pf-contact-title span{background:linear-gradient(135deg,var(--cyan),var(--violet));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.pf-contact-sub{font-size:1rem;color:var(--muted);max-width:440px;margin:0 auto 3rem;line-height:1.8}
.pf-contact-email{font-family:var(--font-display);font-size:clamp(1.5rem,4vw,3.5rem);letter-spacing:.06em;background:linear-gradient(135deg,var(--cyan),var(--violet));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;cursor:pointer;transition:filter .3s;display:block;margin:0 auto 3rem}
.pf-contact-email:hover{filter:brightness(1.25)}
.pf-contact-links{display:flex;justify-content:center;gap:2.5rem}
.pf-contact-link{font-family:var(--font-mono);font-size:.7rem;letter-spacing:.18em;color:var(--muted);text-transform:uppercase;cursor:pointer;transition:color .3s;text-decoration:none;display:flex;align-items:center;gap:.6rem}
.pf-contact-link::before{content:'↗';font-size:.7rem;transition:transform .3s}
.pf-contact-link:hover{color:var(--cyan)}
.pf-contact-link:hover::before{transform:translate(2px,-2px)}

.pf-footer{padding:2rem 4rem;border-top:1px solid var(--gb);display:flex;justify-content:space-between;align-items:center}
.pf-footer-text{font-family:var(--font-mono);font-size:.6rem;color:var(--muted);letter-spacing:.1em}
.pf-footer-links{display:flex;gap:2rem}
.pf-footer-link{font-family:var(--font-mono);font-size:.6rem;color:var(--muted);cursor:pointer;letter-spacing:.12em;text-transform:uppercase;transition:color .3s;text-decoration:none;background:none;border:none}
.pf-footer-link:hover{color:var(--cyan)}

@media(max-width:900px){
  .pf-nav{padding:1rem 1.5rem}
  .pf-nav-links{display:none}
  .pf-hamburger{display:flex}
  .pf-hero{padding:0 1.5rem;padding-top:5rem;min-height:100svh}
  .pf-hero-orb-wrap{display:none}
  .pf-section{padding:5rem 1.5rem}
  .pf-about-grid{grid-template-columns:1fr;gap:3rem}
  .pf-project{grid-template-columns:1fr;padding:2rem}
  .pf-project-num{font-size:2.5rem;text-align:left;min-width:auto}
  .pf-project-metrics{align-items:flex-start;flex-direction:row;flex-wrap:wrap;gap:1.5rem}
  .pf-blog-grid{grid-template-columns:1fr}
  .pf-contact{padding:6rem 1.5rem}
  .pf-footer{flex-direction:column;gap:1.25rem;text-align:center;padding:2rem 1.5rem}
  .pf-divider{margin:0 1.5rem}
  .pf-about-stats{grid-template-columns:1fr 1fr}
}
`;

const SKILLS = [
  { icon: "◈", title: "Product Strategy", tags: ["Roadmapping", "OKRs", "PRD Writing", "Vision Setting", "Prioritization"] },
  { icon: "⬡", title: "AI & Automation", tags: ["LLM Integration", "Prompt Engineering", "RAG", "SHAP/LIME", "AI Workflows"] },
  { icon: "◉", title: "UX Thinking", tags: ["User Research", "Journey Mapping", "Wireframing", "Info Architecture", "Jobs-to-be-Done"] },
  { icon: "⬢", title: "Systems Design", tags: ["Apache Kafka", "Microservices", "API Design", "Data Pipelines", "Event-driven"] },
  { icon: "◎", title: "Technical Fluency", tags: ["Python", "SQL", "PySpark", "Flask", "AWS"] },
  { icon: "◫", title: "Data & Analytics", tags: ["A/B Testing", "Funnel Analysis", "Dashboarding", "Cohort Analysis", "KPIs"] },
  { icon: "◬", title: "Growth & Experimentation", tags: ["Hypothesis Testing", "Feature Flags", "GTM Strategy", "Metrics Definition"] },
  { icon: "◭", title: "Leadership", tags: ["Cross-functional Teams", "Agile/Scrum", "Stakeholder Comms", "Sprint Planning"] },
];

const PROJECTS = [
  {
    num: "01",
  category: "Enterprise AI",
  title: "Kadal CMS AI Enhancement",
  desc: "Worked on improving the in-house CMS platform by identifying low adoption of AI features across internal teams. Proposed UX and workflow improvements that streamlined content operations and increased visibility of AI-assisted functionality.",
  tags: ["CMS", "AI", "EdTech", "Product Strategy", "UX"],
  metrics: [
    { val: "30%", lbl: "Workflow Improvement" },
    { val: "AI", lbl: "Feature Revamp" }
  ],
  },
  {
    num: "02", category: "AI Product Concept",
    title: "Decision Radar — Slack Intelligence",
    desc: "Designed an AI-native Slack feature that surfaces critical decisions, blockers, and action items from organizational conversations in real time. Reduces cognitive load for async teams and eliminates the 'meeting to discuss the meeting' cycle.",
    tags: ["AI Product", "Slack Platform", "LLM", "Knowledge Work", "UX"],
    metrics: [{ val: "40%", lbl: "Meeting Reduction" }, { val: "9.2", lbl: "Projected NPS" }],
    link: "/projects/slack.pdf"
  },
  {
    num: "03", category: "Growth Strategy",
    title: "Uber Healthcare Logistics",
    desc: "Architected a comprehensive GTM strategy for Uber's entry into non-emergency medical transport (NEMT). Identified a $10B+ underserved market and designed a B2B2C model targeting hospital networks and insurance providers.",
    tags: ["Strategy", "Healthcare", "Marketplace", "NEMT", "Growth"],
    metrics: [{ val: "$10B+", lbl: "Market Opportunity" }, { val: "3", lbl: "Revenue Streams" }],
    link: "/projects/uber.pdf"
  },
  {
    num: "04", category: "Research × Data Science",
    title: "Explainable AI for F1 Strategy",
    desc: "MSc thesis applying SHAP and LIME interpretability to ML models predicting optimal pit stop windows in Formula One. Achieved 87% accuracy while preserving full model transparency — bridging the gap between AI power and human trust.",
    tags: ["XAI", "SHAP", "LIME", "Python", "Sports Analytics", "ML"],
    metrics: [{ val: "87%", lbl: "Model Accuracy" }, { val: "MSc", lbl: "Distinction" }],
  },
];

const EXPERIENCES = [
  {
    period: "Dec 2025 — Present",
    role: "Associate Product Manager",
    company: "GEP Worldwide · Mumbai",
    desc: "Driving AI feature development on an enterprise procurement SaaS platform. Embedded LLM capabilities, led production incident analysis for Fortune 500 clients, and built structured PM rituals — OKRs, PRDs, sprint reviews — across engineering, design, and data science teams.",
    skills: ["AI/LLM", "Enterprise SaaS", "Agile", "Stakeholder Mgmt", "SQL", "Product Ops"],
  },
  {
    period: "Apr 2024 — Nov 2025",
    role: "Associate Business Analyst - Product",
    company: "LearningMate · Mumbai",
    desc: "Integrated large language model features into a CMS for enterprise learning platforms. Designed AI-assisted content authoring flows, collaborated with ML engineers, and shipped features used by curriculum designers across global EdTech clients.",
    skills: ["LLM Integration", "EdTech", "CMS", "Python", "API Design", "Feature Scoping"],
  },
  {
    period: "Oct 2021 — July 2022",
    role: "Software Development Engineer",
    company: "Novolytics Technologies",
    desc: "Designed and developed 4 core product modules, improving platform scalability by 20% and reducing page load times by 35% through architecture optimization. Collaborated with 5+ enterprise clients to refine requirements and prototype 10+ design iterations, reducing requirement-to-delivery cycle time by 25%. Created onboarding documentation and training guides that improved user adoption by 30% within the first month. Led Agile process improvements across a 10-member team by introducing sprint retrospectives and backlog grooming, increasing sprint predictability from 60% to 85%.",
    skills: ["Product Management", "Agile Methodologies", "Stakeholder Management", "Requirement Gathering", "Prototyping", "Performance Optimization", "Cross-functional Collaboration"],
  },
  {
    period: "2020 — 2021",
    role: "MSc Data Science · Distinction",
    company: "Liverpool John Moores University · UK",
    desc: "Thesis: Explainable AI for Formula One Race Strategy Optimization — applied SHAP and LIME to interpret ML models for pit-stop prediction. Developed deep technical fluency in ML pipelines, statistical modeling, and XAI frameworks.",
    skills: ["Machine Learning", "XAI", "Python", "Research", "Statistics", "Scikit-learn"],
  },
];

const BLOGS = [
  {
    featured: true, category: "AI × Product",
    title: "The PM Who Doesn't Code Is Already Obsolete",
    excerpt: "Why the next era of product management demands AI fluency at execution level — not just strategy decks. A framework for PMs who want to stay in the conversation.",
    date: "May 2026", time: "5 min read",
    link: "https://medium.com/@nandasid10/the-pm-who-doesnt-code-is-already-obsolete-8f0ff7d366c9",
  },
  { category: "Systems", title: "Building Products Like You Build Software", date: "2024", time: "6 min" },
  { category: "Career", title: "3 Years, 3 Industries: What Actually Transferred", date: "2026", time: "7 min" },
];

function ParticleCanvas({ canvasRef }) {
  return <canvas ref={canvasRef} className="pf-hero-canvas" style={{ position: "absolute", inset: 0, zIndex: 0 }} />;
}

export default function Portfolio() {
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const canvasRef = useRef(null);
  const cursorRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + "px";
        cursorRef.current.style.top = e.clientY + "px";
      }
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const particles = Array.from({ length: 90 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.2 + 0.3, a: Math.random() * 0.5 + 0.1,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x = (p.x + p.vx + canvas.width) % canvas.width;
        p.y = (p.y + p.vy + canvas.height) % canvas.height;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,212,255,${p.a})`; ctx.fill();
      });
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const d = Math.hypot(dx, dy);
          if (d < 110) {
            ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0,212,255,${0.06 * (1 - d / 110)})`; ctx.lineWidth = 0.5; ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("vis"); });
    }, { threshold: 0.1 });
    document.querySelectorAll(".reveal").forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  const NAV = ["About", "Skills", "Projects", "Experience", "Blog", "Contact"];

  return (
    <div style={{ background: "var(--bg)", color: "var(--text)", fontFamily: "var(--font-body)", minHeight: "100vh" }}>
      <style>{GLOBAL_CSS}</style>
      <div ref={cursorRef} className="pf-cursor" />
      <div className="pf-scanlines" />

      {/* Mobile Menu */}
      <div className={`pf-mobile-menu ${mobileOpen ? "open" : ""}`}>
        <button className="pf-mobile-close" onClick={() => setMobileOpen(false)}>✕</button>
        {NAV.map(n => (
          <div key={n} className="pf-mobile-link" onClick={() => scrollTo(n.toLowerCase())}>
            {n}
          </div>
        ))}
      </div>

      {/* Nav */}
      <nav className={`pf-nav ${navScrolled ? "scrolled" : ""}`}>
        <div className="pf-logo" onClick={() => scrollTo("home")}>SM.</div>
        <ul className="pf-nav-links">
          {NAV.map(n => (
            <li key={n}>
              <button className="pf-nav-link" onClick={() => scrollTo(n.toLowerCase())}>{n}</button>
            </li>
          ))}
        </ul>
        <button className="pf-nav-cta" onClick={() => scrollTo("contact")}>Let's Talk</button>
        <button className="pf-hamburger" onClick={() => setMobileOpen(true)} aria-label="Open menu">
          <span /><span /><span />
        </button>
      </nav>

      {/* ── HERO ── */}
      <section id="home" className="pf-hero">
        <ParticleCanvas canvasRef={canvasRef} />
        <div className="pf-hero-grid" />
        <div className="pf-hero-radials" />
        <div className="pf-hero-scanline" />

        <div className="pf-hero-content">
          <div className="pf-hero-eyebrow">
            <span className="pf-hero-dot" />
            <span>Product Technologist · Mumbai → World</span>
          </div>

          <h1 className="pf-hero-name">
            Siddharth<br />
            <span className="pf-hero-accent">Menon</span>
          </h1>

          <p className="pf-hero-title">
            Building systems, products & ideas for the next era
          </p>

          <p className="pf-hero-sub">
            APM at GEP Worldwide. <em>AI-native operator.</em> Data scientist turned product
            strategist. I build at the intersection of <em>LLMs, enterprise software,</em> and
            systems thinking — shipping things that actually matter.
          </p>

          <div className="pf-hero-actions">
            <button className="pf-btn-primary" onClick={() => scrollTo("projects")}>
              <span className="pf-btn-primary-label">View Work ↓</span>
            </button>
            <button className="pf-btn-ghost" onClick={() => scrollTo("contact")}>
              Get in Touch
            </button>
          </div>

          <div className="pf-hero-socials">
            <div className="pf-social-line" />
            <a href="https://linkedin.com/in/siddharth-menon99/" className="pf-social-link">LinkedIn</a>
            <a href="https://github.com/slendermenon" className="pf-social-link">GitHub</a>
            <a href="whydontyoutryreachingoutonlinkedin@notarealemail.com" className="pf-social-link">Email</a>
          </div>
        </div>

        {/* Orb / Visual */}
        <div className="pf-hero-orb-wrap">
          <div className="pf-ring pf-ring-1">
            <div className="pf-ring-dot" />
          </div>
          <div className="pf-ring pf-ring-2">
            <div className="pf-ring-dot pf-ring-dot-2" />
          </div>
          <div className="pf-ring pf-ring-3" />
          <div className="pf-orb">
            <div className="pf-orb-inner" />
            {[{t:18,l:55},{t:45,l:12},{t:70,l:62},{t:30,l:80}].map((pos,i) => (
              <div key={i} className="pf-orb-node" style={{
                top:`${pos.t}%`,left:`${pos.l}%`,
                animation:`float ${5+i}s ease-in-out ${i*.7}s infinite`,
                opacity:.6+i*.1
              }} />
            ))}
          </div>
        </div>
      </section>

      <div className="pf-divider" />

      {/* ── ABOUT ── */}
      <section id="about">
        <div className="pf-section">
          <div className="reveal">
            <div className="pf-section-label">About</div>
            <h2 className="pf-section-title-alt" style={{ color: "var(--text)" }}>
              Not just a PM.<br />
              <span style={{ color: "var(--subtle)" }}>A systems thinker who ships.</span>
            </h2>
          </div>

          <div className="pf-about-grid">
            <div className="reveal reveal-delay-1">
              <div className="pf-about-text">
                <p>
                  I came into product management through <em>data science and engineering</em> — which means
                  I don't treat technical decisions as someone else's problem. I've written the pipelines,
                  run the models, debugged the incidents. That makes me a different kind of PM.
                </p>
                <p>
                  My thesis was on <strong>Explainable AI</strong> applied to Formula One strategy.
                  That project taught me something I carry into every product I build: the best systems
                  are not just powerful — they're <em>interpretable</em>. People need to trust what they can't
                  fully see.
                </p>
                <div className="pf-about-quote">
                  <p>"I build products like I build arguments — from first principles, with evidence, toward a clear outcome."</p>
                </div>
                <p>
                  Today I work at the frontier of <em>enterprise AI</em> — embedding LLMs into procurement
                  workflows, rethinking how organizations make decisions at scale. I'm also actively
                  designing my next chapter: High-growth <strong>AI</strong> companies,
                  products that touch millions.
                </p>
              </div>
              <div className="pf-about-traits">
                {["AI-Native", "Systems Thinker", "Builder", "XAI Researcher", "F1 Strategy Nerd",
                  "Multilingual", "Data-Driven", "Startup-Minded", "Cross-domain"].map(t => (
                  <div key={t} className="pf-trait">{t}</div>
                ))}
              </div>
            </div>

            <div className="reveal reveal-delay-2">
              <div className="pf-about-stats">
                {[
                  { num: "3+", lbl: "Years building\nAI products" },
                  { num: "3", lbl: "Industries\ncrossed" },
                  { num: "87%", lbl: "Model accuracy\non F1 XAI thesis" },
                ].map(s => (
                  <div key={s.num} className="pf-stat">
                    <div className="pf-stat-num">{s.num}</div>
                    <div className="pf-stat-label" style={{ whiteSpace: "pre-line" }}>{s.lbl}</div>
                  </div>
                ))}
              </div>
              <div className="pf-about-tech">
                <div className="pf-about-tech-label">Technical Stack</div>
                <div className="pf-tech-stack">
                  {["Python", "SQL", "PySpark", "AWS", "SHAP", "LIME", "REST APIs"].map(t => (
                    <div key={t} className="pf-tech-pill">{t}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="pf-divider" />

      {/* ── SKILLS ── */}
      <section id="skills">
        <div className="pf-section">
          <div className="reveal">
            <div className="pf-section-label">Capabilities</div>
            <h2 className="pf-section-title" style={{ color: "var(--text)" }}>
              What I bring<br />
              <span style={{ color: "var(--subtle)" }}>to the table.</span>
            </h2>
          </div>

          <div className="pf-skills-grid">
            {SKILLS.map((s, i) => (
              <div key={s.title} className={`pf-skill-card reveal reveal-delay-${(i % 4) + 1}`}>
                <div className="pf-skill-icon">{s.icon}</div>
                <div className="pf-skill-title">{s.title}</div>
                <div className="pf-skill-tags">
                  {s.tags.map(t => <span key={t} className="pf-skill-tag">{t}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="pf-divider" />

      {/* ── PROJECTS ── */}
      <section id="projects">
        <div className="pf-section">
          <div className="reveal">
            <div className="pf-section-label">Case Studies</div>
            <h2 className="pf-section-title" style={{ color: "var(--text)" }}>
              Selected<br />
              <span style={{ color: "var(--subtle)" }}>Work.</span>
            </h2>
            <p style={{ color: "var(--muted)", fontSize: ".95rem", maxWidth: 480, marginTop: "1rem", lineHeight: 1.8 }}>
              Problems I've diagnosed, systems I've designed, and outcomes I've shipped.
            </p>
          </div>

          <div className="pf-projects-list">
            {PROJECTS.map((p, i) => (
              <a
  key={p.num}
  href={p.link}
  target="_blank"
  rel="noopener noreferrer"
  className={`pf-project reveal reveal-delay-${(i % 3) + 1}`}
  style={{ textDecoration: "none" }}
>
                <div className="pf-project-num">{p.num}</div>
                <div className="pf-project-body">
                  <div className="pf-project-meta">
                    <span className="pf-project-category">{p.category}</span>
                  </div>
                  <div className="pf-project-title">{p.title}</div>
                  <p className="pf-project-desc">{p.desc}</p>
                  <div className="pf-project-tags">
                    {p.tags.map(t => <span key={t} className="pf-project-tag">{t}</span>)}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "1rem" }}>
                  <div className="pf-project-metrics">
                    {p.metrics.map(m => (
                      <div key={m.lbl}>
                        <div className="pf-metric-val">{m.val}</div>
                        <div className="pf-metric-lbl">{m.lbl}</div>
                      </div>
                    ))}
                  </div>
                  <div className="pf-project-arrow">→</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="pf-divider" />

      {/* ── EXPERIENCE ── */}
      <section id="experience">
        <div className="pf-section">
          <div className="reveal">
            <div className="pf-section-label">Experience</div>
            <h2 className="pf-section-title" style={{ color: "var(--text)" }}>
              Career<br />
              <span style={{ color: "var(--subtle)" }}>Journey.</span>
            </h2>
          </div>

          <div className="pf-timeline">
            {EXPERIENCES.map((e, i) => (
              <div key={e.role} className={`pf-tl-item reveal reveal-delay-${i + 1}`}>
                <div className="pf-tl-dot" />
                <div className="pf-tl-period">{e.period}</div>
                <div className="pf-tl-role">{e.role}</div>
                <div className="pf-tl-company">{e.company}</div>
                <p className="pf-tl-desc">{e.desc}</p>
                <div className="pf-tl-skills">
                  {e.skills.map(s => <span key={s} className="pf-tl-skill">{s}</span>)}
                </div>
              </div>
            ))}
          </div>

          <div className="reveal" style={{ marginTop: "3rem" }}>
            <button className="pf-btn-ghost" onClick={() => window.open("/resume.pdf")}>
              Download Full CV →
            </button>
          </div>
        </div>
      </section>

      <div className="pf-divider" />

      {/* ── BLOG ── */}
      <section id="blog">
        <div className="pf-section">
          <div className="reveal">
            <div className="pf-section-label">Writing</div>
            <h2 className="pf-section-title" style={{ color: "var(--text)" }}>
              Ideas &amp;<br />
              <span style={{ color: "var(--subtle)" }}>Perspective.</span>
            </h2>
          </div>

          <div className="pf-blog-grid">
            {/* Featured */}
            <a
  href={BLOGS[0].link}
  target="_blank"
  rel="noopener noreferrer"
  className="pf-blog-featured reveal reveal-delay-1"
  style={{ textDecoration: "none" }}
>
              <div className="pf-blog-f-label">Featured Essay</div>
              <div className="pf-blog-f-title">{BLOGS[0].title}</div>
              <p className="pf-blog-f-excerpt">{BLOGS[0].excerpt}</p>
              <div className="pf-blog-meta">
                <span className="pf-blog-date">{BLOGS[0].date}</span>
                <span style={{ color: "var(--muted)", fontSize: ".5rem" }}>·</span>
                <span className="pf-blog-time">{BLOGS[0].time}</span>
                <div style={{ marginLeft: "auto", color: "var(--cyan)", fontSize: ".75rem", fontFamily: "var(--font-mono)" }}>Read →</div>
              </div>
            </a>

            {/* List */}
            <div className="pf-blog-list">
              {BLOGS.slice(1).map((b, i) => (
                <div key={b.title} className={`pf-blog-card reveal reveal-delay-${i + 2}`}>
                  <div className="pf-blog-c-label">{b.category}</div>
                  <div className="pf-blog-c-title">{b.title}</div>
                  <div className="pf-blog-c-meta">{b.date} · {b.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="pf-divider" />

      {/* ── CONTACT ── */}
      <section id="contact" className="pf-contact">
        <div className="reveal">
          <div className="pf-contact-label">Contact</div>
          <h2 className="pf-contact-title">
            Let's build<br />
            <span>something.</span>
          </h2>
          <p className="pf-contact-sub">
            Whether it's a product conversation, a collaboration, or an opportunity globally - I'm interested.
          </p>
          <a href="mailto:siddharth.menon@email.com" className="pf-contact-email">
            whydontyoutryreachingoutonlinkedin@notarealemail.com
          </a>
          <div className="pf-contact-links">
            <a href="https://www.linkedin.com/in/siddharth-menon99/" className="pf-contact-link">LinkedIn</a>
            <a href="https://github.com/slendermenon" className="pf-contact-link">GitHub</a>
            <a href="/resume.pdf" className="pf-contact-link">Resume</a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="pf-footer">
        <span className="pf-footer-text">
          © 2025 Siddharth Menon · Mumbai, India
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: ".6rem", color: "var(--muted)" }}>
            BUILT WITH
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: ".6rem", color: "var(--cyan)" }}>
            REACT · MOTION · INTENTION
          </span>
        </div>
        <div className="pf-footer-links">
          {NAV.map(n => (
            <button key={n} className="pf-footer-link" onClick={() => scrollTo(n.toLowerCase())}>{n}</button>
          ))}
        </div>
      </footer>
    </div>
  );
}
