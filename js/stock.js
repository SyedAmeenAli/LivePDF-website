// Homes in the sample. Invented, but the same list drives the live viewer and the PDF.
export const TOWERS = { A:{ at:[-25,16], floors:22 }, B:{ at:[25,16], floors:18 } };
export const CORNERS = { 1:[-1,-1,'South-west'], 2:[1,-1,'South-east'], 3:[1,1,'North-east'], 4:[-1,1,'North-west'] };
export const BASE = 4.6, FH = 3.2;
function rng(seed){ return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed>>>15, 1|seed); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; }; }
export const homes = new Map(); const r = rng(412);
for (const t in TOWERS) for (let f = 1; f <= TOWERS[t].floors; f++) for (let h = 1; h <= 4; h++) {
  const q = r(), id = `${t}-${String(f).padStart(2,'0')}0${h}`, keep = f === 12;
  homes.set(id, { id, tower:t, floor:f, home:h, facing:CORNERS[h][2], status: keep ? ['available','sold','reserved','available'][h-1] : q < .44 ? 'available' : q < .56 ? 'reserved' : 'sold' });
}
export const LABEL = { available:'Available', reserved:'Reserved', sold:'Sold' };
export const idOf = (t, f, h) => `${t}-${String(f).padStart(2,'0')}0${h}`;
export const count = (t, s) => [...homes.values()].filter(h => (!t || h.tower === t) && h.status === s).length;
