import { Turn, reduced } from './turn.js';
import { court } from './court.js';
import { reader } from './reader.js';
import { pump, sofa, hall } from './things.js';
import { planSVG } from './plan.js';
const CONTACT_EMAIL = ''; // add the address enquiries should go to
const $ = s => document.querySelector(s), PDF = 'pdf/tamarind-court-livepdf.pdf', TAP = 'pdf/tamarind-court-tap.pdf', W = window.livepdf = {};
// ---- hero: the same page as the PDF you send and as the one you get
const doc = $('#herodoc'); $('#oldplan').innerHTML = planSVG(); const heroT = new Turn($('#herocanvas'), { set:'low', at:49, focus:[.5,.6] });
const flip = live => { doc.dataset.state = live ? 'live' : 'flat'; for (const b of doc.querySelectorAll('.sw2 button')) b.setAttribute('aria-pressed', (b.dataset.v === 'live') === live); $('#herolive').inert = !live; $('#heroflat').inert = live; if (live && !reduced) heroT.nudge(5); };
doc.querySelector('.sw2').addEventListener('click', e => { const b = e.target.closest('button'); if (b) flip(b.dataset.v === 'live'); });
if (reduced) flip(true); else { flip(false); setTimeout(() => { if (doc.dataset.state === 'flat' && !W.touched) { flip(true); heroT.to(56, 2600); } }, 1500); } doc.addEventListener('pointerdown', () => W.touched = 1, { once:true });
// ---- the real file
const info = await fetch('pdf/index.json').then(r => r.json()); for (const e of document.querySelectorAll('[data-mb]')) e.textContent = `${Math.round(info.mb)} MB`; for (const e of document.querySelectorAll('[data-pages]')) e.textContent = info.pages; for (const e of document.querySelectorAll('[data-links]')) e.textContent = info.links.toLocaleString('en');
const size = await fetch('pdf/tamarind-court-livepdf.json').then(r => r.json()); for (const e of document.querySelectorAll('[data-dmb]')) e.textContent = `${Math.round(size.mb)} MB`;
W.pdf = reader($('#reader'), TAP, info); $('#pdftry').addEventListener('click', e => { const b = e.target.closest('button'); if (b) W.pdf.go(b.dataset.k); });
// the interactive file runs in the PDF reader built into Edge and Chrome on a computer; everyone else starts with the tap version
const ua = navigator.userAgent, phone = navigator.userAgentData?.mobile ?? /Android|iPhone|iPad/i.test(ua), small = phone || !matchMedia('(any-hover:hover)').matches || innerWidth < 700, named = (navigator.userAgentData?.brands || []).some(b => !/^Chromium$|Not.*Brand/i.test(b.brand)), runs = !phone && named && !!navigator.pdfViewerEnabled; // browsers built into other apps show a PDF but do not run its scripts
const SAY = $('#pdfsay').textContent, pickv = w => { $('#vdesk').hidden = w !== 'desk'; $('#vtap').hidden = w !== 'tap'; $('#pdfsay').textContent = w === 'tap' ? 'The sample below is the PDF itself, page by page. Tap a tower, a floor or a door and it opens the page that shows it.' : SAY; for (const b of document.querySelectorAll('#which button')) b.setAttribute('aria-pressed', b.dataset.w === w); };
$('#which').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickv(b.dataset.w); }); if (small) pickv('tap'); W.runs = runs; W.pickv = pickv;
if (small) { const a = $('#herodl'); a.href = TAP; a.querySelector('span').textContent = `${Math.round(info.mb)} MB`; } else $('#herodl span').textContent = `${Math.round(size.mb)} MB`;
// Edge spends the first click inside an embedded PDF on giving it focus, so there the file opens in its own tab, where every click counts
const tab = / Edg\//.test(ua); if (runs && tab) { $('#openpdf').textContent = 'Open the PDF'; }
$('#openpdf').addEventListener('click', () => { if (runs && tab) { open(PDF+'#view=Fit', '_blank', 'noopener'); return; } const s = $('#deskpdf .sheet'); if (!runs) { const p = document.createElement('p'); p.className = 'rstat'; p.textContent = phone ? 'Phones cannot run this version. Choose “On a phone” above, or open this page on a computer.' : 'This browser shows PDFs but does not run them, so nothing would move. Download the file and open it in Edge or Chrome.'; $('#openpdf').replaceWith(p); return; } const f = document.createElement('iframe'); f.title = 'The interactive sample PDF'; f.src = PDF+'#toolbar=0&navpanes=0&view=Fit'; s.classList.add('open'); s.replaceChildren(f); $('#deskpdf').scrollIntoView({ behavior:reduced ? 'auto' : 'smooth', block:'start' }); f.focus({ preventScroll:true }); });
// ---- live samples
W.court = court($('#court')); W.pump = pump($('#pump')); W.sofa = sofa($('#sofa')); W.hall = hall($('#hall')); W.hero = heroT; W.flip = flip;
$('#tries').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; W.court.go(b.dataset.go); $('#court').scrollIntoView({ behavior:reduced ? 'auto' : 'smooth', block:'start' }); });
const go = new URLSearchParams(location.search).get('go'); if (go) { W.court.go(go); $('#court').scrollIntoView(); }
// ---- brief
const form = $('#brief'), out = $('#briefout'); form.addEventListener('submit', e => { e.preventDefault(); const d = Object.fromEntries(new FormData(form)), t = `LivePDF brief\n\nWhat is in the PDF: ${d.what}\nWhat people should be able to do: ${d.does||'to discuss'}\nLink to the PDF: ${d.link||'to send'}\nWe also have: ${[...form.querySelectorAll('[name=have]:checked')].map(i => i.value).join(', ')||'only the PDF'}\nFrom: ${d.name}`; out.hidden = false; out.querySelector('pre').textContent = t; const m = out.querySelector('a'); m.hidden = !CONTACT_EMAIL; if (CONTACT_EMAIL) m.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('LivePDF brief')}&body=${encodeURIComponent(t)}`; out.scrollIntoView({ block:'nearest', behavior:reduced ? 'auto' : 'smooth' }); out.querySelector('button').focus({ preventScroll:true }); });
out.querySelector('button').addEventListener('click', async e => { const p = out.querySelector('pre'); try { await navigator.clipboard.writeText(p.textContent); e.target.textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents(p); getSelection().removeAllRanges(); getSelection().addRange(r); e.target.textContent = 'Selected, press Ctrl+C'; } setTimeout(() => e.target.textContent = 'Copy the brief', 2200); });
W.ready = true;
