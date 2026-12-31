
import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b9d5);
scene.fog = new THREE.Fog(0x87b9d5, 35, 150);

const camera = new THREE.PerspectiveCamera(
  70, innerWidth / innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// LIGHT
scene.add(new THREE.HemisphereLight(0xffffff, 0x526342, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(20, 40, 20);
sun.castShadow = true;
scene.add(sun);

// GROUND
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(250, 250),
  new THREE.MeshStandardMaterial({color: 0x527b3b})
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// PLAYER
const player = new THREE.Group();

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.45, 0.9, 4, 8),
  new THREE.MeshStandardMaterial({color: 0x263f68})
);
body.position.y = 1.1;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.3, 16, 16),
  new THREE.MeshStandardMaterial({color: 0xd6a477})
);
head.position.y = 2;
player.add(head);

player.position.set(0, 0, 0);
scene.add(player);

// BUILDINGS
function building(x, z, w, h, d, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({color})
  );
  mesh.position.set(x, h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

building(8, -10, 9, 7, 8, 0xb49b77);
building(-12, -15, 10, 9, 10, 0x99816c);
building(15, 12, 8, 6, 9, 0xc4ad8b);
building(-16, 10, 9, 8, 8, 0xa58c70);

// TREES
for (let i = 0; i < 45; i++) {
  const x = Math.random() * 160 - 80;
  const z = Math.random() * 160 - 80;

  if (Math.abs(x) < 8 && Math.abs(z) < 8) continue;

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.3, 2),
    new THREE.MeshStandardMaterial({color: 0x654321})
  );
  trunk.position.set(x, 1, z);
  scene.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 4, 8),
    new THREE.MeshStandardMaterial({color: 0x20552b})
  );
  leaves.position.set(x, 3.5, z);
  scene.add(leaves);
}

// CAMERA
camera.position.set(0, 5, 8);

let moveX = 0;
let moveY = 0;
let velocityY = 0;
let jumping = false;

function updatePlayer() {
  const speed = 0.13;

  player.position.x += moveX * speed;
  player.position.z += moveY * speed;

  player.position.x = THREE.MathUtils.clamp(
    player.position.x, -110, 110
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z, -110, 110
  );

  if (jumping) {
    velocityY -= 0.012;
    player.position.y += velocityY;

    if (player.position.y <= 0) {
      player.position.y = 0;
      velocityY = 0;
      jumping = false;
    }
  }

  const target = new THREE.Vector3(
    player.position.x,
    player.position.y + 3.5,
    player.position.z + 7
  );

  camera.position.lerp(target, 0.12);
  camera.lookAt(
    player.position.x,
    player.position.y + 1,
    player.position.z - 3
  );
}

// MOBILE JOYSTICK
const joystick = document.getElementById('joystick');
const stick = document.getElementById('stick');

let active = false;

joystick.addEventListener('pointerdown', e => {
  active = true;
  joystick.setPointerCapture(e.pointerId);
  updateJoystick(e);
});

joystick.addEventListener('pointermove', e => {
  if (active) updateJoystick(e);
});

function updateJoystick(e) {
  const rect = joystick.getBoundingClientRect();
  let x = e.clientX - rect.left - 55;
  let y = e.clientY - rect.top - 55;

  const length = Math.sqrt(x*x + y*y);
  if (length > 35) {
    x = x / length * 35;
    y = y / length * 35;
  }

  stick.style.transform = `translate(${x}px,${y}px)`;
  moveX = x / 35;
  moveY = y / 35;
}

function stopJoystick() {
  active = false;
  moveX = 0;
  moveY = 0;
  stick.style.transform = 'translate(0,0)';
}

joystick.addEventListener('pointerup', stopJoystick);
joystick.addEventListener('pointercancel', stopJoystick);

// JUMP
document.getElementById('jump').onclick = () => {
  if (!jumping) {
    jumping = true;
    velocityY = 0.22;
  }
};

// FIRE BUTTON - VISUAL PROTOTYPE
document.getElementById('fire').onclick = () => {
  document.getElementById('crosshair').style.color = '#ff4444';
  setTimeout(() => {
    document.getElementById('crosshair').style.color = 'white';
  }, 150);
};

// GAME LOOP
function animate() {
  requestAnimationFrame(animate);
  updatePlayer();
  renderer.render(scene, camera);
}

animate();

setTimeout(() => {
  document.getElementById('loading').style.display = 'none';
}, 2000);

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
