let fpp = true;
let running = false;
let score = 0;
let kills = 0;
let wave = 0;
let enemies = [];
let dead = [];
let sparks = [];
let nextWaveTimer = -1;
const keys = {};

const raycaster = new THREE.Raycaster();
const losRaycaster = new THREE.Raycaster();
const sparkGeo = new THREE.BoxGeometry(0.06, 0.06, 0.06);
const sparkMat = new THREE.MeshBasicMaterial({color: 0xffcc66});

const getTargets = () => solids.concat(...enemies.map((e) => e.userData.meshes));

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

        scene.add(enemy);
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
        scene.add(spark);
        sparks.push(spark);
    }
}

function spawnTracer(start, end) {
    const line = new THREE.Line(
        new THREE.BufferGeometry(). setFromPoints([start, end]),
        new THREE.LineBasicMaterial({ color: 0xffe08a})
    );
    scene.add(line);
    setTimeout(() => scene.remove(line), 60);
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

    if (!enemies.length) nextWaveTimer = 2.5;
}

function shoot() {
    const now = performance.now();
    if (!running || player.reloading || now - player.lastShot < 110) return;
    if (player.ammo <= 0) {
        sfx.empty();
        return reload();
    }

    player.lastShot = now;
    player.ammo--;
    $("ammo").textContent = player.ammo;
    player.recoil = Math.min(player.recoil + 0.03, 0.12);
    sfx.shot();

    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hit = raycaster.intersectObjects(getTargets(), false)[0];

    const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const origin = new THREE.Vector3(player.pos.x, 1.3, player.pos.z).addScaledVector(forward, 0.9);
    flash.position.copy(origin);
    flash.intensity = 3;

    const end = hit ? hit.point : raycaster.ray.at(80, new THREE.Vector3());
    spawnTracer(origin, end);

    if (hit) {
        spawnSparks(hit.point);
        let target = hit.object;
        while (target && !target.userData.enemy) target = target.parent;

        if (target) {
            const isHead = Boolean(hit.object.userData.head);
           target.userData.hp -= isHead ? 100 : 34;
           if (isHead) sfx.head();
           else sfx.hit();

           $("cross").classList.add("hit");
           setTimeout(() => $("cross").classList.remove("hit"), 90);

           if (target.userData.hp <= 0) killEnemy(target, isHead);
        }
    }

    if(player.ammo === 0) reload();
}

function hurtPlayer(dmg) {
    player.hp = Math.max(0, player.hp - dmg);
    $("hp").style.width = `${player.hp}%`;

    $("dmg").style.opacity =1;
    setTimeout(() => {
        $("dmg").style.opacity = 0;
    }, 150);

    sfx.hurt();
    if (player.hp <= 0) gameOver();
}

function canEnemySeePlayer(enemy, dist) {
    const from = new THREE.Vector3(enemy.position.x, 1.3, enemy.position.z);
    const dir = new THREE.Vector3(player.pos.x - from.x, 0, player.pos.z - from.z).normalize();
    losRaycaster.set(from, dir);
    losRaycaster.far = dist;
    return losRaycaster.intersectObjects(solids, false).length === 0;
}

function gameOver() {
    running = false;
    document.exitPointerLock();
    $("msg").innerHTML = `<b>Mission Failed</b><br>Score: ${score} &nbsp;|&nbsp; kills: ${kills} &nbsp;|&nbsp; Wave: ${wave}`;
    $("start").textContent = "TRY AGAIN";
    $("start").onclick = startNew;
    $("menu").style.display = "flex";
}

function startNew() {
    initAudio();
    [...enemies, ...dead].forEach((e) => scene.remove(e));
    enemies = [];
    dead = [];


 Object.assign(player, {
    hp: 100,
    ammo: 30,
    reloading: false,
    recoil: 0
   });
 player.pos.set(0, 0, 0,);

 score = 0;
 kills = 0;
 wave = 0;
 nextWaveTimer = -1;
  $("score").textContent = 0;
  $("kills").textContent = 0;
  $("hp").style.width = "100%";
  $("ammo").textContent = 30;
  $("rl").textContent = "";

 spawnWave();
 running = true;
 $("menu").style.display = "none";
 renderer.domElement.requestPointerLock();
}

function resumeGame() {
    running = true;
    $("menu").style.display = "none";
    renderer.domElement.requestPointerLock();
}

$("start").onclick = startNew;

document.addEventListener("pointerlockchange", () => {
    if (!document.pointerLockElement && running) {
        running = false;
        $("msg").textContent = "Paused.";
        $("start").textContent = "Resume";
        $("start").onclick = resumeGame;
        $("menu").style.display = "flex";
    }
});

addEventListener("mousemove", (e) => {
    if (!document.pointerLockElement) return;
    player.yaw -= e.movementX * 0.0022;
    player.pitch = clamp(player.pitch - e.movementY * 0.0022, -1.2, 1.2);
});

addEventListener("mousedown", () => {
    keys.mouse = true;
    shoot();
});

addEventListener("mouseup", () => {
    keys.mouse = false;
});

addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "KeyV") {
        fpp =!fpp;
        $("view").textContent = fpp ? "FPP" : "TPP";
    }
    if (e.code === "KeyR") reload();
    if (e.code === "KeyM" && master) {
        muted = !muted;
        master.gain.value = muted ? 0 : 0.7;
    } 
});

addEventListener("keyup", (e) => {
    keys[e.code] = false;
});

let prevTime = performance.now();

function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - prevTime) / 1000, 0.05);
    prevTime = now;

    let moving = false;
    let sprint = false;

    if (running) {
        if (keys.ArrowLeft) player.yaw += turn;
        if (keys.ArrowRight) player.yaw -= turn;
        if (keys.ArrowUp) player.pitch = clamp(player.pitch + turn, -1.2, -1.2);
        if (keys.ArrowDown) player.pitch = clamp(player.pitch - turn, -1.2, 1.2);

         if (nextWaveTimer > 0) {
            nextWaveTimer -= dt;
            if (nextWaveTimer <= 0) {
                nextWaveTimer = -1;
                spawnWave();
            }
        }

        sprint = Boolean(keys.ShiftLeft);
        const speed = (sprint ? 9 : 5.5) * dt;
        const forward = { x: -Math.sin(player.yaw), z: -Math.cos(player.yaw) };
        const right = {x:Math.cos(player.yaw), z: -Math.sin(player.yaw) };

        let mx = 0;
        let mz = 0;
        if (keys.KeyW) { mx += forward.x; mz += forward.z;}
        if (keys.KeyS) { mx -= forward.x; mz -= forward.z;}
        if (keys.KeyD) { mx += right.x; mz += right.z;}
        if (keys.KeyA) { mx -= right.x; mz -= right.z;}

        moving = Boolean(mx || mz);
        const len = Math.hypot(mx, mz) || 1;
        tryMove(player.pos, (mx / len) * speed, (mz / len) * speed, 0.4);
        player.pos.x = clamp(player.pos.x, -110, 110);
        player.pos.z = clamp(player.pos.z, -110, 110);

        if (moving) {
            player.walkT += dt * (sprint ? 13 : 9);
            player.stepT -= dt;
            if (player .stepT <= 0) {
                sfx.step();
                player.stepT = sprint ? 0.28 : 0.4;
            }
        }

        if (keys.mouse) shoot();

        for (const enemy of enemies) {
            const data = enemy.userData;
            const dx = player.pos.x - enemy.position.x;
            const dz = player.pos.z - enemy.position.z;
            const dist = Math.hypot(dx, dz) || 1;

            enemy.lookAt(player.pos.x, 0, player.pos.z);
            data.t += dt;

            if (dist > 14) {
                tryMove(enemy.position, (dx / dist) * data.speed * dt, (dz / dist) * data.speed * dt, 0.4);
            } else {
                tryMove(
                    enemy.position,
                    (-dz / dist) * data.side * data.speed * 0.4 * dt,
                    (dx / dist) * data.side * data.speed * 0.4 * dt,
                    0.4
                );
            }

            data.cd -= dt;
            if (data.cd <= 0 && dist < 35 && canEnemySeePlayer(enemy, dist)) {
                data.cd = 1 + Math.random() * 0.8;
                spawnTracer(
                    new THREE.Vector3(enemy.position.x, 1.3, enemy.position.z),
                    new THREE.Vector3(player.pos.x, 1.3, player.pos.z)
                );
                sfx.shot(clamp(1 - dist / 50, 0.1, 0.7));
                if (Math.random() < Math.max(0.15, 0.5 - dist / 90)) {
                    hurtPlayer(6 + wave);
                }
            }
        }
    }

    for (const enemy of enemies) {
        const legs = enemy.userData.legs;
        const stride = Math.sin(enemy.userData.t * 9) * 0.6;
        if (legs && legs[0]) {
            legs[0].rotation.x = stride;
            legs[1].rotation.x = -stride;
        }
    }

    for (const enemy of dead) {
        const data = enemy.userData;
        data.life -= dt;
        if (data.fall < 1.5) {
            const step = Math.min(dt * 3, 1.5 - data.fall);
            enemy.rotateX(-step);
            data.fall += step;
        }
        if (data.life <= 0) scene.remove(enemy);
    }
    dead = dead.filter((e) => e.userData.life > 0);

        for (const spark of sparks) {
        spark.position.addScaledVector(spark.userData.v, dt);
        spark.userData.v.y -= 12 * dt;
        spark.userData.life -= dt;
        if (spark.userData.life <= 0) scene.remove(spark);
    }
    sparks = sparks.filter((s) => s.userData.life > 0);


    flash.intensity = Math.max(0, flash.intensity - dt * 40);
    player.recoil *= Math.pow(0.002, dt);

    playerModel.position.copy(player.pos);
    playerModel.rotation.y = player.yaw + Math.PI;
    playerModel.visible = !fpp;

    const swing = moving ? Math.sin(player.walkT) * 0.6 : 0;
    playerModel.userData.legs[0].rotation.x = swing;
    playerModel.userData.legs[1].rotation.x = -swing;

    sun.position.set(player.pos.x + 35, 55, player.pos.z + 20);
    sun.target.position.copy(player.pos);

    const targetFov = sprint && moving ? 82 : 75;
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 8);
    camera.updateProjectionMatrix();
    camera.rotation.order = "YXZ";

    const headPos = new THREE.Vector3(player.pos.x, 1.6, player.pos.z);
    if (fpp) {
        camera.position.copy(headPos);
        camera.position.y += moving ? Math.sin(player.walkT * 2) * 0.03 : 0;
        camera.rotation.set(player.pitch + player.recoil, player.yaw, 0);
    } else {
        const offset = new THREE.Vector3(Math.cos(player.yaw) * 0.7, 0.5, -Math.sin(player.yaw) * 0.7)
        .add(
            new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw)).multiplyScalar(
                3.6 * Math.cos(player.pitch)
            )
        );
        camera.position.copy(headPos).add(offset);
        camera.position.y = Math.max(0.3, camera.position.y - Math.sin(player.pitch) * 3.2);
        camera.rotation.set(player.pitch + player.recoil, player.yaw, 0);
    }

    gun.visible = fpp;
    gun.position.z = -0.55 + player.recoil * 1.2;
    gun.rotation.x = player.recoil * 2;

    sky.position.copy(camera.position);
    renderer.render(scene, camera);

}

requestAnimationFrame(loop);