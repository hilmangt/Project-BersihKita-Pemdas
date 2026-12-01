/* =========================================================
   BersihKita — Model 3D Interaktif Prototype Bank Sampah
   (Visualisasi 3D Three.js untuk unit prototipe Raspberry Pi)
   ========================================================= */

(function initPrototype3D() {
  const container = document.getElementById("prototype3dCanvas");
  if (!container) return;

  // Tampilkan pesan fallback jika library Three.js gagal dimuat (misal offline)
  if (typeof THREE === "undefined") {
    container.innerHTML =
      '<div class="proto3d-fallback">Gagal memuat library 3D (Three.js). Pastikan koneksi internet aktif untuk memuat tampilan 3D interaktif.</div>';
    return;
  }

  /* ---------- 1. Inisialisasi Scene, Kamera, dan Renderer ---------- */
  const scene = new THREE.Scene();

  const width = container.clientWidth || 560;
  const height = container.clientHeight || 430;

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  const DEFAULT_CAM_POS = new THREE.Vector3(2.85, 1.85, 3.65);
  const DEFAULT_TARGET = new THREE.Vector3(0, 1.05, 0);
  camera.position.copy(DEFAULT_CAM_POS);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if ("outputEncoding" in renderer) {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }
  container.appendChild(renderer.domElement);

  /* ---------- 2. Kontrol Orbit Kamera (Putar & Zoom) ---------- */
  let controls = null;
  if (typeof THREE.OrbitControls === "function") {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.15;
    controls.update();
  }

  /* ---------- 3. Pencahayaan (Lighting) ---------- */
  const hemiLight = new THREE.HemisphereLight(0xf4fbff, 0x3b4a42, 0.9);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(4.5, 6.5, 5.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 18;
  keyLight.shadow.camera.left = -2.5;
  keyLight.shadow.camera.right = 2.5;
  keyLight.shadow.camera.top = 3;
  keyLight.shadow.camera.bottom = -1;
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xbbe6ff, 0.45);
  fillLight.position.set(-4, 3, -3);
  scene.add(fillLight);

  /* ---------- 4. Alas Bayangan & Lingkaran Dekoratif Lantai ---------- */
  const floorGeo = new THREE.CircleGeometry(2.4, 48);
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.2 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  scene.add(floor);

  const ringGeo = new THREE.RingGeometry(1.45, 1.49, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x247a50,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.002;
  scene.add(ring);

  /* ---------- 5. Helper Pembuat Tekstur Stiker 2D ke 3D ---------- */
  function makeStickerTexture(drawFn, w = 256, h = 160) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    if ("encoding" in tex) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Tekstur stiker logo Samsung
  const samsungTex = makeStickerTexture((ctx, w, h) => {
    ctx.fillStyle = "#1428a0";
    ctx.font = "bold 38px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SAMSUNG", w / 2, h / 2 + 2);
  });

  // Tekstur stiker Samsung Innovation Campus Batch 4
  const sicTex = makeStickerTexture((ctx, w, h) => {
    ctx.fillStyle = "#1428a0";
    ctx.font = "bold 28px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Samsung", w / 2, 46);
    ctx.fillText("Innovation", w / 2, 80);
    ctx.fillText("Campus", w / 2, 114);
    ctx.fillStyle = "#247a50";
    ctx.fillRect(w / 2 - 48, 128, 96, 20);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Inter, Arial, sans-serif";
    ctx.fillText("BATCH 4", w / 2, 142);
  });

  // Tekstur stiker BIONA Smart Bin
  const bionaTex = makeStickerTexture((ctx, w, h) => {
    ctx.fillStyle = "#2e8b5b";
    ctx.fillRect(36, 44, 62, 74);
    ctx.fillStyle = "#1f6a44";
    ctx.fillRect(30, 34, 74, 14);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("♻", 67, 92);

    ctx.fillStyle = "#18261f";
    ctx.font = "bold 28px Inter, Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("BIONA", 116, 82);
    ctx.fillStyle = "#2e8b5b";
    ctx.font = "bold 13px Inter, Arial, sans-serif";
    ctx.fillText("Smart Bin", 116, 104);
  });

  /* ---------- 6. Material Permukaan Kabinet ---------- */
  const blackBodyMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.62,
    metalness: 0.14,
  });

  const blackInteriorMat = new THREE.MeshStandardMaterial({
    color: 0x12151a,
    roughness: 0.8,
    metalness: 0.08,
  });

  const blueFrontMat = new THREE.MeshStandardMaterial({
    color: 0x1a46d8,
    roughness: 0.35,
    metalness: 0.12,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd0d7e2,
    roughness: 0.24,
    metalness: 0.88,
  });

  const darkRubberMat = new THREE.MeshStandardMaterial({
    color: 0x111317,
    roughness: 0.85,
    metalness: 0.05,
  });

  /* ---------- 7. Konstruksi Bodi Utama Kabinet ---------- */
  const cabinet = new THREE.Group();
  scene.add(cabinet);

  // Ukuran proporsional kabinet prototipe
  const W = 1.48; // Lebar
  const H = 2.02; // Tinggi bodi tanpa roda
  const D = 1.38; // Kedalaman
  const T = 0.045; // Ketebalan dinding
  const WHEEL_H = 0.16;

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = WHEEL_H;
  cabinet.add(bodyGroup);

  // Helper membuat balok 3D dengan bayangan aktif
  function addBox(parent, w, h, d, x, y, z, mat, cast = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Dinding luar hitam (kiri, kanan, belakang, atas, bawah)
  const shellParts = [];
  shellParts.push(addBox(bodyGroup, T, H, D, -W / 2 + T / 2, H / 2, 0, blackBodyMat));
  shellParts.push(addBox(bodyGroup, T, H, D, W / 2 - T / 2, H / 2, 0, blackBodyMat));
  shellParts.push(addBox(bodyGroup, W - T * 2, H, T, 0, H / 2, -D / 2 + T / 2, blackBodyMat));
  shellParts.push(addBox(bodyGroup, W, T, D, 0, H - T / 2, 0, blackBodyMat));
  shellParts.push(addBox(bodyGroup, W, T, D, 0, T / 2, 0, blackBodyMat));

  // Sekat pemisah antara kompartemen atas (elektronik) dan bawah (tempat sampah)
  const midShelfY = 1.18;
  addBox(bodyGroup, W - T * 2, 0.035, D - T, 0, midShelfY, 0, blackInteriorMat);

  // Celah/zona tengah bagian depan untuk sensor deteksi sampah
  addBox(
    bodyGroup,
    W - 0.02,
    0.2,
    0.04,
    0,
    1.21,
    D / 2 - 0.04,
    blackInteriorMat
  );

  // Modul sensor ultrasonik & indikator LED di tengah
  const sensorHousing = addBox(
    bodyGroup,
    0.26,
    0.07,
    0.04,
    0,
    1.21,
    D / 2 - 0.018,
    blackBodyMat,
    false
  );
  [-0.055, 0.055].forEach((sx) => {
    const eye = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.02, 20),
      metalMat
    );
    eye.rotation.x = Math.PI / 2;
    eye.position.set(sx, 0, 0.022);
    sensorHousing.add(eye);
  });

  const ledMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.012, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x38ef7d })
  );
  ledMesh.position.set(0.105, 0, 0.024);
  sensorHousing.add(ledMesh);

  // Pegangan (handle) cekung di sisi kanan & kiri atas
  [W / 2 + 0.001, -W / 2 - 0.001].forEach((hx) => {
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.055, 0.22),
      blackInteriorMat
    );
    handle.position.set(hx, H - 0.16, -0.18);
    bodyGroup.add(handle);
  });

  /* ---------- 8. Pintu Atas (Kompartemen Elektronik + Stiker + Kunci) ---------- */
  const topDoorH = 0.68;
  const topDoorPivot = new THREE.Group();
  topDoorPivot.position.set(-W / 2, H - topDoorH / 2 - 0.01, D / 2);
  bodyGroup.add(topDoorPivot);

  const topDoorMesh = addBox(
    topDoorPivot,
    W,
    topDoorH,
    0.04,
    W / 2,
    0,
    0.01,
    blueFrontMat
  );

  // Menempelkan 3 stiker pada pintu atas
  function addSticker(tex, w, h, x, y) {
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    s.position.set(x, y, 0.032);
    topDoorPivot.add(s);
  }
  addSticker(samsungTex, 0.26, 0.14, W * 0.16, 0.04);
  addSticker(sicTex, 0.3, 0.2, W * 0.5, 0.06);
  addSticker(bionaTex, 0.28, 0.16, W * 0.84, 0.04);

  // Silinder kunci & anak kunci menggantung
  const topLock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.035, 20),
    metalMat
  );
  topLock.rotation.x = Math.PI / 2;
  topLock.position.set(W * 0.5, -0.18, 0.035);
  topDoorPivot.add(topLock);

  const keyHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.045, 0.008),
    metalMat
  );
  keyHead.position.set(W * 0.5, -0.22, 0.055);
  topDoorPivot.add(keyHead);

  const keyBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.07, 0.006),
    metalMat
  );
  keyBlade.position.set(W * 0.5, -0.27, 0.055);
  topDoorPivot.add(keyBlade);

  /* ---------- 9. Pintu Bawah (Kompartemen Wadah Sampah + Knob Perak) ---------- */
  const botDoorH = 1.09;
  const botDoorPivot = new THREE.Group();
  botDoorPivot.position.set(-W / 2, botDoorH / 2 + 0.015, D / 2);
  bodyGroup.add(botDoorPivot);

  addBox(botDoorPivot, W, botDoorH, 0.04, W / 2, 0, 0.01, blueFrontMat);

  const botKnobBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.03, 0.025, 20),
    metalMat
  );
  botKnobBase.rotation.x = Math.PI / 2;
  botKnobBase.position.set(W * 0.5, 0.04, 0.035);
  botDoorPivot.add(botKnobBase);

  const botKnobTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 20, 20),
    metalMat
  );
  botKnobTip.position.set(W * 0.5, 0.04, 0.052);
  botDoorPivot.add(botKnobTip);

  /* ---------- 10. Komponen Internal (Terlihat Saat Pintu Dibuka / Mode X-Ray) ---------- */
  // Board Raspberry Pi di kompartemen atas
  const rpiGroup = new THREE.Group();
  rpiGroup.position.set(-0.15, midShelfY + 0.06, 0.05);
  bodyGroup.add(rpiGroup);

  const pcbMat = new THREE.MeshStandardMaterial({
    color: 0x1b8a4b,
    roughness: 0.45,
    metalness: 0.2,
  });
  addBox(rpiGroup, 0.42, 0.018, 0.28, 0, 0, 0, pcbMat, false); // Board PCB hijau
  addBox(rpiGroup, 0.08, 0.06, 0.07, 0.17, 0.035, -0.07, metalMat, false); // Port USB/LAN
  addBox(rpiGroup, 0.08, 0.06, 0.07, 0.17, 0.035, 0.04, metalMat, false); // Port USB
  addBox(rpiGroup, 0.09, 0.015, 0.09, -0.02, 0.015, 0, blackBodyMat, false); // Chip prosesor
  addBox(
    rpiGroup,
    0.24,
    0.025,
    0.03,
    -0.04,
    0.02,
    -0.1,
    new THREE.MeshStandardMaterial({ color: 0xe6b800, metalness: 0.7 }),
    false
  ); // Deretan pin GPIO

  // Modul kamera di bagian dalam atas
  const camModule = addBox(
    bodyGroup,
    0.14,
    0.09,
    0.09,
    0.25,
    midShelfY + 0.18,
    0.22,
    blackBodyMat,
    false
  );
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.03, 18),
    metalMat
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0, 0.05);
  camModule.add(lens);

  // Wadah penampung sampah di kompartemen bawah
  const binGroup = new THREE.Group();
  binGroup.position.set(0, 0.46, 0);
  bodyGroup.add(binGroup);

  const binMat = new THREE.MeshStandardMaterial({
    color: 0x247a50,
    roughness: 0.5,
    metalness: 0.05,
  });
  addBox(binGroup, 0.96, 0.72, 0.88, 0, 0, 0, binMat, false);
  addBox(binGroup, 1.02, 0.05, 0.94, 0, 0.36, 0, blackBodyMat, false);

  /* ---------- 11. Empat Roda Caster di Bagian Bawah ---------- */
  const wheelPositions = [
    [-W / 2 + 0.14, D / 2 - 0.14],
    [W / 2 - 0.14, D / 2 - 0.14],
    [-W / 2 + 0.14, -D / 2 + 0.14],
    [W / 2 - 0.14, -D / 2 + 0.14],
  ];

  wheelPositions.forEach(([wx, wz]) => {
    const caster = new THREE.Group();
    caster.position.set(wx, 0, wz);

    // Dudukan logam roda
    const bracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.07, 0.08),
      metalMat
    );
    bracket.position.y = WHEEL_H - 0.035;
    caster.add(bracket);

    // Ban karet roda
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.045, 20),
      darkRubberMat
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.y = 0.06;
    wheel.castShadow = true;
    caster.add(wheel);

    // Poros as roda
    const axle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.055, 12),
      metalMat
    );
    axle.rotation.z = Math.PI / 2;
    axle.position.y = 0.06;
    caster.add(axle);

    cabinet.add(caster);
  });

  /* ---------- 12. Tombol Kontrol Interaktif (Auto-Putar, Buka Pintu, X-Ray, Reset) ---------- */
  let doorsOpen = false;
  let xrayMode = false;
  let doorAnimProgress = 0;

  const btnRotate = document.getElementById("btnProtoRotate");
  const btnDoors = document.getElementById("btnProtoDoors");
  const btnXray = document.getElementById("btnProtoXray");
  const btnReset = document.getElementById("btnProtoReset");

  // Tombol toggle rotasi otomatis 360 derajat
  if (btnRotate && controls) {
    btnRotate.addEventListener("click", () => {
      controls.autoRotate = !controls.autoRotate;
      btnRotate.classList.toggle("active", controls.autoRotate);
    });
  }

  // Tombol buka/tutup kedua pintu kabinet
  if (btnDoors) {
    btnDoors.addEventListener("click", () => {
      doorsOpen = !doorsOpen;
      btnDoors.classList.toggle("active", doorsOpen);
      btnDoors.textContent = doorsOpen ? "🚪 Tutup Pintu" : "🚪 Buka Pintu";
    });
  }

  // Tombol mode transparan (X-Ray) untuk melihat komponen di dalam kabinet
  if (btnXray) {
    btnXray.addEventListener("click", () => {
      xrayMode = !xrayMode;
      btnXray.classList.toggle("active", xrayMode);
      [blackBodyMat, blueFrontMat].forEach((m) => {
        m.transparent = xrayMode;
        m.opacity = xrayMode ? 0.32 : 1.0;
        m.depthWrite = !xrayMode;
      });
    });
  }

  // Tombol kembalikan posisi kamera ke sudut awal
  if (btnReset && controls) {
    btnReset.addEventListener("click", () => {
      camera.position.copy(DEFAULT_CAM_POS);
      controls.target.copy(DEFAULT_TARGET);
      controls.update();
    });
  }

  /* ---------- 13. Penyesuaian Ukuran Kanvas Saat Window Di-resize ---------- */
  window.addEventListener("resize", () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  /* ---------- 14. Loop Animasi Frame-by-Frame ---------- */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();

    // Animasi halus membuka/menutup engsel pintu atas dan bawah
    const targetDoor = doorsOpen ? 1 : 0;
    doorAnimProgress += (targetDoor - doorAnimProgress) * Math.min(1, dt * 6);
    const angle = -doorAnimProgress * (Math.PI * 0.56);
    topDoorPivot.rotation.y = angle;
    botDoorPivot.rotation.y = angle * 0.92;

    // Efek lampu LED sensor berkedip hijau lembut
    const t = clock.elapsedTime;
    ledMesh.material.color.setHex(
      Math.sin(t * 4) > 0 ? 0x38ef7d : 0x1b8a4b
    );

    if (controls) controls.update();
    renderer.render(scene, camera);
  }

  animate();
})();