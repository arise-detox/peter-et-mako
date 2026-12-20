// Avatars 3D de Peter & Mako : modèles VRoid (CC0) adaptés, animés avec three.js + three-vrm.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

const box = document.getElementById('screen'), cv = document.getElementById('cv');
const say = t => { let m = box.querySelector('.msg3d'); if (!m) { m = document.createElement('div'); m.className = 'msg3d'; box.append(m) } m.textContent = t; if (!t) m.remove() };
let ren;
try { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' }) } catch (e) { say("La 3D ne peut pas s'afficher sur cet appareil."); throw e }
ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 50);
cam.position.set(0, 1.5, 4.6); cam.lookAt(0, 1.41, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0xd6c8ff, 2.4));
const key = new THREE.DirectionalLight(0xfff1e0, 2.4); key.position.set(1.2, 2.5, 3); scene.add(key);

/* bonnet en crochet de Mako */
function crochet(rep) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f6efdd'; x.fillRect(0, 0, 256, 128);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { const cx = i * 16 + (j % 2 ? 8 : 0) + 4, cy = j * 16 + 8; x.fillStyle = '#e2d6ba'; x.beginPath(); x.ellipse(cx, cy, 7, 6, 0, 0, 7); x.fill(); x.fillStyle = '#4a3024'; x.beginPath(); x.arc(cx, cy, 3.4, 0, 7); x.fill() }
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.6;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { const cx = i * 16 + (j % 2 ? 0 : 8) + 4, cy = j * 16; x.beginPath(); x.moveTo(cx - 4, cy + 2); x.lineTo(cx, cy + 6); x.lineTo(cx + 4, cy + 2); x.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); return t;
}
const gc = document.createElement('canvas'); gc.width = 3; gc.height = 1; const gx = gc.getContext('2d');
['#9a9a9a', '#d0d0d0', '#ffffff'].forEach((c, i) => { gx.fillStyle = c; gx.fillRect(i, 0, 1, 1) });
const grad = new THREE.CanvasTexture(gc); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.generateMipmaps = false;
function beanie() {
  const g = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI * .5), new THREE.MeshToonMaterial({ map: crochet([5, 2]), gradientMap: grad, side: THREE.DoubleSide }));
  const brim = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 12, 64), new THREE.MeshToonMaterial({ map: crochet([40, 1]), gradientMap: grad }));
  brim.rotation.x = Math.PI / 2; g.add(cap, brim); return g;
}
function onigiri() {
  const g = new THREE.Group(), s = new THREE.Shape();
  s.moveTo(-.04, .15); s.quadraticCurveTo(0, .2, .04, .15); s.lineTo(.15, -.07); s.quadraticCurveTo(.19, -.14, .11, -.14); s.lineTo(-.11, -.14); s.quadraticCurveTo(-.19, -.14, -.15, -.07); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 3, curveSegments: 8 }); geo.center();
  g.add(new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: grad })));
  const n = new THREE.Mesh(new THREE.BoxGeometry(.12, .1, .17), new THREE.MeshToonMaterial({ color: 0x1e3326, gradientMap: grad })); n.position.y = -.09; g.add(n);
  g.scale.setScalar(.4); return g;
}

const AV = window.PM_AVATARS || {};
const SPEC = {
  peter: { file: AV.peter || 'avatars/peter.glb', x: -.36, face: .35 },
  mako: { file: AV.mako || 'avatars/mako.glb', x: .36, face: -.35 }
};
const P = {};
const loader = new GLTFLoader(); loader.register(p => new VRMLoaderPlugin(p));
const prog = { peter: 0, mako: 0 };
say('Chargement des personnages…');

async function load(id) {
  const S = SPEC[id];
  const gltf = await loader.loadAsync(S.file, e => { if (e.total) { prog[id] = e.loaded / e.total; say('Chargement des personnages… ' + Math.round((prog.peter + prog.mako) * 50) + ' %') } });
  const vrm = gltf.userData.vrm;
  VRMUtils.removeUnnecessaryVertices(gltf.scene); VRMUtils.combineSkeletons(gltf.scene); VRMUtils.rotateVRM0(vrm);
  vrm.scene.traverse(o => { o.frustumCulled = false; if (o.material && [].concat(o.material).some(m => /AccessoryNeck/.test(m.name))) o.visible = false });
  const root = new THREE.Group(); root.position.x = S.x; root.rotation.y = S.face; root.add(vrm.scene); scene.add(root);
  if (vrm.lookAt) vrm.lookAt.target = cam;
  const h = vrm.humanoid, B = n => h.getNormalizedBoneNode(n);
  const c = { id, vrm, root, B, base: S.face, mood: 'none', hungry: false, phase: Math.random() * 6, nextBlink: 1 + Math.random() * 2, blinkEnd: 0, jumpUntil: 0, eatUntil: 0, hugUntil: 0, ex: {} };
  const onis = onigiri(); onis.visible = false; scene.add(onis); c.oni = onis; c.hand = h.getRawBoneNode('rightHand');
  if (id === 'mako') { const head = h.getRawBoneNode('head'); const b = beanie(); b.scale.set(.132, .125, .138); b.position.set(0, .105, -.02); b.rotation.x = -.22; head.add(b) }
  P[id] = c; return c;
}

const MOOD = {
  super: { happy: 1 }, bien: { happy: .45, relaxed: .35 }, bof: { relaxed: .15, sad: .2, blink: .3 },
  mal: { sad: .85 }, malade: { sad: .55, blink: .45 }, none: { happy: .15 }
};
const NAMES = ['happy', 'relaxed', 'sad', 'angry', 'surprised', 'aa', 'blink'];
const ease = (a, b, k) => a + (b - a) * k;

function animate(c, t, dt) {
  const k = c.mood, B = c.B, em = c.vrm.expressionManager;
  const eating = c.eatUntil > t, hug = c.hugUntil > t, jump = c.jumpUntil > t;
  const sp = k === 'malade' ? .8 : k === 'mal' ? 1.1 : 1.8;
  // expressions
  const target = Object.assign({}, MOOD[k] || MOOD.none);
  if (c.hungry && !eating) target.sad = Math.max(target.sad || 0, .3);
  if (eating) { target.happy = .6; target.aa = Math.floor(t * 6) % 2 ? .8 : 0; delete target.sad }
  if (!eating && c.talkLevel > .03 && performance.now() - c.talkAt < 400) target.aa = Math.min(1, c.talkLevel * 1.4);
  else if (!eating && c.sayUntil > t) target.aa = Math.sin(t * 15) > 0 ? .65 : .1;
  if (hug || jump) { target.happy = 1; delete target.sad }
  if (t > c.nextBlink) { c.blinkEnd = t + .12; c.nextBlink = t + 2.5 + Math.random() * 3 }
  if (t < c.blinkEnd && !(target.happy > .8)) target.blink = 1;
  for (const n of NAMES) { const v = ease(c.ex[n] || 0, target[n] || 0, n === 'blink' || n === 'aa' ? 1 : Math.min(1, dt * 6)); c.ex[n] = v; em && em.setValue(n, v) }
  // corps
  const br = Math.sin(t * sp + c.phase);
  let arm = 1.22 + br * .02, lift = 0, ry = c.base, lean = 0, tilt = 0;
  if (k === 'super') { lift = Math.abs(Math.sin(t * 3.2 + c.phase)) * .035; arm = 1.05 + Math.sin(t * 6.4) * .08 }
  if (k === 'mal') { lean = .12; arm = 1.32 }
  if (k === 'malade') { tilt = Math.sin(t * .8 + c.phase) * .05 + .06; lean = .08; arm = 1.35 }
  if (jump) lift = Math.abs(Math.sin((c.jumpUntil - t) * 7)) * .12;
  if (hug) { ry = c.base > 0 ? 1.1 : -1.1; lift = Math.abs(Math.sin(t * 7)) * .03 }
  c.root.position.y = lift; c.root.rotation.y = ease(c.root.rotation.y, ry, Math.min(1, dt * 5));
  B('spine').rotation.set(lean * .5 + br * .012, 0, tilt * .5);
  B('chest').rotation.set(br * .02, Math.sin(t * .6 + c.phase) * .04, 0);
  B('neck').rotation.set(lean * .4, 0, 0);
  const talking = c.sayUntil > t || (c.talkLevel > .03 && performance.now() - c.talkAt < 400);
  B('head').rotation.set(lean * .6 + (talking ? Math.sin(t * 7) * .04 : 0), Math.sin(t * .5 + c.phase) * .08, tilt + Math.sin(t * .9 + c.phase) * .03);
  const lua = B('leftUpperArm'), rua = B('rightUpperArm'), lla = B('leftLowerArm'), rla = B('rightLowerArm');
  lua.rotation.set(0, 0, arm); rua.rotation.set(0, 0, -arm); lla.rotation.set(0, 0, .12); rla.rotation.set(0, 0, -.12);
  if (hug) { lua.rotation.set(0, -1.0, .35); rua.rotation.set(0, 1.0, -.35); lla.rotation.set(0, -.6, 0); rla.rotation.set(0, .6, 0) }
  if (eating) { rua.rotation.set(0, .7, -1.05); rla.rotation.set(0, 2.6, 0) }
  if (jump) { lua.rotation.set(0, 0, -.2 + Math.sin(t * 10) * .15); rua.rotation.set(0, 0, .2 - Math.sin(t * 10) * .15) }
  c.vrm.update(dt);
  c.oni.visible = eating; if (eating && c.hand) { c.hand.getWorldPosition(c.oni.position); c.oni.position.y += .02; c.oni.position.z += .11; c.oni.position.x += (c.root.position.x > 0 ? -.03 : .03); c.oni.rotation.set(0, c.root.rotation.y, 0); c.oni.scale.setScalar(.4 * Math.max(.25, Math.ceil((c.eatUntil - t) / 2.4 * 4) / 4)) }
}

let vis = true, w = 0, h = 0, last = performance.now() / 1000, t0 = last;
new ResizeObserver(() => { w = box.clientWidth; h = box.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }).observe(box);
new IntersectionObserver(es => { vis = es[0].isIntersecting }).observe(box);
function loop() {
  requestAnimationFrame(loop);
  const now = performance.now() / 1000, dt = Math.min(.05, now - last); last = now;
  if (!vis || document.hidden || !w) return;
  const t = now - t0; for (const id in P) animate(P[id], t, dt); ren.render(scene, cam);
}

const state = {};
window.P3 = {
  set(id, k, hu) { state[id] = [k, hu]; if (P[id]) { P[id].mood = MOOD[k] ? k : 'none'; P[id].hungry = hu } },
  eat(id) { if (P[id]) P[id].eatUntil = performance.now() / 1000 - t0 + 2.4 },
  jump(id) { if (P[id]) P[id].jumpUntil = performance.now() / 1000 - t0 + 1.2 },
  hug() { const t = performance.now() / 1000 - t0 + 2.6; for (const id in P) P[id].hugUntil = t },
  talk(id, level) { if (P[id]) { P[id].talkLevel = level; P[id].talkAt = performance.now() } },
  say(id, sec) { if (P[id]) P[id].sayUntil = performance.now() / 1000 - t0 + sec }
};
Promise.all([load('peter'), load('mako')]).then(() => {
  say(''); for (const id in state) window.P3.set(id, ...state[id]);
  window.dispatchEvent(new Event('p3ready')); loop();
}).catch(e => { console.log('3d', e); say('Les personnages 3D ne se sont pas chargés. Vérifie ta connexion.') });
