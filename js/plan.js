// One apartment plan, in metres, shared by the 3D floor, the drawn plan, the mini-map and the 360 rooms.
// u runs from the outer side wall inwards, v from the window wall towards the corridor.
export const WALLS = [
  [0,0,12,0,.2,[[.5,4.7,0],[5.9,8.1,.45],[9.4,11.4,.45]]], [0,0,0,9,.2,[[1.2,3.4,.45],[7.2,8.4,1.1]]], [0,9,12,9,.2,[[3.8,4.8,0,'d']]], [12,0,12,9,.2,[[6.4,8.2,.7]]],
  [5.2,0,5.2,9,.12,[[4.26,5.34,0,'o']]], [0,6.4,3.2,6.4,.12,[[1,2.9,0,'o']]], [3.2,6.4,3.2,9,.12,[]], [5.2,4.2,12,4.2,.12,[[7.6,8.5,0,'d'],[9.2,10.1,0,'d']]], [5.2,5.4,12,5.4,.12,[[6,6.85,0,'d'],[8.4,9.3,0,'d']]], [8.8,0,8.8,4.2,.12,[]], [7.6,5.4,7.6,9,.12,[]] ];
export const ROOMS = [
  { id:'living', name:'Living room', at:[2.75,2.95], c:[2.5,2.2], size:[5.2,6.4], look:20, to:['dining','kitchen','balcony'] },
  { id:'dining', name:'Dining', at:[4.15,5.3], c:[2.6,5.45], size:[5.2,2.2], look:-115, to:['living','kitchen','study','bedroom'] },
  { id:'kitchen', name:'Kitchen', at:[1.95,7.45], c:[1.6,7.7], size:[3.2,2.6], look:-20, to:['dining','living'] },
  { id:'bedroom', name:'Main bedroom', at:[7.75,.95], c:[7,2.1], size:[3.6,4.2], look:-40, to:['bath','dining'] },
  { id:'study', name:'Study', at:[10.7,7], c:[9.8,7.2], size:[4.4,3.6], look:-30, to:['bedroom','dining'] },
  { id:'bath', name:'Bathroom', at:[6.45,6.35], c:[6.4,7.2], size:[2.4,3.6], look:-35, to:['bedroom','dining'] },
  { id:'balcony', name:'Balcony', at:[2.1,-1], c:[2.6,-.95], size:[5.2,1.8], look:195, to:['living'] } ];
export const BED2 = { name:'Bedroom 2', c:[10.4,3.2], size:[3.2,4.2] };
export const SQFT = Math.round(108*10.7639), BALC = Math.round(9.36*10.7639);
// furniture as [material, u0, v0, u1, v1, height, base]
export const FURN = [ ['rug',.55,1,3.75,3.9,.03,0],['teal',.85,3.72,3.6,4.67,.42,0],['teal',.85,4.5,3.6,4.67,.78,0],['teal',.85,3.72,1.02,4.67,.6,0],['teal',3.43,3.72,3.6,4.67,.6,0],['white',1.65,2.05,2.55,2.95,.36,0],['oak',4.72,1.05,5.06,3.8,.5,0],['sand',3.75,2,4.5,2.75,.45,0],
  ['oak',1.7,5.03,3.4,5.87,.75,0],['dark',1.85,4.75,2.2,5.02,.45,0],['dark',2.8,4.75,3.15,5.02,.45,0],['dark',1.8,5.9,2.15,6.2,.45,0],['dark',2.4,5.9,2.75,6.2,.45,0],['dark',3,5.9,3.35,6.2,.45,0],
  ['dark',.1,6.5,.7,8.9,.88,0],['dark',.7,8.3,2.35,8.9,.88,0],['white',2.4,8.25,3.12,8.9,2.1,0],['oak',4.86,6.7,5.13,7.75,.74,0],
  ['rug',5.9,.6,8.5,3.75,.02,0],['white',5.4,1.18,7.46,3.02,.58,0],['teal',6.85,1.15,7.5,3.05,.63,0],['oak',5.26,.75,5.4,3.45,1.1,0],['white',5.3,3.6,7.4,4.13,2.3,0],['oak',8.35,1,8.74,3.4,.72,0],
  ['white',9,1.1,11,2.5,.55,0],['sand',9.7,1.08,11.02,2.52,.6,0],['teal',8.86,1,8.98,2.6,1,0],['oak',11.4,1,11.88,2.6,.75,0],
  ['oak',7.7,8.35,10.4,8.9,.75,0],['white',8,5.55,10.1,6.35,.44,0],['sand',8.3,6.7,10.6,8.2,.02,0],['teal',8.8,7.85,9.2,8.25,.48,0],
  ['white',5.27,6.3,5.75,7.7,.85,0],['white',6.95,6.5,7.5,6.9,.45,0],['teal',6,6.4,6.7,7.4,.03,0] ];
export function planSVG(o={}) {
  const k = 40, X = u => u*k+20, Y = v => (9-v)*k+20; let s = '';
  const R = (u0,v0,u1,v1,c,x='') => `<rect x="${X(Math.min(u0,u1)).toFixed(1)}" y="${Y(Math.max(v0,v1)).toFixed(1)}" width="${(Math.abs(u1-u0)*k).toFixed(1)}" height="${(Math.abs(v1-v0)*k).toFixed(1)}" ${c?`fill="${c}"`:''} ${x}/>`;
  s += R(0,0,12,9,'#fff') + R(0,-1.8,5.2,0,'#e4efec'); const col = { rug:'#eef3f1', teal:'#9cc8c5', white:'#fff', oak:'#e6d3b8', sand:'#efe3cd', dark:'#8fb0b1' };
  for (const [m,a,b,c,d] of FURN) s += R(a,b,c,d,col[m],'stroke="#7f9799" stroke-width="1.4" rx="3"');
  for (const [a,b,c,d,t,ops] of WALLS) { const h = b === d; let p = h ? a : b; const e = h ? c : d, w = (q,r,x) => h ? R(q-(q===a?t/2:0),b-t/2,r+(r===c?t/2:0),b+t/2,x) : R(a-t/2,q,a+t/2,r,x);
    for (const [q,r,z,kind] of ops) { s += w(p,q,'#0a2a2e'); if (!kind) s += (h ? R(q,b-.05,r,b+.05,'#6fb9b6') : R(a-.05,q,a+.05,r,'#6fb9b6')); if (kind === 'd' && h) { const L = r-q, up = b === 9 ? -1 : (b === 5.4 ? 1 : -1); s += `<path d="M${X(q)} ${Y(b)}V${Y(b+up*L)}A${L*k} ${L*k} 0 0 ${up>0?1:0} ${X(r)} ${Y(b)}" fill="none" stroke="#7f9799" stroke-width="1.4"/>`; } p = r; } s += w(p,e,'#0a2a2e'); }
  s += `<path d="M${X(0)} ${Y(0)}V${Y(-1.8)}H${X(5.2)}V${Y(0)}" fill="none" stroke="#0a2a2e" stroke-width="3"/>`;
  const [fx,fy] = o.flip || [1,1], P = (u, v) => [fx>0 ? X(u) : 520-X(u), fy>0 ? Y(v) : 480-Y(v)];
  return `<svg viewBox="0 0 520 480" role="img" aria-label="Floor plan of the apartment"><g transform="matrix(${fx} 0 0 ${fy} ${fx>0?0:520} ${fy>0?0:480})">${s}</g>${o.extra ? o.extra(P, k) : ''}</svg>`;
}
