const solids = [];

function addSolid(mesh, hx, hz) {
    mesh.userData.hx = hx;
    mesh.userData.hz = hz;
    mesh.castShadow = true;
    mesh.reciveShadow = true;
    scene.add(mesh);
    solids.push(mesh);
}

for (let i = 0; i < 24; i++) {
    const size = 1.4 + (0.8 + Math.random() * 0.8);
    const height = size * (0.8 + Math.random() * 0.8);
    const [x, z] = randPos(8, 55);
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(size, height, size),
      new THREE.MeshStandardMaterial({map: woodTex, roughness: 1})
    );
    crate.position.set(x, height, size),
    addSolid(crate, size / 2 + 0.2, size / 2 + 0.2);
}

for (let i = 0; i < 6; i++) {
    const w = 6 + Math.random() * 4;
    const d = 5 + Math.random() * 3;
    const [x, z] = randPos(18, 60);
    const tex = brickTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(w / 4, 1);
    const building = new THREE.Mesh(
        new THREE.BoxGeometry(w, 3.6, d),
        new THREE.MeshStandardMaterial({map: tex, roughness: 1})
    );
    building.position.set(x, 1.8, z);
    addSolid(building, w / 2 + 0.3, d / 2 + 0.3);
}

for (let i = 0; i < 5; i++) {
    const [x, z] = randPos(12, 55);
    const color = [0x3b6e8f, 0x8f3b3b, 0x4e7a3b][i % 3];
    const container = makeBox(6, 2.5, 2.4, color, x, 1.25, z);
    addSolid(container, 3.3, 1.5);
}

for (let i = 0; i < 40; i++) {
    const [x, z] = randPos(10, 100);
    const h = 3 + Math.random() * 2;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, h, 8), getMat(0x5a3d22));
    trunk.position.set(x, h / 2, z);
    addSolid(trunk, 0.6, 0.6);

    for(let k = 0; k < 2; k++) {
        const canopy = new THREE.Mesh(
            new THREE.ConeGeometry(2.1 - k * 0.6 + 3, 8),
            getMat(0x2f5a2a)
        );
        canopy.position.set(x, h + 0.6 + k * 1.6, z);
        canopy.castShadow = true;
        scene.add(canopy);
    }
}

const isBlocked = (x, z, rad) =>
    solids.some(
        (c) =>
            Math.abs(x - c.position.x) < c.userData.hx + rad &&
            Math.abs(z - c.position.z) < c.userData.hz + rad
    );

    function tryMove(pos, dx, dz, rad) {
        if (!isBlocked(pos.x + dx, pos.z, rad)) pos.x += dx;
        if (!isBlocked(pos.x, pos.z + dz, rad)) pos.z += dz;
    }