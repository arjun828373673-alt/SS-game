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
        
    )
}