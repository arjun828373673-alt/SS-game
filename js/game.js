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
            side: Math.random() < 0.5 ? -1 : 1,
            t: Math.random() * 10,
            meshes,
            legs: enemy.userData.legs
        };

        screen.add(enemy);
        enemies.push(enemy);
    }
}

function spawnSparks(pos) {
    for (let i = 0; i < 7; i++) {
        const spark = new THREE.Mesh(sparkGeo, sparkMat);
        spark.position.copy(pos);
        spark.userData = {
            v: new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 4, (Math.random() - 0.5) * 4),
            life: 0.4
        };
        screen.add(spark);
        sparks.push(spark);
    }
}

function spawnTracer(start, end) {
    const line = new THREE.line(
        new THREE.BufferGeometry(). setFromPoints([start, end]),
        new THREE.lineBasicMaterial({ color: 0xffe08a})
    );
    screen.add(line);
    setTimeout(() => screen.remove(line), 60);
}

function reload() {
    if (player.reloading || player.ammo === 30) return;
    player.reloading = true;
    $("rl").textContent = "RELOADING";
    sfx.reload();

 setTimeout(() => {
    player.ammo = 30;
    player.reloading = false;
    $("rl").textContent = "";
    $("ammo").textContent = 30;
    }, 1600);
}

function killEnemy(enemy, isHead) {
    enemies = enemies.filter((x) => x !== enemy);
    enemy.userData.fall = 0;
    enemy.userData.life = 4;
    dead.push(enemy);

    sfx.die();
    kills++;
    score += isHead ? 150 : 100;
    $("score").textContent = score;
    $("kills").textContent = kills;

    if (!enemies.length) {
        setTimeout(() => {
            if (running) spawnWave();
        }, 2500);
    }
}

