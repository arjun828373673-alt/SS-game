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
    }, 1800);
}

function spawnWave() {
    wave++
    $("wave").textContent = wave;

    showToast(`WAVE ${wave}`);
    sfx.wave();

    const count = 3 + wave * 2;
    for (let i = 0; i < count; i++) {
        const enemy = makeSoldier(TERRORIST_PALETTE, true);
        const [x, z] = randPos(35, 50);
        enemy.position.set(player.pos.x + x, 0, player.pos.z + z);

        const meshes = [];
        enemy.traverse((o) => {
            if (o.isMesh) meshes.push(o);
        });

        enemy.userData = {
            enemy: true,
            hp: 100,
            cd: 1 + Math.random() * 2,
            speed: 2 + Math.random() * 1.5 + wave * 0.1,
            side: Math.random()
        };
    }
}