import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;

function rngFactory(seed = 9417) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function glowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.12, 'rgba(225,255,246,.95)');
  g.addColorStop(0.35, 'rgba(135,225,207,.32)');
  g.addColorStop(1, 'rgba(70,160,160,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function moonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const halo = ctx.createRadialGradient(256, 256, 80, 256, 256, 250);
  halo.addColorStop(0, 'rgba(224,245,229,.26)');
  halo.addColorStop(0.45, 'rgba(178,225,211,.09)');
  halo.addColorStop(1, 'rgba(140,210,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 512, 512);
  ctx.beginPath();
  ctx.arc(256, 256, 113, 0, TAU);
  const disk = ctx.createRadialGradient(220, 210, 15, 256, 256, 125);
  disk.addColorStop(0, '#f4f5d9');
  disk.addColorStop(0.7, '#c8dfce');
  disk.addColorStop(1, '#86afa8');
  ctx.fillStyle = disk;
  ctx.fill();
  ctx.save();
  ctx.clip();
  const random = rngFactory(772);
  for (let i = 0; i < 90; i++) {
    const x = 150 + random() * 215;
    const y = 145 + random() * 220;
    const r = 2 + random() * 18;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = `rgba(43,83,83,${0.015 + random() * 0.055})`;
    ctx.fill();
  }
  ctx.restore();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const islands = [
  { id: 'main', x: 0, z: 0, r: 27, phase: 0.3 },
  { id: 'west', x: -44, z: -9, r: 10.5, phase: 2.1 },
  { id: 'east', x: 43, z: -21, r: 11, phase: 4.4 },
  { id: 'gate', x: 0, z: -49, r: 10.5, phase: 1.2 },
];

const bridges = [
  { a: new THREE.Vector2(-23.5, -4.8), b: new THREE.Vector2(-35.2, -7.7), key: 'growth', color: 0x7fe0bd },
  { a: new THREE.Vector2(23.5, -8.5), b: new THREE.Vector2(34.5, -17.2), key: 'gravity', color: 0xa8d9e8 },
  { a: new THREE.Vector2(0, -23.7), b: new THREE.Vector2(0, -39.8), key: 'memory', color: 0xf2c49b },
];

function islandHeight(island, x, z) {
  const dx = x - island.x;
  const dz = z - island.z;
  const d = Math.sqrt(dx * dx + dz * dz) / island.r;
  return 0.62 + Math.sin(x * 0.17 + island.phase) * Math.cos(z * 0.15) * 0.27
    + Math.sin((x + z) * 0.31) * 0.1 - Math.pow(clamp(d, 0, 1), 5) * 0.72;
}

function createIsland(island, materials, random) {
  const group = new THREE.Group();
  group.position.set(island.x, 0, island.z);
  const rings = 20;
  const segments = 96;
  const positions = [];
  const colors = [];
  const indices = [];
  const color = new THREE.Color();
  for (let r = 0; r <= rings; r++) {
    const f = r / rings;
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * TAU;
      const irregular = 1 + Math.sin(a * 5 + island.phase) * 0.028 + Math.sin(a * 9 - island.phase) * 0.015;
      const rad = island.r * f * irregular;
      const x = Math.cos(a) * rad;
      const z = Math.sin(a) * rad;
      const y = islandHeight(island, island.x + x, island.z + z);
      positions.push(x, y, z);
      const shade = 0.72 + random() * 0.16 - f * 0.16;
      color.setRGB(0.12 * shade, 0.22 * shade, 0.23 * shade);
      colors.push(color.r, color.g, color.b);
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segments; s++) {
      const n = (s + 1) % segments;
      const a = r * segments + s;
      const b = r * segments + n;
      const c = (r + 1) * segments + s;
      const d = (r + 1) * segments + n;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const top = new THREE.Mesh(geometry, materials.island);
  top.receiveShadow = true;
  group.add(top);

  const depth = island.r * 0.72;
  const undersideGeo = new THREE.CylinderGeometry(island.r * 0.94, 0.3, depth, 64, 7, true);
  const pos = undersideGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const f = 1 - Math.abs(y / depth) * 0.12;
    pos.setX(i, pos.getX(i) * f * (1 + Math.sin(i * 2.17) * 0.035));
    pos.setZ(i, pos.getZ(i) * f * (1 + Math.cos(i * 1.71) * 0.035));
  }
  undersideGeo.computeVertexNormals();
  const underside = new THREE.Mesh(undersideGeo, materials.underside);
  underside.position.y = -depth / 2 - 0.25;
  group.add(underside);
  return group;
}

function makeSky() {
  return new THREE.Mesh(
    new THREE.SphereGeometry(240, 40, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uMemory: { value: 0 }, uDawn: { value: 0 } },
      vertexShader: `
        varying vec3 vDir;
        void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
      `,
      fragmentShader: `
        precision highp float;
        varying vec3 vDir;
        uniform float uTime, uMemory, uDawn;
        float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
        void main(){
          float h = smoothstep(-0.18,0.72,vDir.y);
          vec3 low = vec3(0.055,0.145,0.155);
          vec3 high = vec3(0.012,0.027,0.052);
          vec3 col = mix(low,high,h);
          vec2 uv = vec2(atan(vDir.z,vDir.x)/6.2831853+0.5, asin(vDir.y)/3.1415926+0.5);
          vec2 cell = floor(uv*vec2(920.0,460.0));
          float star = step(0.9945,hash(cell));
          float twinkle = 0.52+0.48*sin(uTime*(0.7+hash(cell+4.0)*1.4)+hash(cell)*30.0);
          star *= twinkle*smoothstep(0.02,0.3,vDir.y);
          col += star*mix(vec3(0.52,0.75,0.78),vec3(0.94,0.77,0.59),uMemory)*0.8;
          float band = exp(-pow((vDir.y-0.12-sin(vDir.x*3.0+uTime*0.025)*0.035)*7.0,2.0));
          col += vec3(0.025,0.09,0.085)*band*(0.35+uMemory*0.5);
          vec3 dawn = mix(vec3(0.72,0.58,0.46),vec3(0.19,0.31,0.36),h);
          col = mix(col,dawn,uDawn*0.88);
          gl_FragColor = vec4(col,1.0);
        }
      `,
    }),
  );
}

function makeOcean() {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uPulse: { value: 99 }, uPulseOrigin: { value: new THREE.Vector2() },
      uGrowth: { value: 0 }, uMemory: { value: 0 }, uDawn: { value: 0 },
    },
    vertexShader: `
      uniform float uTime,uPulse;
      uniform vec2 uPulseOrigin;
      varying vec3 vWorld;
      varying float vWave;
      void main(){
        vec3 p=position;
        float wave=sin(p.x*0.16+uTime*0.48)*0.12+cos(p.y*0.19-uTime*0.36)*0.09;
        float d=distance(p.xy,uPulseOrigin);
        float ripple=sin(d*1.7-uPulse*7.0)*exp(-d*0.045)*exp(-uPulse*0.75)*0.19;
        p.z+=wave+ripple;
        vec4 world=modelMatrix*vec4(p,1.0);
        vWorld=world.xyz;
        vWave=wave+ripple;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform float uTime,uPulse,uGrowth,uMemory,uDawn;
      uniform vec2 uPulseOrigin;
      varying vec3 vWorld;
      varying float vWave;
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
      void main(){
        vec3 V=normalize(cameraPosition-vWorld);
        float fres=pow(1.0-max(V.y,0.0),2.4);
        vec3 deep=vec3(0.018,0.072,0.082);
        vec3 face=vec3(0.045,0.16,0.17);
        vec3 col=mix(face,deep,fres*0.8);
        float threads=pow(0.5+0.5*sin(vWorld.z*1.9+sin(vWorld.x*0.18+uTime*0.13)*4.0+uTime*0.35),22.0);
        float broken=step(0.58,hash(floor(vWorld.xz*vec2(1.4,0.4))+floor(uTime*0.7)));
        col+=vec3(0.22,0.42,0.39)*threads*broken*(0.13+uGrowth*0.12);
        float d=distance(vWorld.xz,uPulseOrigin);
        float ring=exp(-abs(d-uPulse*10.0)*1.25)*exp(-uPulse*0.45);
        col+=vec3(0.34,0.8,0.67)*ring*0.8;
        col+=vec3(0.12,0.055,0.025)*uMemory*max(vWave,0.0)*1.8;
        col=mix(col,vec3(0.22,0.34,0.35)+vWave*0.12,uDawn*0.75);
        gl_FragColor=vec4(col,1.0);
      }
    `,
  });
  const segments = matchMedia('(pointer: coarse)').matches ? 88 : 150;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(420, 420, segments, segments), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.78;
  return mesh;
}

function tube(points, radius, material, segments = 32) {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 6, false), material);
}

function createTree(position, materials, random) {
  const group = new THREE.Group();
  group.position.copy(position);
  const trunk = tube([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.3, 2.2, 0.1),
    new THREE.Vector3(0.45, 4.6, -0.2), new THREE.Vector3(0.1, 7.4, 0.2),
  ], 0.24, materials.bark, 40);
  group.add(trunk);
  const tips = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU + random() * 0.6;
    const y = 2.7 + random() * 4.1;
    const len = 2.2 + random() * 2.6;
    const start = new THREE.Vector3(0, y, 0);
    const mid = new THREE.Vector3(Math.cos(a) * len * 0.55, y + 0.9, Math.sin(a) * len * 0.55);
    const end = new THREE.Vector3(Math.cos(a) * len, y + 0.5 + random() * 1.6, Math.sin(a) * len);
    group.add(tube([start, mid, end], 0.075 + random() * 0.055, materials.bark, 20));
    tips.push(end);
  }
  const leafGeo = new THREE.IcosahedronGeometry(0.13, 0);
  const leaves = new THREE.InstancedMesh(leafGeo, materials.leaf, 240);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 240; i++) {
    const tip = tips[i % tips.length];
    dummy.position.set(tip.x + (random() - 0.5) * 2.3, tip.y + (random() - 0.5) * 1.5, tip.z + (random() - 0.5) * 2.3);
    dummy.scale.setScalar(0.55 + random() * 1.8);
    dummy.rotation.set(random() * TAU, random() * TAU, random() * TAU);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
  }
  group.add(leaves);
  group.scale.set(0.001, 0.001, 0.001);
  return group;
}

function createBridge(definition, materials) {
  const group = new THREE.Group();
  const slabs = [];
  const count = Math.ceil(definition.a.distanceTo(definition.b) / 0.86);
  for (let i = 0; i < count; i++) {
    const f = (i + 0.5) / count;
    const p = definition.a.clone().lerp(definition.b, f);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.18, 0.7), materials.bridge.clone());
    mesh.material.color.set(definition.color);
    mesh.material.emissive.set(definition.color);
    mesh.material.emissiveIntensity = 0.18;
    mesh.position.set(p.x, -3, p.y);
    mesh.rotation.y = -Math.atan2(definition.b.y - definition.a.y, definition.b.x - definition.a.x) + Math.PI / 2;
    mesh.userData = { f, y: 0.34 + Math.sin(f * Math.PI) * 0.24, phase: i * 0.47 };
    mesh.scale.set(0.01, 0.01, 0.01);
    group.add(mesh);
    slabs.push(mesh);
  }
  return { group, slabs, definition };
}

function createRelic(type, position, materials, glow) {
  const group = new THREE.Group();
  group.position.copy(position);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.65, 0.65, 7), materials.relicStone);
  pedestal.position.y = 0.25;
  group.add(pedestal);
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(type === 'seed' ? 0.42 : 0.34, 2), materials.orb.clone());
  orb.position.y = 2.05;
  group.add(orb);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: type === 'memory' ? 0xf5b98f : 0x9fe9d5, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false }));
  sprite.position.y = 2.05;
  sprite.scale.set(3.8, 3.8, 1);
  group.add(sprite);
  const rings = [];
  if (type === 'seed') {
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.86 + i * 0.18, 0.025, 6, 48), materials.light.clone());
      ring.position.y = 2.05;
      ring.rotation.set(i * 0.8, i * 0.6, i * 0.4);
      group.add(ring);
      rings.push(ring);
    }
  } else if (type === 'bell') {
    orb.visible = false;
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.25, 24, 1, true), materials.bell);
    bell.position.y = 2.15;
    bell.rotation.z = Math.PI;
    group.add(bell);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05 + i * 0.28, 0.035, 6, 64), materials.light.clone());
      ring.position.y = 2.1;
      ring.rotation.set(Math.PI / 2 + i * 0.43, i * 0.5, 0);
      group.add(ring);
      rings.push(ring);
    }
  } else {
    orb.visible = false;
    const points = [];
    for (let i = 0; i < 100; i++) {
      const f = i / 99;
      const a = f * Math.PI * 5.5;
      const r = 0.08 + f * 0.95;
      points.push(new THREE.Vector3(Math.cos(a) * r, 2.05 + Math.sin(a) * r, (f - 0.5) * 0.65));
    }
    const shell = tube(points, 0.085, materials.shell, 100);
    group.add(shell);
    rings.push(shell);
  }
  return { type, group, orb, sprite, rings, position: position.clone(), awakened: false };
}

function createGate(materials) {
  const group = new THREE.Group();
  group.position.set(0, 7.55, -49);
  const blocks = [];
  for (let i = 0; i < 19; i++) {
    const a = (i / 19) * TAU;
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.25, 1.05), materials.gateStone);
    block.position.set(Math.cos(a) * 7.1, Math.sin(a) * 7.1, 0);
    block.rotation.z = a - Math.PI / 2;
    block.rotation.y = Math.sin(i * 3.1) * 0.08;
    block.userData = { a, base: block.position.clone() };
    group.add(block);
    blocks.push(block);
  }
  const portalMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOpen: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `
      varying vec2 vUv; uniform float uTime,uOpen;
      void main(){
        vec2 p=vUv-0.5; float r=length(p)*2.0; float a=atan(p.y,p.x);
        float veil=sin(a*7.0-r*15.0+uTime*0.8)*0.5+0.5;
        float core=(1.0-smoothstep(0.0,1.0,r));
        float edge=exp(-abs(r-0.92)*18.0);
        vec3 col=mix(vec3(0.18,0.55,0.51),vec3(0.95,0.58,0.32),veil);
        float alpha=(core*(0.1+veil*0.18)+edge*0.55)*uOpen;
        gl_FragColor=vec4(col,alpha);
      }
    `,
  });
  const portal = new THREE.Mesh(new THREE.CircleGeometry(6.45, 64), portalMaterial);
  portal.position.z = 0.08;
  group.add(portal);
  return { group, blocks, portal, portalMaterial };
}

function createWhale(materials) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 18), materials.whale);
  body.scale.set(6.2, 1.75, 1.85);
  group.add(body);
  const wire = new THREE.Mesh(new THREE.SphereGeometry(1.015, 24, 12), materials.whaleWire);
  wire.scale.copy(body.scale);
  group.add(wire);
  const finGeo = new THREE.BufferGeometry();
  finGeo.setAttribute('position', new THREE.Float32BufferAttribute([0,0,0, -2.7,-0.3,4.2, 2.2,0,0.4], 3));
  finGeo.computeVertexNormals();
  const fin = new THREE.Mesh(finGeo, materials.whale);
  fin.position.set(0.6, -0.3, 0.8);
  group.add(fin);
  const fin2 = fin.clone();
  fin2.scale.z = -1;
  fin2.position.z = -0.8;
  group.add(fin2);
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.Float32BufferAttribute([-5.5,0,0, -8.3,0.3,3.1, -7.4,0,0, -5.5,0,0, -8.3,0.3,-3.1, -7.4,0,0], 3));
  tailGeo.computeVertexNormals();
  group.add(new THREE.Mesh(tailGeo, materials.whale));
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), materials.light);
  eye.position.set(4.4, 0.35, 1.45);
  group.add(eye);
  group.visible = false;
  return group;
}

export function createWorld(scene) {
  const random = rngFactory();
  const glow = glowTexture();
  const world = new THREE.Group();
  scene.add(world);
  const materials = {
    island: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.04 }),
    underside: new THREE.MeshStandardMaterial({ color: 0x101e24, roughness: 0.92, flatShading: true }),
    rock: new THREE.MeshStandardMaterial({ color: 0x1b3034, roughness: 0.88, flatShading: true }),
    relicStone: new THREE.MeshStandardMaterial({ color: 0x284045, roughness: 0.7, metalness: 0.15, flatShading: true }),
    gateStone: new THREE.MeshStandardMaterial({ color: 0x30474a, roughness: 0.63, metalness: 0.2 }),
    orb: new THREE.MeshStandardMaterial({ color: 0x9fd8c4, emissive: 0x4baf93, emissiveIntensity: 1.15, roughness: 0.28, metalness: 0.18 }),
    light: new THREE.MeshBasicMaterial({ color: 0xb8f3db, transparent: true, opacity: 0.72 }),
    bark: new THREE.MeshStandardMaterial({ color: 0x28473f, emissive: 0x163d32, emissiveIntensity: 0.3, roughness: 0.85 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0xe6b98e, emissive: 0xc27b55, emissiveIntensity: 1.15, roughness: 0.5 }),
    bridge: new THREE.MeshStandardMaterial({ color: 0x83c8b3, emissive: 0x4f9c86, emissiveIntensity: 0.25, transparent: true, opacity: 0.82, roughness: 0.45 }),
    bell: new THREE.MeshStandardMaterial({ color: 0x8fb5b5, emissive: 0x487f83, emissiveIntensity: 0.8, metalness: 0.75, roughness: 0.25, side: THREE.DoubleSide }),
    shell: new THREE.MeshStandardMaterial({ color: 0xf0c5a4, emissive: 0xb76c4e, emissiveIntensity: 1.3, roughness: 0.4 }),
    whale: new THREE.MeshBasicMaterial({ color: 0x75c9c1, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }),
    whaleWire: new THREE.MeshBasicMaterial({ color: 0xa0e2d4, wireframe: true, transparent: true, opacity: 0.12, depthWrite: false }),
  };

  const sky = makeSky();
  scene.add(sky);
  const ocean = makeOcean();
  world.add(ocean);

  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTexture(), transparent: true, depthWrite: false, fog: false }));
  moon.position.set(-54, 47, -118);
  moon.scale.set(46, 46, 1);
  scene.add(moon);

  const hemi = new THREE.HemisphereLight(0x9ac9c1, 0x071014, 1.35);
  scene.add(hemi);
  const moonLight = new THREE.DirectionalLight(0xc9e4d8, 2.1);
  moonLight.position.set(-35, 55, 15);
  scene.add(moonLight);
  const warmLight = new THREE.PointLight(0xe7a173, 0, 35, 2);
  warmLight.position.set(-11, 6, 5);
  scene.add(warmLight);

  const islandGroups = islands.map((island) => {
    const group = createIsland(island, materials, random);
    world.add(group);
    return group;
  });

  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rocks = new THREE.InstancedMesh(rockGeo, materials.rock, 170);
  const dummy = new THREE.Object3D();
  const rockData = [];
  for (let i = 0; i < 170; i++) {
    const island = islands[i % islands.length];
    const a = random() * TAU;
    const r = island.r * (0.42 + random() * 0.48);
    const x = island.x + Math.cos(a) * r;
    const z = island.z + Math.sin(a) * r;
    const scale = 0.18 + random() * 0.85;
    const y = islandHeight(island, x, z) + scale * 0.3;
    rockData.push({ x, y, z, scale, phase: random() * TAU, float: island.id === 'west' || i % 9 === 0 });
    dummy.position.set(x, y, z);
    dummy.scale.set(scale, scale * (0.65 + random()), scale);
    dummy.rotation.set(random() * 2, random() * TAU, random());
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  world.add(rocks);

  const grassMaterial = new THREE.MeshStandardMaterial({ color: 0x527b68, emissive: 0x183e32, emissiveIntensity: 0.25, roughness: 0.9, side: THREE.DoubleSide });
  const bladeGeometry = new THREE.PlaneGeometry(0.12, 0.8, 1, 4);
  bladeGeometry.translate(0, 0.4, 0);
  const bladePositions = bladeGeometry.attributes.position;
  for (let i = 0; i < bladePositions.count; i++) {
    const f = bladePositions.getY(i) / 0.8;
    bladePositions.setX(i, bladePositions.getX(i) * (1 - f * 0.88));
    bladePositions.setZ(i, f * f * 0.22);
  }
  bladeGeometry.computeVertexNormals();
  const grass = new THREE.InstancedMesh(bladeGeometry, grassMaterial, 460);
  const grassData = [];
  for (let i = 0; i < 460; i++) {
    const island = islands[i % 4 === 0 ? 1 + (i % 3) : 0];
    const a = random() * TAU;
    const r = island.r * Math.sqrt(random()) * 0.88;
    const x = island.x + Math.cos(a) * r;
    const z = island.z + Math.sin(a) * r;
    const y = islandHeight(island, x, z) + 0.015;
    const s = 0.45 + random() * 0.85;
    grassData.push({ x, y, z, s, phase: random() * TAU });
    dummy.position.set(x, y, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, random() * TAU, (random() - 0.5) * 0.25);
    dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
  }
  world.add(grass);

  // The islands carry faint tidal contours: a legible, living cartography rather than a flat floor.
  const contourPositions = [];
  for (const island of islands) {
    for (let radius = 3.2; radius < island.r * 0.87; radius += 2.35) {
      for (let s = 0; s < 96; s++) {
        if (random() < 0.16) continue;
        const a0 = (s / 96) * TAU;
        const a1 = ((s + 0.72) / 96) * TAU;
        const r0 = radius * (1 + Math.sin(a0 * 5 + island.phase) * 0.026);
        const r1 = radius * (1 + Math.sin(a1 * 5 + island.phase) * 0.026);
        const x0 = island.x + Math.cos(a0) * r0;
        const z0 = island.z + Math.sin(a0) * r0;
        const x1 = island.x + Math.cos(a1) * r1;
        const z1 = island.z + Math.sin(a1) * r1;
        contourPositions.push(x0, islandHeight(island, x0, z0) + 0.025, z0, x1, islandHeight(island, x1, z1) + 0.025, z1);
      }
    }
  }
  const contourGeometry = new THREE.BufferGeometry();
  contourGeometry.setAttribute('position', new THREE.Float32BufferAttribute(contourPositions, 3));
  const contourMaterial = new THREE.LineBasicMaterial({ color: 0x72ac94, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false });
  world.add(new THREE.LineSegments(contourGeometry, contourMaterial));

  const flowerMaterial = new THREE.MeshStandardMaterial({ color: 0xe8b98e, emissive: 0xb96f4d, emissiveIntensity: 0.9, roughness: 0.55 });
  const flowers = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.12, 0), flowerMaterial, 220);
  for (let i = 0; i < 220; i++) {
    const a = random() * TAU;
    const r = 1.5 + Math.sqrt(random()) * 10;
    const x = -14 + Math.cos(a) * r;
    const z = 3 + Math.sin(a) * r;
    const y = islandHeight(islands[0], x, z) + 0.18;
    const s = 0.45 + random() * 1.45;
    dummy.position.set(x, y, z);
    dummy.scale.set(s, s * 1.3, s);
    dummy.rotation.set(random(), random() * TAU, random());
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
  }
  flowers.scale.y = 0.001;
  world.add(flowers);

  const relics = [
    createRelic('seed', new THREE.Vector3(-11, islandHeight(islands[0], -11, 5), 5), materials, glow),
    createRelic('bell', new THREE.Vector3(-44, islandHeight(islands[1], -44, -9), -9), materials, glow),
    createRelic('memory', new THREE.Vector3(43, islandHeight(islands[2], 43, -21), -21), materials, glow),
  ];
  relics.forEach((relic) => world.add(relic.group));

  const tree = createTree(new THREE.Vector3(-15, islandHeight(islands[0], -15, 2), 2), materials, random);
  world.add(tree);

  const bridgeObjects = bridges.map((definition) => {
    const bridge = createBridge(definition, materials);
    world.add(bridge.group);
    return bridge;
  });

  const floatingGeo = new THREE.DodecahedronGeometry(1, 0);
  const floatingRocks = [];
  for (let i = 0; i < 16; i++) {
    const mesh = new THREE.Mesh(floatingGeo, materials.rock);
    const a = random() * TAU;
    const r = 4 + random() * 8;
    mesh.position.set(-44 + Math.cos(a) * r, 2 + random() * 5, -9 + Math.sin(a) * r);
    mesh.scale.setScalar(0.35 + random() * 1.25);
    mesh.userData = { baseY: mesh.position.y, phase: random() * TAU, speed: 0.3 + random() * 0.6 };
    world.add(mesh);
    floatingRocks.push(mesh);
  }

  const gate = createGate(materials);
  world.add(gate.group);
  const gateLight = new THREE.PointLight(0xefae79, 0, 38, 2);
  gateLight.position.set(0, 7, -46);
  scene.add(gateLight);

  const whale = createWhale(materials);
  world.add(whale);

  const moteCount = 520;
  const motePositions = new Float32Array(moteCount * 3);
  const moteBase = [];
  for (let i = 0; i < moteCount; i++) {
    const a = random() * TAU;
    const r = 5 + random() * 65;
    const p = new THREE.Vector3(Math.cos(a) * r, random() * 15 - 0.2, Math.sin(a) * r - 12);
    moteBase.push({ p, phase: random() * TAU, speed: 0.15 + random() * 0.5 });
    motePositions.set([p.x, p.y, p.z], i * 3);
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: 0x9cd8c5, size: 0.105, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  world.add(motes);

  const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xc0f4dc, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
  beacon.scale.set(8, 8, 1);
  world.add(beacon);
  const beaconLight = new THREE.PointLight(0x91d8bd, 2.5, 12, 2);
  scene.add(beaconLight);

  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 96), new THREE.MeshBasicMaterial({ color: 0xb5f5dc, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  pulseRing.rotation.x = -Math.PI / 2;
  world.add(pulseRing);

  const state = { growth: 0, gravity: 0, memory: 0, open: 0, dawn: 0 };
  const targetPositions = [relics[0].position, relics[1].position, relics[2].position, new THREE.Vector3(0, 3, -49)];

  function bridgeAmount(bridge, s) {
    const local = clamp(s[bridge.definition.key] * 1.35 - 0.25, 0, 1);
    return local * local * (3 - 2 * local);
  }

  function groundAt(x, z, s = state) {
    if (s.dawn > 0.85) return -0.18 + Math.sin(x * 0.16) * 0.04;
    for (const island of islands) {
      const dx = x - island.x;
      const dz = z - island.z;
      if (dx * dx + dz * dz < island.r * island.r * 0.9) return islandHeight(island, x, z);
    }
    for (const bridge of bridges) {
      if (s[bridge.key] < 0.72) continue;
      const ab = bridge.b.clone().sub(bridge.a);
      const ap = new THREE.Vector2(x, z).sub(bridge.a);
      const f = clamp(ap.dot(ab) / ab.lengthSq(), 0, 1);
      const closest = bridge.a.clone().addScaledVector(ab, f);
      if (closest.distanceTo(new THREE.Vector2(x, z)) < 1.62 && f > 0.001 && f < 0.999) {
        return 0.34 + Math.sin(f * Math.PI) * 0.24;
      }
    }
    return null;
  }

  function update(time, dt, desired, player, pulseAge, pulseOrigin) {
    for (const key of Object.keys(state)) state[key] = lerp(state[key], desired[key] || 0, 1 - Math.exp(-dt * (key === 'dawn' ? 0.45 : 1.1)));
    sky.material.uniforms.uTime.value = time;
    sky.material.uniforms.uMemory.value = state.memory;
    sky.material.uniforms.uDawn.value = state.dawn;
    sky.position.copy(player);
    ocean.material.uniforms.uTime.value = time;
    ocean.material.uniforms.uPulse.value = pulseAge;
    ocean.material.uniforms.uPulseOrigin.value.set(pulseOrigin.x, -pulseOrigin.z);
    ocean.material.uniforms.uGrowth.value = state.growth;
    ocean.material.uniforms.uMemory.value = state.memory;
    ocean.material.uniforms.uDawn.value = state.dawn;
    moon.material.opacity = 1 - state.dawn * 0.75;
    warmLight.intensity = state.growth * 12;
    gateLight.intensity = state.open * 22;
    hemi.intensity = 1.35 + state.dawn * 1.4;
    moonLight.intensity = 2.1 + state.dawn * 1.3;
    scene.fog.color.setRGB(lerp(0.055, 0.42, state.dawn), lerp(0.13, 0.43, state.dawn), lerp(0.15, 0.4, state.dawn));

    tree.visible = state.growth > 0.004;
    tree.scale.set(0.001 + state.growth * 0.999, Math.max(0.001, state.growth), 0.001 + state.growth * 0.999);
    tree.rotation.y = Math.sin(time * 0.1) * 0.025;
    grassMaterial.emissiveIntensity = 0.25 + state.growth * 0.85;
    flowers.visible = state.growth > 0.004;
    flowers.scale.y = Math.max(0.001, state.growth);
    flowerMaterial.emissiveIntensity = 0.55 + state.growth * 0.75;
    contourMaterial.opacity = 0.15 + state.growth * 0.1 + Math.max(0, 2.5 - pulseAge) * 0.08;

    relics.forEach((relic, i) => {
      relic.group.position.y = relic.position.y + Math.sin(time * 0.75 + i * 2) * 0.07;
      relic.orb.rotation.y = time * 0.35;
      relic.orb.rotation.x = time * 0.17;
      relic.rings.forEach((ring, j) => {
        ring.rotation.y += dt * (0.12 + j * 0.05) * (1 + (i === 1 ? state.gravity * 4 : 0));
        ring.rotation.z += dt * 0.07 * (j + 1);
      });
      const available = i === 0 || state[['growth', 'gravity'][i - 1]] > 0.45;
      relic.sprite.material.opacity = relic.awakened ? 0.24 : (available ? 0.46 : 0.13) + Math.sin(time * 1.3 + i) * 0.06;
      relic.sprite.scale.setScalar((relic.awakened ? 3.1 : 3.8) + Math.sin(time + i) * 0.22);
    });

    bridgeObjects.forEach((bridge) => {
      const amount = bridgeAmount(bridge, state);
      bridge.slabs.forEach((slab, i) => {
        const reveal = clamp(amount * 1.55 - slab.userData.f * 0.55, 0, 1);
        slab.visible = reveal > 0.004;
        if (!slab.visible) return;
        const eased = reveal * reveal * (3 - 2 * reveal);
        slab.scale.set(eased, eased, eased);
        slab.position.y = lerp(-3, slab.userData.y, eased) + Math.sin(time * 0.7 + slab.userData.phase) * 0.045 * eased;
        slab.rotation.z = Math.sin(time * 0.45 + i) * 0.012 * eased;
      });
    });

    floatingRocks.forEach((rock) => {
      const lift = state.gravity * (4 + rock.userData.speed * 7);
      rock.position.y = rock.userData.baseY + lift + Math.sin(time * rock.userData.speed + rock.userData.phase) * (0.1 + state.gravity * 0.55);
      rock.rotation.y += dt * state.gravity * 0.15;
    });

    if (state.gravity > 0.0001) {
      for (let i = 0; i < rockData.length; i++) {
        const data = rockData[i];
        const lift = data.float ? state.gravity * (1.2 + Math.sin(data.phase) * 0.8 + 1.4) : 0;
        dummy.position.set(data.x, data.y + lift + Math.sin(time * 0.6 + data.phase) * lift * 0.1, data.z);
        dummy.scale.set(data.scale, data.scale * 1.1, data.scale);
        dummy.rotation.set(data.phase, time * 0.03 + data.phase, data.phase * 0.3);
        dummy.updateMatrix();
        rocks.setMatrixAt(i, dummy.matrix);
      }
      rocks.instanceMatrix.needsUpdate = true;
    }

    gate.blocks.forEach((block, i) => {
      const a = block.userData.a + state.open * 0.045 * Math.sin(time * 0.3 + i);
      block.position.x = Math.cos(a) * (7.1 + state.open * 0.28 * Math.sin(i * 2.1));
      block.position.y = Math.sin(a) * (7.1 + state.open * 0.28 * Math.cos(i * 1.7));
      block.rotation.y = state.open * Math.sin(time * 0.25 + i) * 0.16;
    });
    gate.portalMaterial.uniforms.uTime.value = time;
    gate.portalMaterial.uniforms.uOpen.value = state.open;
    gate.group.rotation.y = Math.sin(time * 0.15) * 0.008;

    whale.visible = state.memory > 0.015;
    if (whale.visible) {
      const a = time * 0.055 + 0.4;
      whale.position.set(Math.cos(a) * 56, 24 + Math.sin(time * 0.17) * 3, -24 + Math.sin(a) * 35);
      whale.rotation.y = -a - Math.PI / 2;
      whale.rotation.z = Math.sin(time * 0.11) * 0.08;
      materials.whale.opacity = state.memory * (0.09 + Math.sin(time * 0.3) * 0.02);
      materials.whaleWire.opacity = state.memory * 0.16;
    }

    for (let i = 0; i < moteCount; i++) {
      const data = moteBase[i];
      const attraction = pulseAge < 2.5 ? Math.exp(-pulseAge * 0.8) * 0.12 : 0;
      const x = lerp(data.p.x + Math.sin(time * data.speed + data.phase) * 0.8, player.x, attraction);
      const y = lerp(data.p.y + Math.sin(time * 0.4 + data.phase) * 0.7, player.y, attraction);
      const z = lerp(data.p.z + Math.cos(time * data.speed + data.phase) * 0.8, player.z, attraction);
      motePositions.set([x, y, z], i * 3);
    }
    moteGeo.attributes.position.needsUpdate = true;
    motes.material.opacity = 0.42 + state.memory * 0.25;

    const stage = desired.memory > 0.5 ? 3 : desired.gravity > 0.5 ? 2 : desired.growth > 0.5 ? 1 : 0;
    const target = targetPositions[stage];
    beacon.position.set(target.x, target.y + 6.5 + Math.sin(time * 0.6) * 0.5, target.z);
    beacon.material.opacity = stage === 3 ? state.open * 0.12 : 0.12 + Math.max(0, 2.5 - pulseAge) * 0.19;
    beacon.scale.setScalar(7 + Math.max(0, 2.5 - pulseAge) * 2);
    beaconLight.position.copy(beacon.position);
    beaconLight.intensity = 1.2 + Math.max(0, 2.5 - pulseAge) * 2;

    pulseRing.position.set(pulseOrigin.x, (groundAt(pulseOrigin.x, pulseOrigin.z) ?? -0.5) + 0.12, pulseOrigin.z);
    pulseRing.scale.setScalar(1 + pulseAge * 10);
    pulseRing.material.opacity = pulseAge < 3 ? Math.max(0, 0.65 - pulseAge * 0.22) : 0;
  }

  return { world, state, relics, gate, targetPositions, groundAt, update, materials, rendererInfo: { motes: moteCount, rocks: 170, grass: 560 } };
}
