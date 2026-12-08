let AC;
let master;
let nbuf;
let muted = false;

function initAudio() {
   if (AC) {
    AC.resume();
    return;
   }
}