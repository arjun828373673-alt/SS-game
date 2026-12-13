const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function randPos(minR, maxR) {
    const a = Math.random() * Math.PI * 2, r = minR + Math.random() * (maxR - minR);
    return [Math.cos(a) * r, Math.sin(a) * r];
}