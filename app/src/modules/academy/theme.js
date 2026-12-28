// The Academy's own palette, scoped to .pa so no other door is touched. It is
// dark by design. Playfair Display is the self-hosted face the Properties door ships.
export const ACADEMY_CSS = `
@font-face{font-family:"Playfair Display";font-style:normal;font-weight:700;font-display:swap;src:url(/properties/fonts/playfair-display-700-latin.woff2) format("woff2")}
@font-face{font-family:"Playfair Display";font-style:normal;font-weight:800;font-display:swap;src:url(/properties/fonts/playfair-display-800-latin.woff2) format("woff2")}
.pa{--bg:#0B0B0C;--bg2:#141416;--card:#19191C;--line:#3A3222;--gold:#D4AF57;--gold2:#F0D489;--ivory:#F5EFE0;--cream:#CFC7B2;--red:#C40F16;--red2:#9E0B11;
  --serif:"Playfair Display",Georgia,"Times New Roman",serif;--sans:"DM Sans",-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
  background:var(--bg);color:var(--ivory);font-family:var(--sans);line-height:1.6;min-height:100vh;overflow-x:clip;color-scheme:dark}
.pa *{box-sizing:border-box}
:where(.pa) :where(h1,h2,h3,h4){font-family:var(--serif);line-height:1.15;margin:0;overflow-wrap:break-word}
:where(.pa) p{margin:0}
:where(.pa) a{color:inherit}
.pa :focus-visible{outline:3px solid var(--gold2);outline-offset:3px}
.pa-wrap{width:100%;max-width:74rem;margin:0 auto;padding:0 clamp(1rem,4vw,2rem)}
.pa-skip{position:absolute;left:-999rem}.pa-skip:focus{left:1rem;top:1rem;z-index:50;background:var(--bg2);padding:.75rem 1rem}
.pa-ribbon{background:#2A2210;color:var(--gold2);font-size:.8125rem;text-align:center;padding:.45rem 1rem;border-bottom:1px solid var(--line)}
.pa-head{position:sticky;top:0;z-index:20;background:rgba(11,11,12,.96);border-bottom:1px solid var(--line)}
.pa-head-row{display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:4.5rem}
.pa-logo{display:flex;align-items:center;gap:.6rem;text-decoration:none}
.pa-logo svg{width:2.75rem;height:auto;flex:none}
.pa-logo b{display:block;font-family:var(--serif);font-size:1.125rem;line-height:1.1;white-space:nowrap}
.pa-logo b i{font-style:normal;color:#FF4A4F}
.pa-logo small{display:block;color:var(--gold);letter-spacing:.34em;font-size:.6875rem}
.pa-nav{display:none;align-items:center;gap:1.1rem;font-size:.9rem}
.pa-nav a{text-decoration:none;color:var(--cream);padding:.6rem 0;border-bottom:2px solid transparent;white-space:nowrap}
.pa-nav a:hover,.pa-nav a[aria-current="page"]{color:var(--ivory);border-bottom-color:var(--gold)}
.pa-back{font-size:.75rem;opacity:.85}
.pa-burger{display:inline-flex;align-items:center;gap:.5rem;min-height:2.75rem;min-width:2.75rem;padding:0 .9rem;border:1px solid var(--line);background:none;color:var(--ivory);font:inherit;border-radius:.25rem;cursor:pointer}
.pa-drawer{border-top:1px solid var(--line);padding:.5rem 0 1rem;display:grid}
.pa-drawer a{display:flex;align-items:center;min-height:3rem;text-decoration:none;border-bottom:1px solid rgba(212,175,87,.16)}
@media (min-width:72rem){.pa-nav{display:flex}.pa-burger,.pa-drawer{display:none}}
.pa-btn{display:inline-flex;align-items:center;justify-content:center;min-height:3rem;padding:.7rem 1.5rem;border-radius:.25rem;border:1px solid var(--gold);text-decoration:none;font-weight:600;font-size:.9375rem;letter-spacing:.02em;text-align:center;cursor:pointer;transition:transform .2s,background-color .2s;font-family:var(--sans)}
.pa-btn:hover{transform:translateY(-2px)}
.pa .pa-btn-red{background:var(--red);color:#FFF8EC}.pa .pa-btn-red:hover{background:var(--red2)}
.pa .pa-btn-line{background:transparent;color:var(--gold2)}.pa .pa-btn-line:hover{background:rgba(212,175,87,.12)}
.pa-nav .pa-btn{min-height:2.5rem;padding:.4rem 1rem;border-bottom-width:1px;color:#FFF8EC}
.pa-row{display:flex;flex-wrap:wrap;gap:.9rem}
.pa-center{text-align:center}.pa-center .pa-row{justify-content:center}
.pa-sec{padding:clamp(3.5rem,8vw,6.5rem) 0;position:relative}
.pa-alt{background:var(--bg2);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.pa-eyebrow{color:var(--gold);letter-spacing:.3em;text-transform:uppercase;font-size:.75rem;font-weight:600;margin-bottom:.9rem}
.pa-h2{font-size:clamp(1.75rem,4.2vw,2.75rem)}
.pa-rule{width:5rem;height:2px;background:linear-gradient(90deg,var(--gold),var(--gold2),var(--gold));margin:1.1rem 0 1.4rem}
.pa-center .pa-rule{margin-inline:auto}
.pa-lead{color:var(--cream);font-size:clamp(1rem,1.5vw,1.15rem);max-width:46rem}
.pa-center .pa-lead{margin-inline:auto}
.pa-hero{position:relative;overflow:hidden;padding:clamp(4rem,11vw,8.5rem) 0;background:radial-gradient(80% 70% at 50% 0%,#26211A 0%,var(--bg) 70%)}
.pa-hero .pa-wrap{position:relative;z-index:1}
.pa-hero h1{font-size:clamp(2.25rem,7.2vw,5rem);letter-spacing:-.01em;text-wrap:balance}
.pa-hero h1 span{display:block;color:var(--gold2)}
.pa-hero-over{color:var(--ivory);letter-spacing:.42em;font-size:clamp(.75rem,1.8vw,1rem);margin-bottom:1.25rem}
.pa-tag{font-family:var(--serif);color:var(--gold);font-size:clamp(1.05rem,2.2vw,1.5rem);margin:1.25rem auto 1rem;max-width:40rem}
.pa-arch{position:absolute;left:0;right:0;bottom:0;width:100%;height:58%;color:var(--gold);opacity:.16;pointer-events:none}
.pa-frame{border:1px solid var(--line);outline:1px solid rgba(212,175,87,.18);outline-offset:5px}
.pa-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:var(--line);border:1px solid var(--line)}
@media (min-width:40rem){.pa-stats{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (min-width:72rem){.pa-stats{grid-template-columns:repeat(6,minmax(0,1fr))}}
.pa-stat{background:var(--bg2);padding:1.4rem .8rem;text-align:center;font-size:.8125rem;color:var(--cream)}
.pa-stat strong{display:flex;justify-content:center;align-items:center;height:2.75rem;font-family:var(--serif);font-size:2.25rem;color:var(--gold2);margin-bottom:.4rem}
.pa-stat svg{width:2rem;height:2rem}
.pa-stat em{display:block;font-size:.6875rem;color:var(--gold);font-style:normal;margin-top:.3rem}
.pa-grid{display:grid;gap:1.5rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));margin-top:2.5rem}
.pa-grid-tight{grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:1rem}
.pa-card{background:var(--card);border:1px solid var(--line);border-radius:.375rem;padding:1.4rem;display:flex;flex-direction:column;gap:.7rem;transition:transform .25s,border-color .25s;min-width:0}
.pa-card:hover{transform:translateY(-4px);border-color:var(--accent,var(--gold))}
.pa-course{padding:0;overflow:hidden;border-top:3px solid var(--accent)}
.pa-course-art{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;padding:1.1rem 1.4rem 0;color:var(--accent);background:linear-gradient(180deg,rgba(255,255,255,.05),transparent)}
.pa-course-art svg{width:6.5rem;height:4.5rem;flex:none}
.pa-course-no{font-family:var(--serif);font-size:.8125rem;letter-spacing:.24em}
.pa-course-body{display:flex;flex-direction:column;gap:.7rem;padding:1.1rem 1.4rem 1.4rem;flex:1}
.pa-price{font-family:var(--serif);font-size:2rem;color:var(--gold2);line-height:1.1}
.pa-price small{display:block;font-family:var(--sans);font-size:.75rem;color:var(--cream)}
.pa-muted{color:var(--cream);font-size:.9375rem}
.pa-list{margin:0;padding:0;list-style:none;font-size:.9rem;color:var(--cream)}
.pa-list li{position:relative;padding:.2rem 0 .2rem 1.25rem}
.pa-list li::before{content:"";position:absolute;left:.1rem;top:.82rem;width:.4rem;height:.4rem;transform:rotate(45deg);background:var(--accent,var(--gold))}
.pa-push{margin-top:auto}
.pa-feature{border:2px solid var(--gold);border-radius:.5rem;background:radial-gradient(90% 100% at 50% 0%,#2C2415,#121212 70%);padding:clamp(1.5rem,4vw,3rem);box-shadow:0 0 3.5rem rgba(212,175,87,.16)}
.pa-cols{display:grid;gap:2rem}
@media (min-width:52rem){.pa-cols{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:3rem}.pa-cols-wide{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}}
.pa-was{color:var(--cream);text-decoration:line-through}
.pa-badge{display:inline-block;align-self:flex-start;border:1px solid var(--line);color:var(--gold2);border-radius:99rem;padding:.1rem .7rem;font-size:.6875rem;letter-spacing:.08em;text-transform:uppercase}
.pa-cover{aspect-ratio:3/4;width:min(100%,11rem);margin:0 auto .5rem;border:1px solid var(--gold);box-shadow:.6rem .6rem 0 #050505;background:linear-gradient(150deg,#1F1B14,#0B0B0C);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:.9rem;gap:.5rem}
.pa-cover b{font-family:var(--serif);font-size:1rem;line-height:1.2}
.pa-cover span{font-size:.625rem;letter-spacing:.2em;text-transform:uppercase;color:var(--gold)}
.pa details{border-bottom:1px solid var(--line)}
.pa summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:1rem;min-height:3.5rem;padding:.75rem 0;font-family:var(--serif);font-size:1.05rem}
.pa summary::after{content:"+";color:var(--gold);font-size:1.4rem}
.pa details[open]>summary::after{content:"–"}
.pa summary::-webkit-details-marker{display:none}
.pa details>div{padding:0 0 1.25rem}
.pa-bar{height:.5rem;border-radius:99rem;background:#2B2B2F;overflow:hidden}
.pa-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),var(--gold2))}
.pa-demo{border:1px dashed var(--gold);background:rgba(212,175,87,.08);color:var(--gold2);padding:.8rem 1rem;border-radius:.25rem;font-size:.875rem}
.pa-kpi{font-family:var(--serif);font-size:1.75rem;color:var(--gold2)}
.pa-foot{background:#070708;border-top:2px solid var(--gold);padding:3rem 0 2rem;font-size:.875rem;color:var(--cream)}
.pa-foot ul{list-style:none;padding:0;margin:1.5rem 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));gap:0 1rem}
.pa-foot li a{display:inline-flex;align-items:center;min-height:2.75rem;text-decoration:none}
.pa-foot li a:hover{color:var(--gold2)}
.pa-formbox{max-width:28rem;margin:2rem auto 0;display:flex;flex-direction:column;gap:1rem}
.pa-form{display:flex;flex-direction:column;gap:1rem}
.pa-field{display:flex;flex-direction:column;gap:.35rem;font-size:.875rem;color:var(--cream)}
.pa-field textarea{padding:.6rem .8rem;border-radius:.25rem;border:1px solid var(--line);background:var(--bg2);color:inherit;font:inherit;font-size:1rem;width:100%}
.pa-tablewrap{overflow-x:auto;margin:1rem 0}
.pa-table{width:100%;border-collapse:collapse;font-size:.95rem}
.pa-table th,.pa-table td{border:1px solid var(--gold);padding:.45rem .55rem;text-align:left;vertical-align:top;overflow-wrap:anywhere}
.pa-table th{background:var(--bg2)}
.pa-table .pa-blank{width:100%;min-width:4.5rem;margin:0}
.pa-blank{display:inline-block;min-height:2.5rem;width:12rem;max-width:100%;margin:.15rem .25rem;padding:.3rem .5rem;border:0;border-bottom:2px solid var(--gold);background:var(--bg2);color:inherit;font:inherit}
.pa-field select{min-height:3rem;padding:.6rem .8rem;border-radius:.25rem;border:1px solid var(--line);background:var(--bg2);color:inherit;font:inherit;font-size:1rem;width:100%}
.pa-field input{min-height:3rem;padding:.6rem .8rem;border-radius:.25rem;border:1px solid var(--line);background:var(--bg2);color:inherit;font:inherit;font-size:1rem;min-width:0}
.pa-field input:focus,.pa-check input:focus{outline:2px solid var(--gold);outline-offset:2px}
.pa-check{display:flex;align-items:center;gap:.75rem;min-height:2.75rem;font-size:.9rem;color:var(--cream)}
.pa-check input{width:1.25rem;height:1.25rem;flex:none}
.pa-form button:disabled{opacity:.55;cursor:not-allowed}
.pa-said{min-height:1.25rem;margin:0;color:var(--gold2);font-size:.9rem}
.pa-said-no{color:#FF9A9A}
.pa-rise{animation:pa-rise .7s ease both}
@keyframes pa-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pa *{animation:none!important;transition:none!important}}
.pa-banner{display:block;border:2px solid var(--gold);border-radius:.75rem;overflow:hidden;background:#0B0B0C;text-decoration:none}
.pa-banner img{display:block;width:100%;height:auto}
.pa-banner-small{display:block;padding:1.5rem 1.1rem;text-align:center}
.pa-banner-small .pa-logo{justify-content:center;margin-bottom:1rem}
@media (min-width:48rem){.pa-banner-small{display:none}}
@media (max-width:47.999rem){.pa-banner>img{display:none}}
`;
