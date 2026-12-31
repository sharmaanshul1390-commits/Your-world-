
import * as THREE from 'three';

// ================= SCENE =================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b9d5);
scene.fog = new THREE.Fog(0x87b9d5, 40, 160);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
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
  new THREE.MeshStandardMaterial({ color: 0x527b3b })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ================= PLAYER =================
const player = new THREE.Group();

const soldierMat = new THREE.MeshStandardMaterial({ color: 0x354b35 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x202a25 });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xc58e68 });
const vestMat = new THREE.MeshStandardMaterial({ color: 0x4b4931 });
const helmetMat = new THREE.MeshStandardMaterial({ color: 0x263d2c });

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.42, 0.75, 5, 10), soldierMat
);
body.position.y = 1.25;
player.add(body);

const vest = new THREE.Mesh(
  new THREE.BoxGeometry(0.78, 0.65, 0.48), vestMat
);
vest.position.set(0, 1.35, -0.02);
player.add(vest);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.3, 20, 16), skinMat
);
head.position.y = 2.05;
player.add(head);

const helmet = new THREE.Mesh(
  new THREE.SphereGeometry(0.34, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
  helmetMat
);
helmet.position.y = 2.17;
player.add(helmet);

const backpack = new THREE.Mesh(
  new THREE.BoxGeometry(0.55, 0.75, 0.3), darkMat
);
backpack.position.set(0, 1.35, 0.38);
player.add(backpack);

const leftArm = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.13, 0.65, 4, 8), soldierMat
);
leftArm.position.set(-0.52, 1.25, -0.05);
player.add(leftArm);

const rightArm = leftArm.clone();
rightArm.position.x = 0.52;
player.add(rightArm);

const leftLeg = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.17, 0.65, 4, 8), darkMat
);
leftLeg.position.set(-0.23, 0.42, 0);
player.add(leftLeg);

const rightLeg = leftLeg.clone();
rightLeg.position.x = 0.23;
player.add(rightLeg);

// ================= WEAPON =================
const gun = new THREE.Group();

const gunBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.18, 0.2, 0.9),
  new THREE.MeshStandardMaterial({ color: 0x252525 })
);
gunBody.position.z = -0.25;
gun.add(gunBody);

const barrel = new THREE.Mesh(
  new THREE.CylinderGeometry(0.045, 0.045, 0.55, 12),
  new THREE.MeshStandardMaterial({ color: 0x555555 })
);
barrel.rotation.x = Math.PI / 2;
barrel.position.z = -0.85;
gun.add(barrel);

const grip = new THREE.Mesh(
  new THREE.BoxGeometry(0.12, 0.35, 0.15), darkMat
);
grip.position.set(0, -0.25, -0.15);
gun.add(grip);

gun.position.set(0.5, 1.35, -0.4);
player.add(gun);

player.traverse(p => {
  if (p.isMesh) {
    p.castShadow = true;
    p.receiveShadow = true;
  }
});

scene.add(player);

// ================= CHARACTER SELECTION =================
const characterOptions = [
  { name: 'GREEN SOLDIER', body: 0x354b35, vest: 0x4b4931, legs: 0x202a25, helmet: 0x263d2c },
  { name: 'BLUE SOLDIER', body: 0x263f68, vest: 0x19345c, legs: 0x17243c, helmet: 0x142b4a },
  { name: 'DESERT SOLDIER', body: 0xb99a65, vest: 0x80683e, legs: 0x655238, helmet: 0x80683e }
];

let selectedCharacter = 0;

function selectCharacter(index) {
  selectedCharacter = index;
  const c = characterOptions[index];

  soldierMat.color.setHex(c.body);
  vestMat.color.setHex(c.vest);
  darkMat.color.setHex(c.legs);
  helmetMat.color.setHex(c.helmet);

  document.getElementById('selection').innerText =
    'CHARACTER: ' + c.name;
}

// ================= WEAPON SELECTION =================
const weaponOptions = [
  { name: 'ASSAULT RIFLE', length: 1, thickness: 1 },
  { name: 'PISTOL', length: 0.65, thickness: 0.75 },
  { name: 'SHOTGUN', length: 1.25, thickness: 1.2 }
];

let selectedWeapon = 0;

function selectWeapon(index) {
  selectedWeapon = index;
  const w = weaponOptions[index];

  gunBody.scale.set(w.thickness, w.thickness, w.length);
  barrel.scale.set(w.thickness, w.length, w.thickness);

  gunBody.position.z = -0.25 * w.length;
  barrel.position.z = -0.85 * w.length;

  document.getElementById('selection').innerText =
    'WEAPON: ' + w.name;
}

// ================= BUILDINGS =================
function building(x, z, w, h, d, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color })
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
    new THREE.MeshStandardMaterial({ color: 0x654321 })
  );
  trunk.position.set(x, 1, z);
  scene.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x20552b })
  );
  leaves.position.set(x, 3.5, z);
  scene.add(leaves);
}

// ================= PRACTICE TARGETS =================
const targets = [];

function createEnemy(x, z) {
  const enemy = new THREE.Group();

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.45, 0.8, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0xb52c25 })
  );
  torso.position.y = 1.1;
  enemy.add(torso);

  const enemyHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 16), skinMat
  );
  enemyHead.position.y = 2;
  enemy.add(enemyHead);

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
  'position:absolute;top:115px;left:15px;color:#ffdf55;font-weight:bold;font-size:18px;z-index:10;display:none;';
scoreText.innerText = 'SCORE: 0';
document.body.appendChild(scoreText);

// ================= CAMERA =================
let moveX = 0, moveY = 0;
let velocityY = 0, jumping = false;
let cameraYaw = 0, cameraPitch = 0.15;
let looking = false, lastTouchX = 0, lastTouchY = 0;
let gameStarted = false;

renderer.domElement.addEventListener('pointerdown', e => {
  if (!gameStarted) return;
  looking = true;
  lastTouchX = e.clientX;
  lastTouchY = e.clientY;
});

window.addEventListener('pointerup', () => looking = false);
window.addEventListener('pointercancel', () => looking = false);

renderer.domElement.addEventListener('pointermove', e => {
  if (!looking || !gameStarted) return;

  const dx = e.clientX - lastTouchX;
  const dy = e.clientY - lastTouchY;

  cameraYaw -= dx * 0.005;
  cameraPitch -= dy * 0.004;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch, -0.3, 0.8);

  lastTouchX = e.clientX;
  lastTouchY = e.clientY;
});

// ================= ANIMATION =================
const soldierClock = new THREE.Clock();

function animateSoldier() {
  const moving = Math.abs(moveX) + Math.abs(moveY) > 0.1;
  const t = soldierClock.getElapsedTime();

  if (moving) {
    const swing = Math.sin(t * 10) * 0.55;
    leftLeg.rotation.x = swing;
    rightLeg.rotation.x = -swing;
    leftArm.rotation.x = -swing * 0.7;
    rightArm.rotation.x = swing * 0.7;
  } else {
    leftLeg.rotation.x = 0;
    rightLeg.rotation.x = 0;
    leftArm.rotation.x = 0;
    rightArm.rotation.x = 0;
  }
}

// ================= PLAYER MOVEMENT =================
function updatePlayer() {
  const speed = 0.13;
  const forwardX = -Math.sin(cameraYaw);
  const forwardZ = -Math.cos(cameraYaw);
  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);

  player.position.x += (forwardX * (-moveY) + rightX * moveX) * speed;
  player.position.z += (forwardZ * (-moveY) + rightZ * moveX) * speed;

  player.position.x = THREE.MathUtils.clamp(player.position.x, -110, 110);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -110, 110);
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

  const targetPosition = new THREE.Vector3(
    player.position.x + Math.sin(cameraYaw) * 7,
    player.position.y + 3.5 + cameraPitch * 4,
    player.position.z + Math.cos(cameraYaw) * 7
  );

  camera.position.lerp(targetPosition, 0.2);
  camera.lookAt(player.position.x, player.position.y + 1.3, player.position.z);
}

// ================= JOYSTICK =================
const joystick = document.getElementById('joystick');
const stick = document.getElementById('stick');
let active = false;

joystick.addEventListener('pointerdown', e => {
  if (!gameStarted) return;
  active = true;
  joystick.setPointerCapture(e.pointerId);
  updateJoystick(e);
});

joystick.addEventListener('pointermove', e => {
  if (active) updateJoystick(e);
});

function updateJoystick(e) {
  const rect = joystick.getBoundingClientRect();
  let x = e.clientX - rect.left - rect.width / 2;
  let y = e.clientY - rect.top - rect.height / 2;
  const limit = Math.min(rect.width, rect.height) * 0.32;
  const length = Math.sqrt(x * x + y * y);

  if (length > limit) {
    x = x / length * limit;
    y = y / length * limit;
  }

  stick.style.transform = `translate(${x}px,${y}px)`;
  moveX = x / limit;
  moveY = y / limit;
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
  if (gameStarted && !jumping) {
    jumping = true;
    velocityY = 0.22;
  }
};

// ================= FIRING EFFECT =================
const flash = new THREE.Mesh(
  new THREE.SphereGeometry(0.12, 8, 8),
  new THREE.MeshBasicMaterial({ color: 0xffcc33 })
);
flash.position.set(0.5, 1.35, -1.25);
flash.visible = false;
player.add(flash);

let flashTime = 0;

const raycaster = new THREE.Raycaster();
const crosshair = document.getElementById('crosshair');

document.getElementById('fire').onclick = () => {
  if (!gameStarted) return;

  flash.visible = true;
  flashTime = 0.08;

  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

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

// ================= LOBBY =================
const lobby = document.getElementById('lobby');

selectCharacter(0);
selectWeapon(0);

document.getElementById('startGame').onclick = () => {
  gameStarted = true;
  lobby.style.display = 'none';
  document.getElementById('hud').style.display = 'block';
  document.getElementById('controls').style.display = 'block';
  crosshair.style.display = 'block';
  scoreText.style.display = 'block';
};

document.getElementById('characterBtn').onclick = () => {
  selectCharacter((selectedCharacter + 1) % characterOptions.length);
};

document.getElementById('weaponBtn').onclick = () => {
  selectWeapon((selectedWeapon + 1) % weaponOptions.length);
};

// ================= GAME LOOP =================
function animate() {
  requestAnimationFrame(animate);

  if (gameStarted) {
    updatePlayer();
    animateSoldier();

    if (flashTime > 0) {
      flashTime -= 0.016;
      if (flashTime <= 0) flash.visible = false;
    }
  } else {
    player.rotation.y = Math.sin(soldierClock.getElapsedTime() * 0.5) * 0.35;
    camera.position.set(4, 3, -6);
    camera.lookAt(0, 1.2, 0);
  }

  renderer.render(scene, camera);
}
animate();

// ================= LOADING =================
setTimeout(() => {
  document.getElementById('loading').style.display = 'none';
}, 2000);

// ================= RESIZE =================
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
