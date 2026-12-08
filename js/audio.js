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
AC = new AudioCtx();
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

