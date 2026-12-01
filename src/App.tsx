import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

/* ------------------------------------------------------------------ *
 * FACT LABELS USED IN THE STRATEGY BRIEF
 * [VERIFIED: url] = checked against the live source.
 * [INFERRED: reason] = strategic judgement, not a business fact.
 * [UNKNOWN] = owner must supply. No rating, phone, address, testimonial,
 * guarantee or licence has been invented on this page.
 * ------------------------------------------------------------------ */

const LOGO =
  'https://static.wixstatic.com/media/8ccef7_99a2735cb0e045aba07fe734ec3ebd48~mv2.jpg/v1/fill/w_460,h_80,al_c,lg_1,q_80,enc_avif,quality_auto/Alex%20Mac%20Mua%20logo%20white%20on%20black_edited_.jpg';
const HERO_IMG =
  'https://static.wixstatic.com/media/8ccef7_d84a9f5d7ea047eebcaacfaae15911df~mv2.jpg/v1/fill/w_606,h_738,al_c,q_85,enc_avif,quality_auto/DB834DCF-EF3F-4B06-A2AA-858195061B2F_edited.jpg';
const BRIDAL_IMG =
  'https://static.wixstatic.com/media/8ccef7_f2d625c0568c4e51b7b0efbc71052d7f~mv2.jpeg/v1/fill/w_552,h_540,al_c,q_80,enc_avif,quality_auto/Rhiannon%20Bride.jpeg';
const CREATIVE_IMG =
  'https://static.wixstatic.com/media/8ccef7_2c735ac3bdd949b6a8f5536e0ac764fc~mv2.jpeg/v1/crop/x_0,y_23,w_1066,h_1043/fill/w_552,h_540,al_c,q_80,enc_avif,quality_auto/4541455B-50C2-49BB-8C1D-C224CA9F957A.jpeg';
const GLAM_IMG =
  'https://static.wixstatic.com/media/8ccef7_c4bb2e697fdf4c328d3c366ed0962698~mv2.png/v1/crop/x_0,y_403,w_2268,h_2219/fill/w_552,h_540,al_c,q_85,enc_avif,quality_auto/Raksha%20Glam.png';
const GALLERY_IMG =
  'https://static.wixstatic.com/media/8ccef7_da3ca6f9151a4da5aa9b31340566a598~mv2.jpg/v1/fit/w_576,h_768,q_90,enc_avif,quality_auto/8ccef7_da3ca6f9151a4da5aa9b31340566a598~mv2.jpg';

const css = `
:root{
  --ink:#000000;           /* sampled from the actual logo file */
  --paper:#ffffff;         /* sampled from the actual logo file */
  --text:#303030;          /* from live site CSS */
  --slate:#2b5672;         /* from live site CSS */
  --olive:#3A574A;         /* rgb(58,87,74) from live site CSS */
  --line:rgba(255,255,255,.14);
  --muted:rgba(255,255,255,.66);
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--ink);color:var(--paper);font-family:'Raleway',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;line-height:1.55}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;background-image:radial-gradient(circle at 85% 8%,rgba(58,87,74,.28),transparent 42%),radial-gradient(circle at 4% 62%,rgba(43,86,114,.18),transparent 38%)}
main,header,footer{position:relative;z-index:1}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}
button,input{font:inherit}
h1,h2,h3,h4{font-family:'Playfair Display',Georgia,serif;font-weight:400;letter-spacing:-.02em;line-height:1.08;margin:0}
p{margin:0}
.wrap{width:min(1160px,calc(100% - 40px));margin-inline:auto}
.serifitalic{font-style:italic}
.eyebrow{font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--muted);font-weight:700}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 24px;border-radius:2px;font-size:13px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;border:1px solid transparent;cursor:pointer;transition:transform .2s,background .2s,color .2s}
.btn:hover{transform:translateY(-2px)}
.btn-primary{background:var(--paper);color:var(--ink)}
.btn-primary:hover{background:#e9e5dd}
.btn-outline{border-color:rgba(255,255,255,.55);background:transparent;color:var(--paper)}
.btn-outline:hover{background:rgba(255,255,255,.1)}
.btn-olive{background:var(--olive);color:#fff}
.btn-olive:hover{background:#2f483d}
.discrete{font-size:12px;color:var(--muted)}

/* header */
.topbar{position:sticky;top:0;z-index:30;background:rgba(0,0,0,.86);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.topbar .wrap{height:74px;display:flex;align-items:center;justify-content:space-between;gap:18px}
.brand img{width:172px;height:auto;object-fit:contain}
.nav{display:flex;align-items:center;gap:26px;font-size:12px;letter-spacing:.13em;text-transform:uppercase;font-weight:700}
.nav a:not(.btn){color:rgba(255,255,255,.75)}
.nav a:not(.btn):hover{color:#fff}
.header-cta{min-height:42px;padding:0 18px;font-size:11px}
.brief-toggle{background:none;border:0;color:var(--muted);cursor:pointer;font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding:8px 0}
.brief-toggle:hover{color:#fff}

/* hero */
.hero{padding:74px 0 60px}
.hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:70px;align-items:center}
.hero h1{font-size:clamp(48px,6.4vw,84px);margin:20px 0 24px}
.hero h1 em{color:#d8d2c4}
.hero-sub{font-size:17px;line-height:1.75;color:rgba(255,255,255,.78);max-width:520px}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.hero-note{margin-top:18px;font-size:13px;color:var(--muted)}
.trust-line{display:flex;flex-wrap:wrap;gap:10px;margin-top:34px;padding-top:24px;border-top:1px solid var(--line)}
.trust-line span{font-size:11px;letter-spacing:.1em;text-transform:uppercase;border:1px solid var(--line);padding:8px 11px;color:rgba(255,255,255,.82)}
.hero-visual{position:relative}
.hero-visual img{width:100%;height:clamp(460px,60vw,660px);object-fit:cover;filter:grayscale(12%)}
.hero-visual::after{content:"";position:absolute;inset:18px -18px -18px 18px;border:1px solid rgba(255,255,255,.3);z-index:-1}
.image-tag{position:absolute;left:-22px;bottom:28px;background:var(--olive);padding:14px 18px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;font-weight:700}
.credit-strip{border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin-top:58px}
.credit-strip .wrap{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;padding:22px 0}
.credit-strip div{text-align:center;border-right:1px solid var(--line)}
.credit-strip div:last-child{border:0}
.credit-strip strong{display:block;font-family:'Playfair Display',Georgia,serif;font-size:26px;font-weight:400}
.credit-strip small{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}

/* shared section styles */
section{padding:92px 0}
.section-head{max-width:680px;margin-bottom:46px}
.section-head h2{font-size:clamp(36px,4.6vw,56px);margin:14px 0 16px}
.section-head p{color:var(--muted);font-size:16px;line-height:1.7}
.alt{background:#080808}
.rule{height:1px;background:var(--line);border:0;margin:0}

/* pains */
.pain-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.pain{background:#101010;border:1px solid var(--line);padding:30px 28px 32px}
.pain .num{font-family:'Playfair Display',Georgia,serif;font-size:38px;color:var(--olive)}
.pain h3{font-size:24px;margin:8px 0 12px}
.pain p{font-size:14px;color:var(--muted);line-height:1.7}
.pain .answer{margin-top:18px;padding-top:16px;border-top:1px solid var(--line);color:#fff;font-size:14px}
.pain .answer b{color:#c9d8cd;font-weight:700}

/* services */
.services-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.service{background:#fff;color:var(--text);padding:0 0 26px;display:flex;flex-direction:column}
.service img{height:190px;width:100%;object-fit:cover;filter:grayscale(10%)}
.service .body{padding:24px 24px 0;flex:1;display:flex;flex-direction:column}
.service h3{font-size:27px;margin-bottom:10px}
.service p{font-size:14px;line-height:1.65;color:#555}
.service .price{margin-top:auto;padding-top:20px;font-family:'Playfair Display',Georgia,serif;font-size:24px}
.service .price small{display:block;font-family:'Raleway',sans-serif;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#6e6e6e;margin-top:6px}
.services-foot{margin-top:24px;font-size:13px;color:var(--muted)}

/* proof */
.proof-grid{display:grid;grid-template-columns:1.2fr .8fr;gap:52px;align-items:start}
.placeholder-card{border:1px dashed rgba(255,255,255,.35);padding:28px;background:rgba(255,255,255,.025);margin-bottom:14px}
.placeholder-tag{display:inline-block;font-size:10px;letter-spacing:.18em;text-transform:uppercase;background:rgba(255,255,255,.1);padding:6px 9px;margin-bottom:14px}
.placeholder-card p{color:var(--muted);font-size:14px;line-height:1.7}
.proof-list{list-style:none;padding:0;margin:0}
.proof-list li{padding:18px 0;border-bottom:1px solid var(--line);font-size:14px;color:rgba(255,255,255,.85)}
.proof-list li:first-child{padding-top:0}
.proof-list small{display:block;color:var(--muted);margin-top:4px;font-size:12px}

/* why / steps */
.why-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:var(--line);border:1px solid var(--line)}
.why-item{background:var(--ink);padding:34px 32px}
.why-item h3{font-size:25px;margin:14px 0 10px}
.why-item p{font-size:14px;color:var(--muted);line-height:1.7}
.why-mark{width:34px;height:34px;border:1px solid var(--olive);display:grid;place-items:center;color:#b7cabb;font-family:'Playfair Display',serif}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:34px;counter-reset:step}
.step{counter-increment:step;border-top:1px solid rgba(255,255,255,.4);padding-top:22px}
.step::before{content:"0" counter(step);display:block;font-family:'Playfair Display',serif;font-size:46px;color:var(--olive);margin-bottom:14px}
.step h3{font-size:26px;margin-bottom:10px}
.step p{font-size:14px;color:var(--muted);line-height:1.7}

/* risk */
.risk{border:1px solid rgba(255,255,255,.32);padding:48px 50px;display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center;background:linear-gradient(120deg,rgba(58,87,74,.22),transparent 65%)}
.risk h2{font-size:38px;margin:12px 0 16px}
.risk p{color:var(--muted);line-height:1.7;font-size:15px}
.risk .placeholder-card{margin:0;padding:20px}

/* faq */
.faq-grid{display:grid;grid-template-columns:.8fr 1.2fr;gap:60px}
details{border-bottom:1px solid var(--line);padding:20px 0}
details:first-of-type{border-top:1px solid var(--line)}
summary{cursor:pointer;list-style:none;font-family:'Playfair Display',Georgia,serif;font-size:22px;display:flex;justify-content:space-between;gap:20px;align-items:center}
summary::-webkit-details-marker{display:none}
summary::after{content:"+";font-family:'Raleway',sans-serif;color:var(--olive);font-size:22px}
details[open] summary::after{content:"–"}
details p{margin-top:14px;color:var(--muted);font-size:14px;line-height:1.75;max-width:660px}

/* enquiry */
.enquiry{background:#101010;border:1px solid var(--line);padding:52px 56px;display:grid;grid-template-columns:1fr 1fr;gap:60px}
.enquiry h2{font-size:clamp(38px,4.6vw,56px);margin:14px 0 18px}
.enquiry p{color:var(--muted);line-height:1.7}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
label{display:block;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);margin-bottom:8px;font-weight:700}
input{width:100%;height:50px;background:#000;border:1px solid rgba(255,255,255,.28);color:#fff;padding:0 14px;outline:none;border-radius:0}
input:focus{border-color:#fff}
input::placeholder{color:rgba(255,255,255,.35)}
.field{margin-bottom:18px}
.form-sub{margin-top:18px;font-size:12px;color:var(--muted);line-height:1.6}
.form-success{border:1px solid var(--olive);padding:22px;line-height:1.7}

/* footer */
footer{padding:60px 0 110px;border-top:1px solid var(--line)}
.foot-grid{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:40px}
.foot-grid h4{font-family:'Raleway',sans-serif;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);margin-bottom:14px}
.foot-grid p,.foot-grid a{font-size:14px;color:rgba(255,255,255,.82);line-height:1.9}
.foot-grid a:hover{text-decoration:underline}
.foot-bottom{margin-top:44px;padding-top:22px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:20px;font-size:11px;color:var(--muted);letter-spacing:.06em}

/* sticky mobile bar */
.sticky-bar{display:none;position:fixed;left:0;right:0;bottom:0;z-index:40;background:rgba(0,0,0,.96);border-top:1px solid var(--line);padding:10px 16px calc(10px + env(safe-area-inset-bottom));grid-template-columns:1fr 1.4fr;gap:10px}
.sticky-bar .btn{min-height:46px;padding:0 10px;font-size:10px}

/* strategy drawer */
.drawer-back{position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:80}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(760px,100%);background:#0d0d0d;border-left:1px solid var(--line);z-index:81;overflow-y:auto;padding:34px 40px 70px;box-shadow:-30px 0 80px rgba(0,0,0,.6)}
.drawer-top{display:flex;justify-content:space-between;align-items:center;gap:20px;position:sticky;top:-34px;background:#0d0d0d;padding:12px 0;border-bottom:1px solid var(--line);margin-bottom:26px}
.drawer h2{font-size:38px;margin:8px 0 16px}
.drawer h3{font-size:22px;margin:34px 0 10px}
.drawer h4{font-family:'Raleway',sans-serif;font-size:11px;letter-spacing:.16em;text-transform:uppercase;margin:22px 0 8px;color:#c9d8cd}
.drawer p,.drawer li,.drawer td{font-size:13px;line-height:1.7;color:rgba(255,255,255,.76)}
.drawer ul{padding-left:18px}
.drawer table{border-collapse:collapse;width:100%;font-size:12px}
.drawer th,.drawer td{border-bottom:1px solid var(--line);padding:9px 8px;text-align:left;vertical-align:top}
.drawer th{color:#fff;font-size:10px;letter-spacing:.12em;text-transform:uppercase}
.close-x{background:transparent;border:1px solid var(--line);color:#fff;width:38px;height:38px;cursor:pointer;font-size:18px}
.tag{color:#b7cabb;font-weight:700}
.src{color:rgba(255,255,255,.45);font-size:11px;word-break:break-word}

@media(max-width:980px){
 .hero-grid{grid-template-columns:1fr;gap:48px}
 .hero-visual img{height:520px}
 .services-grid{grid-template-columns:1fr 1fr}
 .credit-strip .wrap{grid-template-columns:1fr 1fr;gap:18px}
 .credit-strip div:nth-child(2){border:0}
 .proof-grid,.faq-grid,.enquiry{grid-template-columns:1fr;gap:36px}
 .risk{grid-template-columns:1fr;gap:24px;padding:36px 28px}
}
@media(max-width:720px){
 .wrap{width:calc(100% - 34px)}
 .topbar .wrap{height:62px}
 .nav{display:none}
 .brief-toggle{font-size:10px}
 .brand img{width:138px}
 .hero{padding:48px 0 44px}
 .hero h1{font-size:46px}
 .hero-sub{font-size:15px}
 .hero-visual img{height:430px}
 .image-tag{left:0;bottom:18px}
 .hero-visual::after{inset:12px -10px -10px 12px}
 section{padding:64px 0}
 .pain-grid,.services-grid,.steps,.foot-grid{grid-template-columns:1fr}
 .why-grid{grid-template-columns:1fr}
 .enquiry{padding:34px 22px}
 .form-row{grid-template-columns:1fr}
 .sticky-bar{display:grid}
 .foot-bottom{flex-direction:column}
 .drawer{padding:26px 22px 70px}
 .drawer-top{top:-26px}
}
/* scroll motion */
@keyframes riseIn{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes photoIn{from{opacity:0;transform:scale(1.06);filter:grayscale(100%)}to{opacity:1;transform:none;filter:grayscale(12%)}}
@keyframes frameIn{from{opacity:0;transform:translate(16px,16px)}to{opacity:1;transform:none}}
.anim{opacity:0;animation:riseIn .9s cubic-bezier(.22,1,.36,1) forwards;animation-delay:calc(var(--i,0)*110ms + 60ms)}
.hero-visual img{animation:photoIn 1.5s cubic-bezier(.22,1,.36,1) forwards}
.hero-visual .image-tag{opacity:0;animation:riseIn .8s cubic-bezier(.22,1,.36,1) .55s forwards}
.hero-visual::after{opacity:0;animation:frameIn .9s cubic-bezier(.22,1,.36,1) .7s forwards}
.reveal{opacity:0;transform:translateY(28px);transition:opacity .75s cubic-bezier(.22,1,.36,1),transform .75s cubic-bezier(.22,1,.36,1);transition-delay:calc(var(--i,0)*90ms)}
.reveal.is-visible{opacity:1;transform:none}
.progress{position:fixed;top:0;left:0;right:0;height:2px;background:var(--olive);transform:scaleX(0);transform-origin:0 50%;z-index:60;pointer-events:none}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}.anim,.reveal,.hero-visual .image-tag,.hero-visual::after,.hero-visual img{opacity:1!important;transform:none!important}.progress{display:none}}
`;

const schema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Alexmacmua',
  url: 'https://www.alexmacmua.com/',
  email: 'alexmacmua@gmail.com',
  image: LOGO,
  description:
    'Professional makeup artist based in London and Essex offering bridal, event, fashion and lesson appointments.',
  areaServed: ['London', 'Essex'],
};

function App() {
  const [openBrief, setOpenBrief] = useState(false);
  const [sent, setSent] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Hero entrance: stagger the copy blocks on load
    document
      .querySelectorAll<HTMLElement>('.hero-grid > div:first-child > *')
      .forEach((el, i) => {
        el.classList.add('anim');
        el.style.setProperty('--i', String(i));
      });

    // Reading progress line
    const bar = barRef.current;
    let frame = 0;
    const updateBar = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar) bar.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateBar);
    };
    updateBar();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    // Scroll reveal: fade up blocks as they enter the viewport, staggered per group
    const selector = [
      '.credit-strip .wrap',
      '.section-head',
      '.pain',
      '.service',
      '.services-foot',
      '.proof-grid > div > *',
      '.proof-list li',
      '.why-item',
      '.step',
      '.risk > div',
      'details',
      '.enquiry > div',
      '.foot-grid > div',
    ].join(',');
    const els = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const seen = new Map<Element, number>();
    els.forEach((el) => {
      const parent = el.parentElement ?? document.body;
      const idx = seen.get(parent) ?? 0;
      seen.set(parent, idx + 1);
      el.classList.add('reveal');
      el.style.setProperty('--i', String(Math.min(idx, 5)));
    });

    let io: IntersectionObserver | undefined;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-visible'));
    } else {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
      );
      els.forEach((el) => io?.observe(el));
    }

    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  function submitEnquiry(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = `Date enquiry – ${data.get('date')}`;
    const body = `Hi Alex,\n\nI'd like to check availability.\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nDate: ${data.get('date')}\n\nPlease send the quote and what is included.\n`;
    window.dataLayer?.push({ event: 'form_submit', form: 'check_my_date' });
    window.location.href = `mailto:alexmacmua@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <>
      <style>{css}</style>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className="progress" ref={barRef} aria-hidden="true" />

      <header className="topbar">
        <div className="wrap">
          <a className="brand" href="#top" aria-label="Alexmacmua, home">
            <img src={LOGO} alt="Alex Mac Mua logo, white lettering on black" width="230" height="40" />
          </a>
          <nav className="nav" aria-label="Main navigation">
            <a href="#services">Services</a>
            <a href="#reviews">Reviews</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
            <a className="btn btn-primary header-cta" href="#enquiry" onClick={() => window.dataLayer?.push({ event: 'cta_click', place: 'header' })}>Check my date</a>
            <button className="brief-toggle" onClick={() => setOpenBrief(true)}>Strategy brief</button>
          </nav>
          <button className="brief-toggle" onClick={() => setOpenBrief(true)} aria-label="Open strategy brief">Brief ⓘ</button>
        </div>
      </header>

      <main id="top">
        {/* 1. HERO */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-grid">
            <div>
              <p className="eyebrow">London &amp; Essex · Bridal · Events · Editorial</p>
              <h1 id="hero-title">Walk into your wedding morning <em>calm, ready and completely you.</em></h1>
              <p className="hero-sub">Makeup by Alex — a fully qualified artist with 13+ years across luxury weddings, fashion shows and film. Based in London and Essex, available to travel by request.</p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#enquiry" onClick={() => window.dataLayer?.push({ event: 'cta_click', place: 'hero' })}>Check my date →</a>
                <a className="btn btn-outline" href="mailto:alexmacmua@gmail.com" onClick={() => window.dataLayer?.push({ event: 'email_click', place: 'hero' })}>Email Alex</a>
              </div>
              <p className="hero-note">Bridal trial + wedding day from £250. Event makeup from £90.</p>
              <div className="trust-line" aria-label="Verified experience">
                <span>13+ years in the industry</span>
                <span>MAC PRO Team Artist</span>
                <span>London Fashion Week · 9 seasons</span>
              </div>
            </div>
            <div className="hero-visual">
              <img src={HERO_IMG} alt="Alex, professional makeup artist, pictured with a finished makeup look" width="606" height="738" fetchPriority="high" />
              <div className="image-tag">Alex · Makeup artist</div>
            </div>
          </div>
          <div className="credit-strip">
            <div className="wrap">
              <div><strong>13+</strong><small>Years in the industry</small></div>
              <div><strong>9</strong><small>London Fashion Week seasons</small></div>
              <div><strong>MAC</strong><small>PRO Team Artist</small></div>
              <div><strong>LDN</strong><small>London &amp; Essex based</small></div>
            </div>
          </div>
        </section>

        {/* 2. PAIN -> SOLUTION */}
        <section className="alt" aria-labelledby="pain-title">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">The worries we hear most</p>
              <h2 id="pain-title">A wedding morning should not come with surprises.</h2>
              <p>People booking a makeup artist want clear numbers, a real reply and a look that still feels like them. Here is how this booking works.</p>
            </div>
            <div className="pain-grid">
              <article className="pain">
                <span className="num">01</span>
                <h3>“What will I actually pay?”</h3>
                <p>Hidden travel fees and extra artist charges are a common complaint when booking wedding beauty.</p>
                <p className="answer"><b>What happens here:</b> published starting prices, with travel, minimum spends and any additional artist fee discussed in your quote before you book.</p>
              </article>
              <article className="pain">
                <span className="num">02</span>
                <h3>“Will anyone reply?”</h3>
                <p>Getting passed between a form, an inbox and a third party makes planning harder than it needs to be.</p>
                <p className="answer"><b>What happens here:</b> one direct email thread with Alex from your first enquiry to the wedding day.</p>
              </article>
              <article className="pain">
                <span className="num">03</span>
                <h3>“Will the trial match the day?”</h3>
                <p>You want the look you agreed at the preview — not a different face on the morning.</p>
                <p className="answer"><b>What happens here:</b> the bridal package includes a preview and the wedding day application from £250, so the look is agreed before the big day.</p>
              </article>
            </div>
          </div>
        </section>

        {/* 3. SERVICES */}
        <section id="services" aria-labelledby="services-title">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">Services &amp; starting prices</p>
              <h2 id="services-title">One artist. Four ways to book.</h2>
              <p>Clear starting prices from the live pricing page. Your final quote depends on your date, party size and travel.</p>
            </div>
            <div className="services-grid">
              <article className="service">
                <img src={BRIDAL_IMG} alt="Bride with a finished bridal makeup look" loading="lazy" width="552" height="540" />
                <div className="body">
                  <h3>Bridal</h3>
                  <p>Bride, bridesmaids, mothers and special occasions. Trial and wedding day in one package.</p>
                  <div className="price">From £250<small>Includes preview</small></div>
                </div>
              </article>
              <article className="service">
                <img src={GLAM_IMG} alt="Glamorous makeup look from the Alexmacmua portfolio" loading="lazy" width="552" height="540" />
                <div className="body">
                  <h3>Event glam</h3>
                  <p>Classic beauty, natural glow, full glam, alternative glam, drag and Halloween looks.</p>
                  <div className="price">From £90<small>Includes lashes</small></div>
                </div>
              </article>
              <article className="service">
                <img src={CREATIVE_IMG} alt="Creative and fashion makeup from the Alexmacmua portfolio" loading="lazy" width="552" height="540" />
                <div className="body">
                  <h3>Shoots &amp; fashion</h3>
                  <p>Editorial, TV and film, music videos and campaign work. Collaborations considered.</p>
                  <div className="price">£200 / £350<small>Half day / full day</small></div>
                </div>
              </article>
              <article className="service">
                <img src={GALLERY_IMG} alt="Portfolio image of a finished makeup look" loading="lazy" width="576" height="768" />
                <div className="body">
                  <h3>1:1 lessons</h3>
                  <p>A look built around your skin and lifestyle, with a follow-up guide and product notes.</p>
                  <div className="price">From £120<small>Personalised follow-up guide</small></div>
                </div>
              </article>
            </div>
            <p className="services-foot">Additional artist fees, travel fees and minimum spends may apply for larger or destination bookings — these are confirmed in your quote.</p>
          </div>
        </section>

        {/* 4. SOCIAL PROOF */}
        <section id="reviews" className="alt" aria-labelledby="reviews-title">
          <div className="wrap proof-grid">
            <div>
              <p className="eyebrow">Client experiences</p>
              <h2 id="reviews-title" style={{ fontSize: 'clamp(36px,4.6vw,56px)', margin: '14px 0 18px' }}>Real words, from real clients.</h2>
              <p style={{ color: 'var(--muted)', marginBottom: '26px', lineHeight: 1.7 }}>The live testimonials section on the current site is an empty form, and no public star rating was found for this business. These slots are intentionally unfilled until real, attributable reviews are supplied.</p>
              <div className="placeholder-card">
                <span className="placeholder-tag">Placeholder — review 1</span>
                <p>“[Owner to paste a real client review here, exactly as published, with the client’s public first name, source platform and date.]”</p>
              </div>
              <div className="placeholder-card">
                <span className="placeholder-tag">Placeholder — review 2</span>
                <p>“[Owner to paste a real client review here, exactly as published, with the client’s public first name, source platform and date.]”</p>
              </div>
              <div className="placeholder-card">
                <span className="placeholder-tag">Placeholder — review 3</span>
                <p>“[Owner to paste a real client review here, exactly as published, with the client’s public first name, source platform and date.]”</p>
              </div>
            </div>
            <div>
              <p className="eyebrow">Verified industry credits</p>
              <ul className="proof-list">
                <li>MAC PRO Team Artist, MAC Cosmetics UK<small>Verified: alexmacmua.com/credits and Instagram bio</small></li>
                <li>London Fashion Week · 9 seasons<small>Verified: alexmacmua.com/credits</small></li>
                <li>Disney Cruise Lines promo shoot, 2021<small>Verified: alexmacmua.com/credits</small></li>
                <li>Bridal makeup featured in Your London Wedding, Issue 77, May/June 2021<small>Verified: alexmacmua.com/credits</small></li>
                <li>VTCT Level 3 Theatrical Hair &amp; Media Makeup<small>Verified: alexmacmua.com/credits (site search listing)</small></li>
              </ul>
            </div>
          </div>
        </section>

        {/* 5. WHY CHOOSE */}
        <section aria-labelledby="why-title">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">Why book with Alex</p>
              <h2 id="why-title">Experience you can feel in the chair.</h2>
            </div>
            <div className="why-grid">
              <article className="why-item"><div className="why-mark">A</div><h3>Years of real-world work</h3><p>13+ years across weddings, fashion shows, shoots and video — not just one style of face.</p></article>
              <article className="why-item"><div className="why-mark">B</div><h3>One calm point of contact</h3><p>You deal with Alex directly, from the first email to the final touch-up.</p></article>
              <article className="why-item"><div className="why-mark">C</div><h3>Editorial skill, personal result</h3><p>Fashion-week experience used to make you look like yourself on your own wedding day.</p></article>
              <article className="why-item"><div className="why-mark">D</div><h3>Prices up front</h3><p>Starting prices are published. The full quote, including travel and party size, comes before you commit.</p></article>
            </div>
          </div>
        </section>

        {/* 6. HOW IT WORKS */}
        <section id="how" className="alt" aria-labelledby="how-title">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">How it works</p>
              <h2 id="how-title">Three steps, no runaround.</h2>
            </div>
            <div className="steps">
              <div className="step"><h3>Send your date</h3><p>Tell Alex your date, where you are getting ready and roughly how many people need makeup.</p></div>
              <div className="step"><h3>Get your quote</h3><p>You receive availability, the price and any travel or extra artist fees in writing before you book.</p></div>
              <div className="step"><h3>Preview, then the day</h3><p>Agree the look at your trial. On the day, the same look is applied and the rest of the morning is yours to enjoy.</p></div>
            </div>
          </div>
        </section>

        {/* 7. RISK REVERSAL */}
        <section aria-labelledby="risk-title">
          <div className="wrap risk">
            <div>
              <p className="eyebrow">Before you pay a deposit</p>
              <h2 id="risk-title">Know exactly what you are booking.</h2>
              <p>No pressure, no mystery line items. Your quote sets out the service, the starting price, and any travel, minimum spend or additional artist cost before you decide. Booking terms and cancellation policy are supplied with the quote.</p>
              <a className="btn btn-olive" href="#enquiry" style={{ marginTop: 24 }}>Request my quote →</a>
            </div>
            <div className="placeholder-card">
              <span className="placeholder-tag">Placeholder — approval needed</span>
              <p><strong>Guarantee / cancellation terms.</strong> No guarantee, warranty or rescheduling promise has been verified. Owner to supply the exact approved wording, or this block should be removed before launch.</p>
            </div>
          </div>
        </section>

        {/* 8. FAQ */}
        <section id="faq" className="alt" aria-labelledby="faq-title">
          <div className="wrap faq-grid">
            <div>
              <p className="eyebrow">Questions</p>
              <h2 id="faq-title" style={{ fontSize: 'clamp(36px,4.6vw,56px)', marginTop: 14 }}>Before you ask.</h2>
            </div>
            <div>
              <details><summary>How much is bridal makeup?</summary><p>Bridal packages start from £250 including a preview. Discounted rates are available for additional bridal party members. An extra artist fee may apply for larger bookings, and a minimum spend may apply. Your quote will confirm your exact total.</p></details>
              <details><summary>What is included in event makeup?</summary><p>Event makeup appointments start at £90 and include lashes. Choose from classic beauty, natural glow, full glam, alternative styles and occasion looks.</p></details>
              <details><summary>Do you travel outside London?</summary><p>Alex is based in London and Essex and is available for travel upon request, including destination services. Travel fees and minimum spends may apply and are confirmed in your quote.</p></details>
              <details><summary>Can you do the whole bridal party?</summary><p>Yes — bridesmaids, mothers and flower girls can be added at a discounted rate. For larger groups an additional artist fee may apply, so include your numbers in your enquiry.</p></details>
              <details><summary>Do you do hair as well as makeup?</summary><p>Makeup is the core service. Add hair or an assistant artist in your enquiry and Alex will confirm what can be arranged for your date. [Owner to confirm exact hair offering before launch.]</p></details>
              <details><summary>What about lessons or shoot days?</summary><p>One-to-one lessons start from £120 and include a personalised follow-up guide. Shoot and fashion rates start at £200 for a half day or £350 for a full day. Collaborations can be discussed.</p></details>
            </div>
          </div>
        </section>

        {/* 9. FINAL CTA */}
        <section id="enquiry" aria-labelledby="enquiry-title">
          <div className="wrap enquiry">
            <div>
              <p className="eyebrow">London &amp; Essex</p>
              <h2 id="enquiry-title">Tell me your date. I'll tell you what's possible.</h2>
              <p>Send three details and Alex will reply with availability, the quote and what is included. Prefer email? Write to <a href="mailto:alexmacmua@gmail.com" style={{ textDecoration: 'underline' }}>alexmacmua@gmail.com</a>.</p>
              <p className="discrete" style={{ marginTop: 24 }}>Service area: London and Essex, plus travel by request.<br />Hours: [OWNER TO SUPPLY — no hours are published on the current site.]</p>
            </div>
            <div>
              <form onSubmit={submitEnquiry}>
                <div className="form-row">
                  <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" type="text" placeholder="First name" required autoComplete="name" /></div>
                  <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" placeholder="you@example.com" required autoComplete="email" /></div>
                </div>
                <div className="field"><label htmlFor="date">Wedding or event date</label><input id="date" name="date" type="date" required /></div>
                <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>Send my enquiry →</button>
                <p className="form-sub">This opens your email app with the details filled in. No payment is taken on this page.</p>
              </form>
              {sent && <div className="form-success" role="status">Your email draft is ready. Press send in your email app, then Alex will reply with availability and a quote.</div>}
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot-grid">
          <div>
            <h4>Alexmacmua</h4>
            <p>Professional makeup artist based in London and Essex. Bridal, events, fashion and lessons.</p>
          </div>
          <div>
            <h4>Contact</h4>
            <p><a href="mailto:alexmacmua@gmail.com">alexmacmua@gmail.com</a><br /><a href="https://www.instagram.com/alexmacmua/" target="_blank" rel="noreferrer">@alexmacmua on Instagram</a><br />Phone: <span style={{ color: '#c9d8cd' }}>[OWNER TO SUPPLY]</span></p>
          </div>
          <div>
            <h4>Details</h4>
            <p>Service area: London &amp; Essex<br />Address: <span style={{ color: '#c9d8cd' }}>[OWNER TO SUPPLY]</span><br />Hours: <span style={{ color: '#c9d8cd' }}>[OWNER TO SUPPLY]</span></p>
          </div>
        </div>
        <div className="wrap foot-bottom">
          <span>© {new Date().getFullYear()} Alexmacmua</span>
          <button className="brief-toggle" onClick={() => setOpenBrief(true)}>Open strategy brief &amp; launch checklist</button>
        </div>
      </footer>

      <div className="sticky-bar" aria-label="Quick contact">
        <a className="btn btn-outline" href="mailto:alexmacmua@gmail.com" onClick={() => window.dataLayer?.push({ event: 'email_click', place: 'sticky' })}>Email Alex</a>
        <a className="btn btn-primary" href="#enquiry" onClick={() => window.dataLayer?.push({ event: 'cta_click', place: 'sticky' })}>Check my date</a>
      </div>

      {openBrief && (
        <>
          <div className="drawer-back" onClick={() => setOpenBrief(false)} aria-hidden="true" />
          <aside className="drawer" role="dialog" aria-modal="true" aria-label="Strategy brief">
            <div className="drawer-top"><div><p className="eyebrow">Internal document — not customer copy</p><h2>Strategy brief</h2></div><button className="close-x" onClick={() => setOpenBrief(false)} aria-label="Close strategy brief">×</button></div>

            <h3>Stage 1 · Business &amp; brand audit</h3>
            <p><strong>Niche:</strong> bridal and occasion makeup artist, London &amp; Essex; also editorial, TV/film and 1:1 lessons. <span className="tag">[VERIFIED: https://www.alexmacmua.com/ and /pricing]</span></p>
            <p><strong>Sells:</strong> bridal trial + day from £250; event makeup from £90 incl. lashes; shoots £200 half day / £350 full day; lessons from £120. <span className="tag">[VERIFIED: https://www.alexmacmua.com/pricing]</span></p>
            <p><strong>Contact:</strong> email alexmacmua@gmail.com and Instagram @alexmacmua. <span className="tag">[VERIFIED: https://www.alexmacmua.com/ raw HTML; https://www.instagram.com/alexmacmua/]</span> Phone, postal address, opening hours: <span className="tag">[UNKNOWN]</span>.</p>
            <p><strong>Logo:</strong> actual asset used on the live site: <span className="src">https://static.wixstatic.com/media/8ccef7_99a2735cb0e045aba07fe734ec3ebd48~mv2.jpg</span> — white lettering on a black rectangle, sampled from the file. <span className="tag">[VERIFIED: live site + pixel sample]</span></p>
            <p><strong>Colours:</strong> black #000000 and white #ffffff sampled from the logo; #303030, #2b5672 and rgb(58,87,74) = #3A574A appear in the live site's CSS. <span className="tag">[VERIFIED: live site HTML/CSS]</span> The page uses only these values plus white/black opacity. Contrast: white on #3A574A passes AA for normal text (about 7.7:1); white on #000000 passes AA (21:1). <span className="tag">[INFERRED: contrast calculation]</span> No separate “brand palette” was found; the soft editorial look is a design choice, not a claimed brand system.</p>
            <p><strong>Fonts:</strong> Playfair Display and Raleway detected in site CSS; Helvetica Neue fallback also appears. <span className="tag">[VERIFIED: live site CSS]</span></p>
            <p><strong>Current tagline:</strong> the homepage opens with “My name is Alex and I am a fully qualified Makeup Artist from Essex.” and still states “10+ years” on an indexed version versus “13+ years” on the live page. <span className="tag">[VERIFIED: https://www.alexmacmua.com/; search index cache]</span> Current positioning: an experienced, qualified artist whose work spans weddings and editorial, but the page leads with biography rather than an outcome or a booking reason.</p>
            <p><strong>Proof:</strong> MAC PRO Team Artist; 9 London Fashion Week seasons; Disney Cruise Lines 2021 promo; bridal work in Your London Wedding issue 77; VTCT Level 3 qualification. <span className="tag">[VERIFIED: https://www.alexmacmua.com/credits]</span> Ratings, review counts, years-in-business proof documents, licences and guarantees: <span className="tag">[UNKNOWN]</span>. The testimonials page is an empty input form. <span className="tag">[VERIFIED: https://www.alexmacmua.com/testimonials]</span></p>
            <h4>Top 5 conversion problems, ranked by likely revenue impact</h4>
            <ol>
              <li>No phone number or visible contact method above the fold; the main action is an unlabelled Wix form with only a “Booking Type” field. <span className="tag">[VERIFIED: live homepage HTML]</span></li>
              <li>Zero social proof on the page: the testimonials section is an empty form and no star rating is displayed. <span className="tag">[VERIFIED: live testimonials page]</span></li>
              <li>Pricing lives on a separate page behind a generic “SERVICES” link; no starting price appears where the visitor decides. <span className="tag">[VERIFIED: live homepage + /pricing]</span></li>
              <li>The headline is a biography, not an outcome or a reason to enquire today. <span className="tag">[VERIFIED: live homepage]</span></li>
              <li>No LocalBusiness structured data, no hours or address, and generic Wix image alt text — weak local SEO basics. <span className="tag">[VERIFIED: live homepage HTML]</span></li>
            </ol>

            <h3>Stage 2 · Competitor analysis</h3>
            <p>Selection method: searched “bridal makeup artist London” and “makeup artist London”, then chose listed local operators with either published prices, published reviews or an online booking path, so the comparison is like-for-like on the same service and area. Ratings below come from a third-party comparison article, not from verified Google profiles: <span className="src">https://lemonsharkstudio.co.uk/best-makeup-artists-london/</span>. <span className="tag">[VERIFIED: source article]</span></p>
            <table>
              <thead><tr><th>Competitor</th><th>Rating / reviews</th><th>Headline &amp; CTA</th><th>Pricing</th><th>Standout</th></tr></thead>
              <tbody>
                <tr><td>Verity Makeup — veritymakeup.com</td><td>Not found <span className="tag">[UNKNOWN]</span></td><td>“Makeup Artist / Bridal, TV &amp; Editorial”; CTA “Book A Trial” <span className="tag">[VERIFIED]</span></td><td>Fully published: Bronze £350 total, Silver £430, Gold £500, travel 50p/mile <span className="tag">[VERIFIED: veritymakeup.com/bridalmakeup]</span></td><td>Tiered packages with trial times; former MAC Senior Artist.</td></tr>
                <tr><td>Kristina Gasperas — kristinagasperas.com</td><td>4.9 / 186 (third-party article) <span className="tag">[VERIFIED]</span></td><td>Bridal &amp; destination weddings; CTA <span className="tag">[UNKNOWN]</span></td><td>£250–£600+ “approximate” in the same article <span className="tag">[VERIFIED as published estimate]</span></td><td>Industry recognition; destination weddings.</td></tr>
                <tr><td>Facebar London</td><td>5.0 / 123 (third-party article) <span className="tag">[VERIFIED]</span></td><td>Mobile &amp; studio bookings; online booking, Boundary Street studio <span className="tag">[VERIFIED]</span></td><td>£60–£120 event, approximate <span className="tag">[VERIFIED as published estimate]</span></td><td>Book online; physical studio.</td></tr>
                <tr><td>Alyse Baker Artistry — listing on theweddingsecret.co.uk</td><td>Not found <span className="tag">[UNKNOWN]</span></td><td>Wedding hair &amp; makeup; CTA <span className="tag">[UNKNOWN]</span></td><td>Trial £90, wedding day £155, incl. lashes, airbrush and touch-up kit <span className="tag">[VERIFIED: listing]</span></td><td>Specific inclusions published; several detailed client reviews.</td></tr>
                <tr><td>Kat Sykes Hair &amp; Makeup</td><td>Not found <span className="tag">[UNKNOWN]</span></td><td>Natural, understated bridal makeup; trials &amp; consultations <span className="tag">[VERIFIED: hitched.co.uk article]</span></td><td>From £750 <span className="tag">[VERIFIED: hitched.co.uk article]</span></td><td>Clearly defined natural look position.</td></tr>
              </tbody>
            </table>
            <h4>Complaints &amp; praise found in public review material</h4>
            <p><span className="tag">[UNKNOWN]</span>: verified 1–3 star reviews for these specific London businesses could not be retrieved. The repeated pain points below come from public, market-level bride discussions and news reporting, and are used as market themes only — not attributed to any named competitor or to Alex: no-shows and late arrivals, unanswered calls/messages, and surprise add-ons such as travel, gratuity and card fees. <span className="src">https://www.reddit.com/r/wedding/comments/1lowxab/ · https://www.newschannel5.com/news/newschannel-5-investigates/brides-say-make-up-artist-ruined-their-wedding-day-by-failing-to-show-up · https://www.reddit.com/r/BadMUAs/comments/1b33gkl/</span> <span className="tag">[VERIFIED: public discussions exist; INFERRED: themes apply to this market]</span></p>
            <p>Recurring 5-star language in London bridal reviews: “listened”, “calm presence”, “made me feel at ease”, “lasted all day”, “responsive” and “on time”. <span className="src">https://www.wunderlustlondon.co.uk/best-wedding-makeup-artists-london/ · https://www.hitched.co.uk/wedding-planning/beauty/bridal-makeup-artists-london/ · https://www.veritymakeup.com/bridalmakeup</span> <span className="tag">[VERIFIED: quoted reviews on those pages]</span></p>

            <h3>Stage 3 · Gaps &amp; positioning</h3>
            <h4>Weaknesses, ranked bluntly</h4>
            <ol>
              <li>No public proof on the page — no ratings, no client quotes, empty testimonials section.</li>
              <li>No direct phone or fast booking route; the enquiry form barely asks anything.</li>
              <li>Biography-first headline with no outcome and no local search phrase in the hero.</li>
              <li>Prices exist but are hidden one click away; competitors publish tiered packages on the page.</li>
              <li>No Google Business Profile link, address or hours supplied, so local trust and rich results are limited.</li>
            </ol>
            <p>These are <span className="tag">[INFERRED]</span> from the audited pages and competitor material.</p>
            <h4>Unclaimed position</h4>
            <p>“You know the total and the plan before you pay” — none of the reviewed competitors published a plain promise of a written quote covering travel, minimum spend and extra artists, while the review themes show those are exactly the worries clients raise. <span className="tag">[INFERRED: gap in reviewed pages]</span></p>
            <h4>Recommended positioning statement</h4>
            <p><strong>A calm, trial-led bridal makeup service in London &amp; Essex, backed by 13+ years of wedding and fashion work — with the quote and the look agreed before you commit.</strong> <span className="tag">[INFERRED: synthesis of verified site facts and review themes]</span></p>
            <h4>Core offer</h4>
            <p><strong>Bridal trial + wedding day from £250, with an itemised quote that states travel, minimum spend and additional artist fees before booking.</strong> The £250 is verified; the itemised-quote promise is a proposed service standard requiring owner approval. <span className="tag">[VERIFIED price: /pricing; INFERRED promise]</span></p>
            <h4>Conversion actions</h4>
            <p>Primary: “Check my date” three-field enquiry (name, email, date), opening a prepared email. Secondary: email Alex directly. No click-to-call is included because no phone number was found. <span className="tag">[INFERRED: suitable for an appointment-led service; traffic source was not provided]</span></p>

            <h3>Stage 5 · Deliverables</h3>
            <h4>Pre-launch checklist — every placeholder</h4>
            <ul>
              <li>Phone number (hero click-to-call, sticky bar, footer, JSON-LD).</li>
              <li>Three real attributed reviews with source platform and date, plus written permission where needed.</li>
              <li>Real star rating and review count, only if the public profile exists.</li>
              <li>Postal address or service-area wording to match the Google Business Profile exactly.</li>
              <li>Opening hours and response-time expectation.</li>
              <li>Approved guarantee / cancellation / reschedule terms — or remove that block.</li>
              <li>Confirm the hair-service answer in FAQ; confirm whether the “itemised quote” promise can be kept.</li>
              <li>Add LocalBusiness telephone/address/hours once verified; keep schema otherwise as-is.</li>
              <li>Replace “13+ years” if the owner wants it aligned with the older “10+ years” index copy.</li>
            </ul>
            <h4>A/B tests, ranked by expected impact</h4>
            <ol>
              <li><strong>Hero headline:</strong> outcome-led (“Walk into your wedding morning calm…”) vs credential-led (“Bridal makeup in London by a MAC PRO Team Artist”). Measure enquiry starts.</li>
              <li><strong>Price visibility:</strong> “From £250 incl. preview” in hero vs no price in hero. Measure qualified enquiry rate, not just clicks.</li>
              <li><strong>Proof order:</strong> real reviews directly under hero vs credits and experience list. Measure scroll-to-form and form submits.</li>
            </ol>
            <h4>Tracking plan</h4>
            <p>Events already wired into the page: <code>cta_click</code> (header, hero, sticky), <code>email_click</code> (hero, sticky), <code>form_submit</code>. Add when the assets exist: <code>call_click</code>, <code>booking_complete</code>. Keep a weekly count of enquiries, quotes sent and bookings by traffic source. Benchmark: a 2–5% enquiry conversion rate for a local appointment service landing page is an <span className="tag">[ESTIMATE]</span>, not a sourced industry figure — replace it with your own baseline after 30 days.</p>
          </aside>
        </>
      )}
    </>
  );
}

export default App;
