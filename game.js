
import * as THREE from 'three';

// ================= SCENE =================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b9d5);
scene.fog = new THREE.Fog(0x87b9d5, 40, 160);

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

// ================= LIGHT =================

scene.add(new THREE.HemisphereLight(0xffffff, 0x526342, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(20, 40, 20);
sun.castShadow = true;
scene.add(sun);

// ================= GROUND =================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(250, 250),
  new THREE.MeshStandardMaterial({color: 0x527b3b})
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ================= PLAYER =================

const player = new THREE.Group();

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.45, 0.9, 4, 8),
  new THREE.MeshStandardMaterial({color: 0x263f68})
);

body.position.y = 1.1;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.3, 16, 16),
  new THREE.MeshStandardMaterial({color: 0xd6a477})
);

head.position.y = 2;
player.add(head);

scene.add(player);

// ================= 3D GUN =================

const gun = new THREE.Group();

const gunBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.18, 0.2, 0.9),
  new THREE.MeshStandardMaterial({color: 0x252525})
);

gunBody.position.z = -0.25;
gun.add(gunBody);

const barrel = new THREE.Mesh(
  new THREE.CylinderGeometry(0.045, 0.045, 0.55, 12),
  new THREE.MeshStandardMaterial({color: 0x555555})
);

barrel.rotation.x = Math.PI / 2;
barrel.position.z = -0.85;
gun.add(barrel);

const grip = new THREE.Mesh(
  new THREE.BoxGeometry(0.12, 0.35, 0.15),
  new THREE.MeshStandardMaterial({color: 0x333333})
);

grip.position.set(0, -0.25, -0.15);
gun.add(grip);

gun.position.set(0.5, 1.35, -0.4);
player.add(gun);

// ================= BUILDINGS =================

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

// ================= TREES =================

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

// ================= ENEMIES =================

const targets = [];

function createEnemy(x, z) {
  const enemy = new THREE.Group();

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.45, 0.8, 4, 8),
    new THREE.MeshStandardMaterial({color: 0xb52c25})
  );

  torso.position.y = 1.1;
  enemy.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 16),
    new THREE.MeshStandardMaterial({color: 0xd6a477})
  );

  head.position.y = 2;
  enemy.add(head);

  enemy.position.set(x, 0, z);
  scene.add(enemy);

  enemy.traverse(part => {
    if (part.isMesh) part.userData.enemy = enemy;
  });

  targets.push(enemy);
}

createEnemy(0, -18);
createEnemy(-7, -28);
createEnemy(8, -35);
createEnemy(15, -20);
createEnemy(-15, -35);

// ================= SCORE =================

let score = 0;

const scoreText = document.createElement('div');

scoreText.style.cssText =
  'position:absolute;top:115px;left:15px;color:#ffdf55;font-weight:bold;font-size:18px;z-index:5;';

scoreText.innerText = 'SCORE: 0';
document.body.appendChild(scoreText);

// ================= CAMERA =================

let moveX = 0;
let moveY = 0;
let velocityY = 0;
let jumping = false;

let cameraYaw = 0;
let cameraPitch = 0.15;

let looking = false;
let lastTouchX = 0;
let lastTouchY = 0;

renderer.domElement.addEventListener('pointerdown', e => {
  looking = true;
  lastTouchX = e.clientX;
  lastTouchY = e.clientY;
});

window.addEventListener('pointerup', () => {
  looking = false;
});

renderer.domElement.addEventListener('pointermove', e => {
  if (!looking) return;

  const dx = e.clientX - lastTouchX;
  const dy = e.clientY - lastTouchY;

  cameraYaw -= dx * 0.005;
  cameraPitch -= dy * 0.004;

  cameraPitch = THREE.MathUtils.clamp(
    cameraPitch, -0.3, 0.8
  );

  lastTouchX = e.clientX;
  lastTouchY = e.clientY;
});

// ================= PLAYER MOVEMENT =================

function updatePlayer() {
  const speed = 0.13;

  const forwardX = -Math.sin(cameraYaw);
  const forwardZ = -Math.cos(cameraYaw);

  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);

  player.position.x +=
    (forwardX * (-moveY) + rightX * moveX) * speed;

  player.position.z +=
    (forwardZ * (-moveY) + rightZ * moveX) * speed;

  player.position.x = THREE.MathUtils.clamp(
    player.position.x, -110, 110
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z, -110, 110
  );

  player.rotation.y = cameraYaw;

  if (jumping) {
    velocityY -= 0.012;
    player.position.y += velocityY;

    if (player.position.y <= 0) {
      player.position.y = 0;
      velocityY = 0;
      jumping = false;
    }
  }

  const distance = 7;

  const targetPosition = new THREE.Vector3(
    player.position.x + Math.sin(cameraYaw) * distance,
    player.position.y + 3.5 + cameraPitch * 4,
    player.position.z + Math.cos(cameraYaw) * distance
  );

  camera.position.lerp(targetPosition, 0.2);

  camera.lookAt(
    player.position.x,
    player.position.y + 1.3,
    player.position.z
  );
}

// ================= JOYSTICK =================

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

// ================= JUMP =================

document.getElementById('jump').onclick = () => {
  if (!jumping) {
    jumping = true;
    velocityY = 0.22;
  }
};

// ================= SHOOTING =================

const raycaster = new THREE.Raycaster();
const crosshair = document.getElementById('crosshair');

document.getElementById('fire').onclick = () => {

  raycaster.setFromCamera(
    new THREE.Vector2(0, 0), camera
  );

  const objects = [];

  targets.forEach(enemy => {
    enemy.children.forEach(part => objects.push(part));
  });

  const hits = raycaster.intersectObjects(objects);

  if (hits.length > 0) {
    const enemy = hits[0].object.userData.enemy;

    if (enemy) {
      scene.remove(enemy);

      const index = targets.indexOf(enemy);

      if (index !== -1) targets.splice(index, 1);

      score += 10;
      scoreText.innerText = 'SCORE: ' + score;

      crosshair.style.color = '#39ff65';
    }
  } else {
    crosshair.style.color = '#ff4444';
  }

  setTimeout(() => {
    crosshair.style.color = 'white';
  }, 200);
};

// ================= GAME LOOP =================

function animate() {
  requestAnimationFrame(animate);
  updatePlayer();
  renderer.render(scene, camera);
}

animate();

// LOADING
setTimeout(() => {
  document.getElementById('loading').style.display = 'none';
}, 2000);

// RESIZE
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const lobby = document.getElementById('lobby');

document.getElementById('startGame').onclick = () => {
  lobby.style.display = 'none';

  document.getElementById('hud').style.display = 'block';
  document.getElementById('controls').style.display = 'block';
  document.getElementById('crosshair').style.display = 'block';
};

document.getElementById('characterBtn').onclick = () => {
  document.getElementById('selection').innerText =
    'CHARACTER: SOLDIER';
};

document.getElementById('weaponBtn').onclick = () => {
  document.getElementById('selection').innerText =
    'WEAPON: ASSAULT RIFLE';
};
