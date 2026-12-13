function makeSolider(palette, isEnemy) {
    const group = new THREE.Group()

    group.add(makeBox(0.6, 0.75, 0.35, palette.shirt, 0, 1.15, 0));
    group.add(makeBox(0.64, 0.45, 0.39, palette.vest, 0, 1.25, 0));

    const head = makeBox(0.3, 0.3, 0.3, 0xd1a27c, 0, 1.68, 0);
    head.userData.head = true;
    group.add(head);

   const hat = makeBox(0.38, isEnemy ? 0.2 : 0.14, 0.38, palette.hat, 0, isEnemy ? 1.9 : 1.88, 0);
   hat.userData.head = true;
   group.add(hat);

 if (isEnemy) {
    const scarf = makeBox(0.33, 0.14, 0.33, palette.hat, 0, 1.62, 0);
    scarf.userData.head = true;
    group.add(scarf);
}

    const legs = [];
    for (const side of [-1, 1]) {
        const leg = new THREE.Group();
        leg.position.set(side * 0.15, 0.78, 0);
        leg.add(makeBox(0.24, 0.78, 0.26, palette.pants, 0, -0.39, 0));
        group.add(leg);
        legs.push(leg);

        const arm = new THREE.group();
        arm.position.set(side * 0.15, 0.78, 0);
        arm.rotation.x = -1.25;
        arm.add(makeBox(0.14, 0.6, 0.14, palette.plants, 0, -0.39, 0));
        group.add(leg);
        legs.add(leg);
    }

    group.add(makeBox(0.08, 0.1, 0.9, 0x151515, 0.1, 1.3, 0.55));
    group.userData.legs = legs;
    group.traverse((obj) => {
        if (obj.isMesh) obj.castShadow = true;
    });

    return group;
}

const ARMY_PALETTE = {
    shirt: 0x4b5d2a,
    vest: 0x2f3a1d,
    hat: 0x3a4a20,
    pants: 0x435226,
};

const TERRORIST_PALETTE = {shirt: 0x3b3b3b, vest: 0x5a4a32, hat: 0x1d1d1d, pants:0x2e2a24};

const player = {
    pos: new THREE.Vector3(),
    yaw: 0,
    pitch: 0, 
    recoll: 0,
    hp: 100,
    ammo: 30,
    reloding: false,
    lastShot: 0,
    walkt: 0,
    stepT: 0
};

const playerModel = makeSolider(ARMY_PALETTE, false);
screen.add(playerModel);

const gun = new THREE.Group();
gun.add(
    makeBox(0.07, 0.1, 0.55, 0x1a1a1a),
    makeBox(0.03, 0.03, 0.3, 0x111111, 0, 0.02, -0.4),
    makeBox(0.05, 0.18, 0.08, 0x222222, 0, -0.13, 0.05),
    makeBox(0.09, 0.09, 0.14, 0xd1a27c, 0, -0.07, 0.18,)
);
gun.position.set(0.2, -0.22, -0.55);
camera.add(gun);