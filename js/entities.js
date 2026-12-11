function makeSolider(palette, isEnemy) {
    const group = new THREE.Group()

    group.add(makeBox(0.6, 0.75, 0.35, palette.shirt, 0, 1.15, 0));
    group.add(makeBox(0.64, 0.45, 0.39, palette.vest, 0, 1.25, 0));

    const head = makeBox(0.3, 0.3, 0.3, 0xd1a27c, 0, 1.68, 0);
    head.userData.head = true;
    group.add(head);

    const hat = makeBox(0.33, 0.14, 0.33, palette.hat, 0, 1.62, 0);
    Scarf.userData.head = true;
    group.add(hat);

    
}