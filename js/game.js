let fpp = true;
let running = false;
let score = 0;
let kills = 0;
let wave = 0;
let enemies = [];
let dead = [];
let sparks = [];
const keys = {};

const raycaster = new THREE.Raycaster();
const losRaycaster = new THREE.Raycaster();
const sparkGeo = new THREE.BoxGeometry(0.06, 0.06, 0.06);
const sparkMat = new THREE.MeshBasicMaterial({color: 0xffc66});

const getTargets = () => solids.concat(...enemies.map((e) => e.user.Data.meshes));

function showToast(text) {
    const el = $("toast");
    el.textContent = text;
    el.style.opacity = 1;
    setTimeout(() => {
        el.style.opacity = 0;
    })
}