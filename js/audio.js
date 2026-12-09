let AC;
let master;
let nbuf;
let muted = false;

function initAudio() {
   if (AC) {
    AC.resume();
    return;
   }


AC = new (window.AudioContext || window["webkitAudioContext"]);
master = AC.createGain();
master.gain.value = 0.7;
master.connect(AC.destination);
 
nbuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
const data = nbuf.getChannelData(0);
for (let i = 0; i < data.length; i++) {
   data[i] = Math.random() * 2 - 1;
}

const wind = AC.createBufferSource();
wind.buffer = nbuf;
wind.loop = true;

const filter = AC.createBufferFilter();
filter.type = "lowpass";
filter.frequency.value = 350;

const gain = AC.createGain();
gain.gain.value = 0.06;

wind.connect(filter);
filter.connect(gain);
gain.connect(master);
wind.start();
}

function noise(dur, type, freq, vol, delay = 0) {
    if (!AC) return;
    const t = AC.currentTime + delay;
    const src = AC.createBufferSource();
    src.buffer = nbuf;


const filter = AC.createBiquadFilter();
filter.type = type;
filter.frequency.value = freq;

const gain = AC.createGain();
gain.gain.setValueAtTime(vol, t);
gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

src.connect(filter);
filter.connect(gain);
gain.connect(master);
src.start(t, Math.random(), dur);
}

function tone(f0, f1, dur, vol, type, delay = 0) {
    if (!AC) return;
    const t = AC.currentTime + delay;
    const osc = AC.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.linearRampToValueAtTime(f1, t + dur);

const gain = AC.createGain();
gain.gain.setValueAtTime(vol, t);
gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

osc.connect(gain);
gain.connect(master);
osc.start(t);
osc.stop(t + dur);
}

const sfx = {
    shot(v = 1) {
        noise(0.25, "lowpass", 2500, 0.9 * v);
        noise(0.07, "highpass", 3500, 0.35 *v);
        tone(150, 40, 0.15, "sine", 0.8 * v);
    },
    empty() {
        noise(0.3, "highpass", 3000, 0.3);
    },
    reload() {
        noise(o.o5, "bandpass", 2000, 0.5);
        noise(0.06, "bandpass", 1200, 0.5, 0.8);
        noise(0.04, "highpass", 3000, 0.5, 1.35);
    },
    hit() {
        tone(1300, 900, 0.05, "square", 0.12);
    },
    head() {
        tone(1900, 1500, 0.05, "square", 0.12);
    },
    
}