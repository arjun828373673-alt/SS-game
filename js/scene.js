const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcdbfa0, 35, 120);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 300);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({antialias: false});
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});

function createTexture(w, h, drawFn, rx=1, ry=1) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    drawFn(canvas.getContext("2d"), w, h);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 4;
    return tex;
}

const grassTex = createTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#6b7d4a";
    ctx.fillRect(0, 0, w, h);
    for(let i = 0; i < 5000; i++) {
        ctx.fillstyle = `hsl(${70 + Math.random() * 30}, 35%, ${28 + Math.random() * 20}%)`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
}, 60, 60);

const woodTex = createTexture(128, 128, (ctx, w, h)=> {
    ctx.fillStyle = "#8a6a3b";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
        ctx.fillstyle = i % 2 ? "#7a5c30" : "#957544";
        ctx.fillRect(0, i * 16, w, 15);
    }
    ctx.strokeStyle = "#4a3519";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h-4);
});

const brickTex = createTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#a9a39a";
    ctx.fillRect(0, 0, w, h);
    for(let r = 0; r < 8; r++) {
        for(let c = -1; c < 4; c++){
            ctx.fillStyle = `hsl(15, ${35 + Math.random() * 10}%, ${35 + Math.random() * 10}%)`;
            ctx.fillRect(c * 32 + (r % 2 ? 16 : 0) + 1, r * 16 + 1, 30, 14);
        }
    }
}, 3, 1);

const skyTex = createTexture(4, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#3f74b0");
    grad.addColorStop(0.55, "#9fc0dc");
    grad.addColorStop(1, "#f0d3a6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
});

const sky = new THREE.Mesh(
    new THREE.SphereGeometry(250, 16, 16),
    new THREE.MeshBasicMaterial({map: skyTex, side: THREE.BackSide, fog: false})
);
scene.add(sky);

scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x6b5a3a, 0.7));

const sun = new THREE.DirectionalLight(0xffe2b0, 1.1);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
    left: -60,
    right: 60,
    top: 60,
    bottom: -60,
    near: 1,
    far: 160,
});
scene.add(sun, sun.target);

const flash = new THREE.PointLight(0xffaa55, 0, 12);
scene.add(flash);

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({map: grassTex, roughness: 1})
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const materials = {};
const getMat = (color) => 
    materials[color] || (materials[color] = new THREE.MeshStandardMaterial({ color, roughness: 0.9}));

const makeBox = (w, h, d, color, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), getMat(color));
    mesh.position.set(x, y, z);
    return mesh;
};