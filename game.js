
// ================= 3D SOLDIER PLAYER =================

const player = new THREE.Group();

const soldierMat = new THREE.MeshStandardMaterial({
  color: 0x354b35,
  roughness: 0.9
});

const darkMat = new THREE.MeshStandardMaterial({
  color: 0x202a25
});

const skinMat = new THREE.MeshStandardMaterial({
  color: 0xc58e68
});

// Body
const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.42, 0.75, 5, 10),
  soldierMat
);
body.position.y = 1.25;
body.castShadow = true;
player.add(body);

// Vest
const vest = new THREE.Mesh(
  new THREE.BoxGeometry(0.78, 0.65, 0.48),
  new THREE.MeshStandardMaterial({color: 0x4b4931})
);
vest.position.set(0, 1.35, -0.02);
player.add(vest);

// Head
const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.3, 20, 16),
  skinMat
);
head.position.y = 2.05;
player.add(head);

// Helmet
const helmet = new THREE.Mesh(
  new THREE.SphereGeometry(0.34, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
  new THREE.MeshStandardMaterial({color: 0x263d2c})
);
helmet.position.y = 2.17;
player.add(helmet);

// Backpack
const backpack = new THREE.Mesh(
  new THREE.BoxGeometry(0.55, 0.75, 0.3),
  darkMat
);
backpack.position.set(0, 1.35, 0.38);
player.add(backpack);

// Arms
const armGeometry = new THREE.CapsuleGeometry(0.13, 0.65, 4, 8);

const leftArm = new THREE.Mesh(armGeometry, soldierMat);
leftArm.position.set(-0.52, 1.25, -0.05);
leftArm.rotation.z = -0.15;
player.add(leftArm);

const rightArm = new THREE.Mesh(armGeometry, soldierMat);
rightArm.position.set(0.52, 1.25, -0.05);
rightArm.rotation.z = 0.15;
player.add(rightArm);

// Hands
const leftHand = new THREE.Mesh(
  new THREE.SphereGeometry(0.14, 12, 12),
  skinMat
);
leftHand.position.set(-0.54, 0.83, -0.05);
player.add(leftHand);

const rightHand = new THREE.Mesh(
  new THREE.SphereGeometry(0.14, 12, 12),
  skinMat
);
rightHand.position.set(0.54, 0.83, -0.05);
player.add(rightHand);

// Legs
const legGeometry = new THREE.CapsuleGeometry(0.17, 0.65, 4, 8);

const leftLeg = new THREE.Mesh(legGeometry, darkMat);
leftLeg.position.set(-0.23, 0.42, 0);
player.add(leftLeg);

const rightLeg = new THREE.Mesh(legGeometry, darkMat);
rightLeg.position.set(0.23, 0.42, 0);
player.add(rightLeg);

player.traverse(part => {
  if (part.isMesh) {
    part.castShadow = true;
    part.receiveShadow = true;
  }
});

scene.add(player);
