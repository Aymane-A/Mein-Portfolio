/**
 * Module : Scène 3D WebGL procédurale (Liquid Glass)
 *
 * Responsabilité :
 * Construire, éclairer, animer et libérer l'ensemble des huit sculptures
 * asymétriques en verre optique et chrome liquide qui encadrent le portfolio.
 *
 * Choix techniques :
 * - Génération 100 % procédurale (aucun fichier `.glb` ni texture externe
 *   téléchargée sur le réseau), garantissant un démarrage rapide.
 * - `MeshPhysicalMaterial` avec `transmission`, `ior`, `dispersion`,
 *   `iridescence` et `clearcoat` pour reproduire la réfraction et les reflets
 *   du verre liquide.
 * - Carte d'environnement générée sur `<canvas>` via `PMREMGenerator` pour
 *   fournir des reflets studio cohérents.
 * - Placement adaptatif calculé à partir des boîtes englobantes du texte Hero
 *   (`ResizeObserver`) afin que les objets 3D ne masquent jamais la lecture.
 *
 * Dépendances principales :
 * - `three` (WebGLRenderer, Scene, PerspectiveCamera, MeshPhysicalMaterial, PMREMGenerator)
 */

import * as THREE from 'three'

/**
 * Génère une carte d'environnement studio équirectangulaire sur `<canvas>`
 * puis la pré-filtre avec `PMREMGenerator` pour alimenter les réflexions PBR.
 *
 * @param {THREE.WebGLRenderer} renderer Instance du moteur de rendu WebGL.
 * @returns {THREE.Texture} Texture d'environnement pré-filtrée.
 */
function studioMap(renderer) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  const gradient = ctx.createLinearGradient(0, 0, 1024, 512)
  gradient.addColorStop(0, '#101d3d')
  gradient.addColorStop(0.23, '#142e65')
  gradient.addColorStop(0.48, '#0d416b')
  gradient.addColorStop(0.73, '#182c61')
  gradient.addColorStop(1, '#1b244b')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 1024, 512)

  // Bandes lumineuses verticales simulées pour créer des reflets nets sur le verre.
  for (const [x, y, w, h, color] of [
    [35, 42, 48, 330, '#f4f8ff'],
    [158, 28, 24, 398, '#20d8f3'],
    [254, 74, 44, 278, '#85bfff'],
    [374, 28, 50, 366, '#ffffff'],
    [518, 60, 24, 362, '#39cfc9'],
    [610, 42, 42, 330, '#315bd8'],
    [738, 24, 54, 390, '#f5f9ff'],
    [888, 74, 18, 286, '#ae54c5'],
    [978, 32, 10, 390, '#e6a16c'],
  ]) {
    ctx.shadowColor = color
    ctx.shadowBlur = 10
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.mapping = THREE.EquirectangularReflectionMapping
  texture.colorSpace = THREE.SRGBColorSpace
  const pmrem = new THREE.PMREMGenerator(renderer)
  const map = pmrem.fromEquirectangular(texture).texture
  texture.dispose()
  pmrem.dispose()
  return map
}

/**
 * Crée deux textures procédurales répétables (`roughnessMap` et `normalMap`)
 * simulant de légères micro-imperfections de surface sur le verre optique.
 *
 * @returns {{ roughnessMap: THREE.CanvasTexture, normalMap: THREE.CanvasTexture }}
 */
function microDetailMaps() {
  const size = 256
  const roughnessCanvas = document.createElement('canvas')
  roughnessCanvas.width = roughnessCanvas.height = size
  const roughnessContext = roughnessCanvas.getContext('2d')
  roughnessContext.fillStyle = '#f2f2f2'
  roughnessContext.fillRect(0, 0, size, size)

  const normalCanvas = document.createElement('canvas')
  normalCanvas.width = normalCanvas.height = size
  const normalContext = normalCanvas.getContext('2d')
  normalContext.fillStyle = 'rgb(128,128,255)'
  normalContext.fillRect(0, 0, size, size)

  // Générateur pseudo-aléatoire déterministe (LCG) pour obtenir le même rendu à chaque chargement.
  let seed = 193
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let i = 0; i < 180; i++) {
    const x = random() * size
    const y = random() * size
    const length = 2 + random() * 18
    const angle = (random() - 0.5) * 0.5
    roughnessContext.beginPath()
    roughnessContext.moveTo(x, y)
    roughnessContext.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length)
    roughnessContext.strokeStyle = `rgba(35,42,60,${0.04 + random() * 0.09})`
    roughnessContext.lineWidth = 0.25 + random() * 0.45
    roughnessContext.stroke()

    normalContext.beginPath()
    normalContext.moveTo(x, y)
    normalContext.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length)
    normalContext.strokeStyle = `rgba(${random() < 0.5 ? 119 : 137},${random() < 0.5 ? 119 : 137},255,.1)`
    normalContext.lineWidth = 0.3
    normalContext.stroke()
  }

  for (let i = 0; i < 54; i++) {
    const x = random() * size
    const y = random() * size
    const radius = 0.25 + random() * 0.55
    roughnessContext.beginPath()
    roughnessContext.arc(x, y, radius, 0, Math.PI * 2)
    roughnessContext.fillStyle = 'rgba(25,35,55,.08)'
    roughnessContext.fill()

    normalContext.beginPath()
    normalContext.arc(x, y, radius, 0, Math.PI * 2)
    normalContext.fillStyle = 'rgba(139,133,255,.035)'
    normalContext.fill()
  }

  const roughnessMap = new THREE.CanvasTexture(roughnessCanvas)
  const normalMap = new THREE.CanvasTexture(normalCanvas)
  for (const texture of [roughnessMap, normalMap]) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(3, 3)
    texture.generateMipmaps = true
    texture.minFilter = THREE.LinearMipmapLinearFilter
  }
  return { roughnessMap, normalMap }
}

/**
 * Construit un disque organique déformé à partir d'une géométrie de révolution (`LatheGeometry`).
 *
 * @param {number} seed Décalage de phase pour varier la forme entre deux disques.
 * @returns {THREE.LatheGeometry}
 */
function discGeometry(seed) {
  const profile = [
    [0, -0.3],
    [0.72, -0.3],
    [0.91, -0.23],
    [1, -0.12],
    [1.05, 0],
    [1, 0.12],
    [0.91, 0.23],
    [0.72, 0.3],
    [0, 0.3],
  ]
  const geometry = new THREE.LatheGeometry(
    profile.map(([r, z]) => new THREE.Vector2(r, z)),
    96,
  )
  geometry.rotateX(Math.PI / 2)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const a = Math.atan2(y, x)
    const warp = 1 + 0.085 * Math.sin(3 * a + seed) + 0.045 * Math.cos(5 * a - seed)
    p.setXYZ(i, x * warp, y * (1 + 0.05 * Math.sin(a * 2 + seed)), z + 0.035 * Math.sin(a * 4 + seed))
  }
  geometry.computeVertexNormals()

  // Lissage des normales au pôle central du lathe pour éviter un artefact en étoile.
  const normals = geometry.attributes.normal
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const radius = Math.hypot(x, y)
    if (radius >= 0.9 || Math.abs(z) < 0.2) continue
    const blend = THREE.MathUtils.smoothstep(radius, 0.68, 0.9)
    const nx = normals.getX(i) * blend,
      ny = normals.getY(i) * blend
    const nz = THREE.MathUtils.lerp(Math.sign(z), normals.getZ(i), blend)
    const length = Math.hypot(nx, ny, nz) || 1
    normals.setXYZ(i, nx / length, ny / length, nz / length)
  }
  return geometry
}

/**
 * Construit le cerclage chromé qui suit exactement le contour ondulé d'un disque.
 *
 * @param {number} seed Même phase que `discGeometry` pour aligner le bord.
 * @returns {THREE.TubeGeometry}
 */
function discRimGeometry(seed) {
  const points = []
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2
    const warp = 1 + 0.085 * Math.sin(3 * a + seed) + 0.045 * Math.cos(5 * a - seed)
    points.push(
      new THREE.Vector3(
        1.035 * Math.cos(a) * warp,
        1.035 * Math.sin(a) * (1 + 0.05 * Math.sin(a * 2 + seed)),
        0.035 * Math.sin(a * 4 + seed),
      ),
    )
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true, 'centripetal'), 144, 0.045, 10, true)
}

/**
 * Construit un anneau fermé fluide par extrusion tubulaire le long d'une spline de Catmull-Rom.
 *
 * @param {number} seed Phase de déformation.
 * @returns {THREE.TubeGeometry}
 */
function ringGeometry(seed) {
  const points = []
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2
    const r = 1.03 + 0.12 * Math.sin(a * 3 + seed) + 0.07 * Math.cos(a * 5 - seed)
    points.push(
      new THREE.Vector3(
        Math.cos(a) * r,
        Math.sin(a) * r * (0.78 + 0.08 * Math.sin(a + seed)),
        0.17 * Math.sin(a * 2 + seed),
      ),
    )
  }
  const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true, 'centripetal'), 160, 0.25, 16, true)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    p.setXYZ(i, x, y, z * (1 + 0.12 * Math.sin(Math.atan2(y, x) * 4 + seed)))
  }
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Construit une capsule allongée et courbée.
 *
 * @param {number} seed Phase de courbure.
 * @returns {THREE.CapsuleGeometry}
 */
function capsuleGeometry(seed) {
  const geometry = new THREE.CapsuleGeometry(0.49, 1.25, 16, 32)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    p.setXYZ(i, x * (1 + 0.14 * Math.sin(y * 1.9 + seed)) + 0.13 * y * y, z + 0.16 * Math.sin(y * 1.7 + seed), y)
  }
  // Réoriente la capsule verticalement après déformation sur Z.
  geometry.rotateX(-Math.PI / 2)
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Construit un ruban hélicoïdal ouvert.
 *
 * @returns {THREE.TubeGeometry}
 */
function twistGeometry() {
  const points = []
  for (let i = 0; i < 70; i++) {
    const a = (i / 69) * Math.PI * 1.72
    points.push(new THREE.Vector3(0.82 * Math.cos(a), 1.2 * (i / 69 - 0.5), 0.75 * Math.sin(a)))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, 0.23, 16, false)
}

/**
 * Construit une goutte organique à partir d'une sphère modulée par des harmoniques trigonométriques.
 *
 * @param {number} seed Phase de modulation.
 * @returns {THREE.SphereGeometry}
 */
function liquidGeometry(seed) {
  const geometry = new THREE.SphereGeometry(1, 48, 32)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const swell =
      1 +
      0.12 * Math.sin(3 * x + 2 * y + seed) * Math.cos(4 * z - y) +
      0.09 * Math.sin(5 * y - 2 * z + seed * 2)
    p.setXYZ(i, x * swell, y * swell, z * swell)
  }
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Initialise et démarre la scène 3D Liquid Glass sur le `<canvas>` fourni.
 *
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas Élément canvas cible.
 * @param {boolean} options.reducedMotion Désactive la boucle continue et la parallaxe souris si `true`.
 * @returns {Promise<{
 *   setProgress: (value: number) => void,
 *   setProject: (value: number) => void,
 *   dispose: () => void
 * }>} Contrôleur de la scène 3D.
 */
export async function createLiquidGlassScene({ canvas, reducedMotion }) {
  // Initialisation du moteur WebGL avec canal alpha pour laisser transparaître le fond papier.
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.78

  const scene = new THREE.Scene()
  const studio = studioMap(renderer)
  const microDetail = microDetailMaps()
  scene.environment = studio

  // Caméra perspective à focale 35° offrant peu de distorsion sur les bords.
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
  camera.position.z = 16

  // Éclairage d'appoint : lumière ambiante douce + 4 lumières directionnelles colorées.
  scene.add(new THREE.AmbientLight('#c6c7ea', 0.28))
  for (const [color, intensity, x, y, z] of [
    ['#f5f9ff', 1.45, -5, 7, 8],
    ['#27ddff', 1.65, 5, -1, 5],
    ['#3865df', 1.7, -5, -3, 3],
    ['#ba68d6', 0.55, 6, 5, -1],
  ]) {
    const light = new THREE.DirectionalLight(color, intensity)
    light.position.set(x, y, z)
    scene.add(light)
  }

  // Matériau physique principal reproduisant le verre optique réfractif et iridescent.
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#e2f1ff',
    metalness: 0,
    roughness: 0.04,
    transmission: 1,
    thickness: 3.6,
    ior: 1.45,
    dispersion: 2.2,
    attenuationColor: '#6d9be0',
    attenuationDistance: 5.6,
    iridescence: 1,
    iridescenceIOR: 1.42,
    iridescenceThicknessRange: [220, 700],
    envMapIntensity: 1.05,
    clearcoat: 0.82,
    clearcoatRoughness: 0.055,
    specularIntensity: 0.58,
    specularColor: '#ffffff',
    transparent: false,
    opacity: 1,
    depthWrite: true,
    roughnessMap: microDetail.roughnessMap,
    normalMap: microDetail.normalMap,
    normalScale: new THREE.Vector2(0.006, 0.006),
  })

  // Variantes chromatiques dérivées du matériau de base par clonage.
  const cyanGlass = glass.clone()
  cyanGlass.roughness = 0.065
  cyanGlass.thickness = 3.6
  cyanGlass.ior = 1.45
  cyanGlass.dispersion = 2.2
  cyanGlass.attenuationColor.set('#72b5d7')
  cyanGlass.attenuationDistance = 4.5

  const roseGlass = glass.clone()
  roseGlass.color.set('#c5eaff')
  roseGlass.attenuationColor.set('#398cc7')
  roseGlass.attenuationDistance = 4.3

  const prismGlass = glass.clone()
  prismGlass.color.set('#dceeff')
  prismGlass.attenuationColor.set('#7db8e6')
  prismGlass.attenuationDistance = 5.7

  const warmGlass = glass.clone()
  warmGlass.attenuationColor.set('#3d6ccd')
  warmGlass.attenuationDistance = 4.7

  const ribbonGlass = cyanGlass.clone()
  ribbonGlass.color.set('#d8ebff')
  ribbonGlass.attenuationColor.set('#3b70ca')
  ribbonGlass.attenuationDistance = 4.7

  const chrome = new THREE.MeshPhysicalMaterial({
    color: '#bdc9e8',
    metalness: 0.58,
    roughness: 0.045,
    iridescence: 0.85,
    iridescenceIOR: 1.42,
    iridescenceThicknessRange: [210, 740],
    envMapIntensity: 0.85,
    clearcoat: 0.8,
    clearcoatRoughness: 0.03,
  })

  const geometries = {
    discA: discGeometry(0.3),
    discB: discGeometry(2.2),
    rimA: discRimGeometry(0.3),
    rimB: discRimGeometry(2.2),
    ringA: ringGeometry(0.4),
    ringB: ringGeometry(2.1),
    capsuleA: capsuleGeometry(0.5),
    twist: twistGeometry(),
    liquidA: liquidGeometry(0.4),
    liquidB: liquidGeometry(2.1),
  }

  const group = new THREE.Group()
  scene.add(group)

  const objects = []
  const objectMaterials = []
  let discARimMaterial

  /**
   * Instancie un objet 3D (pivot + maillage + éventuel cerclage chromé) et
   * l'enregistre dans la liste d'animation.
   */
  function add(kind, x, y, z, scale, rotation, material, mobileY) {
    const pivot = new THREE.Group()
    const objectMaterial = material.clone()
    const depthSoftness = Math.min(0.004, Math.abs(z) * 0.001)
    const edgeSoftness = Math.min(0.003, Math.max(0, Math.abs(x) - 3.5) * 0.001)
    const peripheral = kind === 'liquidA' || kind === 'twist'
    const softness = peripheral ? 0.004 : 0
    objectMaterial.roughness = Math.min(
      peripheral ? 0.07 : kind === 'ringA' || kind === 'ringB' ? 0.072 : 0.058,
      material.roughness + depthSoftness + edgeSoftness + softness,
    )
    if (kind === 'discB') {
      // Évite la concentration radiale des textures de micro-détail au pôle du lathe.
      objectMaterial.normalMap = null
      objectMaterial.roughnessMap = null
    }
    objectMaterials.push(objectMaterial)
    pivot.add(new THREE.Mesh(geometries[kind], objectMaterial))

    if (kind.startsWith('disc')) {
      const rimMaterial = kind === 'discA' ? chrome.clone() : chrome
      if (kind === 'discA') discARimMaterial = rimMaterial
      const rim = new THREE.Mesh(geometries[kind === 'discA' ? 'rimA' : 'rimB'], rimMaterial)
      pivot.add(rim)
    }
    if (kind.startsWith('ring')) {
      const glint = new THREE.Mesh(geometries[kind], chrome)
      glint.scale.setScalar(0.87)
      glint.position.z = -0.12
      pivot.add(glint)
    }

    pivot.position.set(x, y, z)
    pivot.rotation.set(...rotation)
    pivot.scale.setScalar(scale)
    group.add(pivot)
    geometries[kind].computeBoundingSphere()
    objects.push({
      pivot,
      kind,
      x,
      y,
      z,
      scale,
      rotation,
      mobileY,
      radius: geometries[kind].boundingSphere.radius * scale,
    })
  }

  // Placement des 4 sculptures côté gauche et des 4 sculptures côté droit.
  add('discA', -5.35, 1.9, 1.1, 1.55, [-0.35, 0.48, -0.28], glass, -2.25)
  add('ringA', -6.45, -0.65, -0.9, 1.75, [0.18, -0.38, 0.48], cyanGlass, -4.45)
  add('capsuleA', -3.95, -2.25, 1.5, 1.05, [0.35, 0.2, -1], roseGlass, -5.25)
  add('liquidA', -7.15, 2.8, -0.8, 0.88, [0.35, -0.2, 0.12], prismGlass, -1.1)
  add('ringB', 5.35, 1.78, 0.4, 1.65, [0.26, -0.52, 0.24], cyanGlass, -2.5)
  add('twist', 6.05, -0.15, 1.55, 1.2, [-0.2, 0.55, 0.72], ribbonGlass, -3.85)
  add('discB', 4.8, -2.35, -0.7, 1.6, [-0.3, 0.4, -0.32], roseGlass, -5.4)
  add('liquidB', 6.95, 3.15, -1.25, 0.95, [0.2, 0.4, -0.2], warmGlass, -1.2)

  const skillBlueRim = new THREE.Color('#3264bd')
  const baseChromeColor = chrome.color.clone()
  const aboutPastelChrome = new THREE.Color('#dce7f8')
  const aboutPastelColor = new THREE.Color('#eef6ff')
  const aboutPastelAttenuation = new THREE.Color('#a7d0ef')
  const baseMaterials = objectMaterials.map((m) => ({
    color: m.color.clone(),
    attenuationColor: m.attenuationColor.clone(),
    attenuationDistance: m.attenuationDistance,
    envMapIntensity: m.envMapIntensity,
  }))

  const aboutOffsets = {
    ringB: [0.12, 0.15],
    twist: [0.15, -0.08],
    discB: [0.18, 0.55],
    liquidB: [-0.25, -0.25],
  }

  let progress = 0
  let project = 0
  let raf = 0
  let disposed = false
  let pointerX = 0
  let pointerY = 0
  let smoothX = 0
  let smoothY = 0
  let placement = {
    width: innerWidth,
    height: innerHeight,
    focal: 1,
    safeLeft: 0,
    safeRight: innerWidth,
    safeBottom: 0,
    headerBottom: 0,
  }
  const edgeFractions = {
    discA: 0.16,
    ringA: 0.13,
    capsuleA: 0.18,
    liquidA: 0.08,
    ringB: 0.16,
    twist: 0.13,
    discB: 0.18,
    liquidB: 0.08,
  }
  const clock = new THREE.Clock()

  const onPointer = (event) => {
    pointerX = (event.clientX / innerWidth) * 2 - 1
    pointerY = (event.clientY / innerHeight) * 2 - 1
  }
  if (!reducedMotion) addEventListener('pointermove', onPointer, { passive: true })

  /**
   * Calcule la pose de chaque objet selon la progression du scroll, la taille
   * d'écran et la parallaxe souris, puis dessine une image WebGL.
   */
  function render() {
    if (disposed) return

    const mobile = innerWidth < 700
    const tablet = innerWidth >= 700 && innerWidth < 1024
    const t = reducedMotion ? 0 : clock.getElapsedTime()

    // Poids d'interpolation lissés (`smoothstep`) correspondant à chacune des 6 sections.
    const travel = Math.min(1, Math.max(0, progress))
    const aboutBlend =
      THREE.MathUtils.smoothstep(progress, 0.35, 1) *
      (1 - THREE.MathUtils.smoothstep(progress, 1.7, 2.25))
    const sectionScaleBlend =
      THREE.MathUtils.smoothstep(progress, 0.35, 1.05) *
      (1 - THREE.MathUtils.smoothstep(progress, 2.7, 3.2))
    const skillGlassBlend =
      THREE.MathUtils.smoothstep(progress, 1.7, 2) *
      (1 - THREE.MathUtils.smoothstep(progress, 2.9, 3.2))
    const projectsBlend =
      THREE.MathUtils.smoothstep(progress, 2.55, 3) *
      (1 - THREE.MathUtils.smoothstep(progress, 3.7, 4.15))
    const journeyBlend =
      THREE.MathUtils.smoothstep(progress, 3.55, 4) *
      (1 - THREE.MathUtils.smoothstep(progress, 4.7, 5.15))
    const contactBlend = THREE.MathUtils.smoothstep(progress, 4.55, 5)

    // Adaptation chromatique douce des matériaux selon la section active.
    chrome.color.copy(baseChromeColor).lerp(aboutPastelChrome, aboutBlend * 0.7)
    discARimMaterial.color.copy(baseChromeColor).lerp(skillBlueRim, skillGlassBlend)
    objectMaterials.forEach((m, i) => {
      const base = baseMaterials[i]
      m.color.copy(base.color).lerp(aboutPastelColor, aboutBlend * 0.65)
      m.attenuationColor.copy(base.attenuationColor).lerp(aboutPastelAttenuation, aboutBlend * 0.82)
      m.attenuationDistance = base.attenuationDistance + aboutBlend * 4.2
      m.envMapIntensity = base.envMapIntensity - aboutBlend * 0.22
    })
    objectMaterials[3].attenuationColor.lerp(skillBlueRim, skillGlassBlend)
    objectMaterials[3].attenuationDistance -= skillGlassBlend * 0.85

    // Lissage exponentiel du mouvement de souris (amortissement).
    smoothX += (pointerX - smoothX) * 0.035
    smoothY += (pointerY - smoothY) * 0.035

    objects.forEach(({ pivot, kind, x, y, z, scale, rotation, mobileY, radius }, i) => {
      const side = x < 0 ? -1 : 1
      const isLargeRight = kind === 'ringB' || kind === 'discB'
      const skillFloatSpeed = side < 0 ? 0.36 + i * 0.06 : isLargeRight ? 0.24 + i * 0.02 : 0.31 + i * 0.03
      const skillFloatY =
        Math.sin(t * skillFloatSpeed + i * 2.1) *
        (side < 0 ? 0.08 : isLargeRight ? 0.055 : 0.07) *
        skillGlassBlend
      const skillFloatZ = Math.cos(t * (skillFloatSpeed * 0.82) + i * 1.4) * 0.05 * skillGlassBlend

      pivot.position.z =
        z + Math.sin(t * 0.37 + i) * 0.12 + Math.cos(t * 0.26 + i * 1.3) * 0.035 * aboutBlend + skillFloatZ

      if (mobile) {
        pivot.position.x = x * 0.36 + side * travel * 0.18 + smoothX * 0.08 * (i % 2 ? -1 : 1)
        pivot.position.y =
          mobileY -
          aboutBlend * 0.45 -
          skillGlassBlend * 0.65 -
          projectsBlend * 0.85 -
          journeyBlend * 1.1 -
          contactBlend * 2.4 +
          Math.sin(t * (0.43 + i * 0.027) + i * 1.7) * 0.12 +
          skillFloatY * 0.6 +
          smoothY * 0.13
        if (travel < 1) {
          const distance = camera.position.z - pivot.position.z
          const top = placement.height / 2 - ((pivot.position.y + radius * 0.75) * placement.focal) / distance
          if (top < placement.safeBottom + 18) {
            pivot.position.y -= ((placement.safeBottom + 18 - top) * distance) / placement.focal
          }
        }
      } else {
        const distance = camera.position.z - pivot.position.z
        const radiusPx = (radius * placement.focal) / distance
        const desired =
          side < 0 ? placement.width * edgeFractions[kind] : placement.width * (1 - edgeFractions[kind])
        const center =
          side < 0
            ? Math.min(desired, placement.safeLeft - radiusPx - 32)
            : Math.max(desired, placement.safeRight + radiusPx + 32)

        const [ox, oy] = aboutOffsets[kind] ?? [0, 0]
        const aboutOffsetX = side < 0 ? -aboutBlend * 4.8 : aboutBlend * ox
        const skillOffsetX = side < 0 ? skillGlassBlend * 1.35 : -skillGlassBlend * 0.15
        const projectsOffsetX = side > 0 ? projectsBlend * 1.15 : -projectsBlend * 1.45
        const journeyOffsetX = side > 0 ? journeyBlend * 0.35 : -journeyBlend * 3.8
        const contactOffsetX = side > 0 ? contactBlend * 0.55 : -contactBlend * 3.8

        pivot.position.x =
          ((center - placement.width / 2) * distance) / placement.focal +
          side * travel * 0.65 +
          aboutOffsetX +
          skillOffsetX +
          projectsOffsetX +
          journeyOffsetX +
          contactOffsetX +
          smoothX * 0.08 * (i % 2 ? -1 : 1)

        let targetY =
          y +
          aboutBlend * oy +
          (side > 0 ? journeyBlend * (i % 2 ? 0.55 : -0.45) + contactBlend * (i % 2 ? 0.35 : -0.35) : 0)
        if (y > 0) {
          const top = placement.height / 2 - ((y + radius) * placement.focal) / distance
          if (top < placement.headerBottom + 18) {
            targetY -= ((placement.headerBottom + 18 - top) * distance) / placement.focal
          }
        }
        pivot.position.y =
          targetY +
          Math.sin(t * (0.43 + i * 0.027) + i * 1.7) * (0.07 + 0.02 * aboutBlend) +
          skillFloatY +
          smoothY * 0.04
      }

      const rotDir = i % 2 ? 1 : -1
      pivot.rotation.set(
        rotation[0] +
          Math.sin(t * 0.31 + i) * 0.075 +
          progress * 0.08 +
          Math.sin(t * (0.24 + i * 0.04) + i * 1.9) * 0.045 * skillGlassBlend,
        rotation[1] +
          t * (i % 2 ? -0.075 : 0.07) +
          progress * 0.14 +
          Math.cos(t * (0.21 + i * 0.03) + i * 2.3) * 0.04 * rotDir * skillGlassBlend,
        rotation[2] +
          Math.sin(t * 0.24 + i * 2) * 0.08 +
          project * 0.08 +
          Math.sin(t * (0.18 + i * 0.02) + i) * 0.035 * rotDir * skillGlassBlend,
      )

      const leftExitScale = mobile || side > 0 ? 1 : 1 - (aboutBlend + journeyBlend + contactBlend) * 0.72
      const skillTabletScale = tablet ? 1 - skillGlassBlend * 0.2 : 1
      const projectsTabletScale = tablet ? 1 - projectsBlend * 0.14 : 1
      const journeyTabletScale = tablet ? 1 - journeyBlend * 0.18 : 1
      const contactTabletScale = tablet ? 1 - contactBlend * 0.2 : 1

      pivot.scale.setScalar(
        scale *
          (mobile ? 0.75 : 1) *
          (1 -
            0.14 * sectionScaleBlend -
            0.04 * skillGlassBlend -
            0.24 * projectsBlend -
            0.26 * journeyBlend -
            0.24 * contactBlend) *
          leftExitScale *
          skillTabletScale *
          projectsTabletScale *
          journeyTabletScale *
          contactTabletScale,
      )
    })

    group.rotation.y = smoothX * 0.045
    renderer.render(scene, camera)
  }

  /**
   * Recalcule le ratio de pixels (plafonné pour préserver les performances),
   * la matrice de projection caméra et la zone sûre autour du texte Hero.
   */
  function resize() {
    const width = canvas.clientWidth || innerWidth
    const height = canvas.clientHeight || innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, width < 700 ? 1.25 : 1.6))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.position.z = width < 700 ? 17.5 : 16
    camera.updateProjectionMatrix()

    const copy = document.querySelector('.hero-copy')?.getBoundingClientRect()
    const heading = document.querySelector('.hero h1')
    const actions = document.querySelector('.hero-actions')?.getBoundingClientRect()
    const header = document.querySelector('.site-header')?.getBoundingClientRect()
    const focal = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    const copyHalfWidth = Math.max(copy?.width ?? 0, heading?.scrollWidth ?? 0) / 2

    placement = {
      width,
      height,
      focal,
      safeLeft: (copy?.left ?? width * 0.3) + (copy?.width ?? 0) / 2 - copyHalfWidth,
      safeRight: (copy?.left ?? width * 0.3) + (copy?.width ?? 0) / 2 + copyHalfWidth,
      safeBottom: actions?.bottom ?? 0,
      headerBottom: header?.bottom ?? 0,
    }
    render()
  }

  /** Boucle d'animation `requestAnimationFrame` (~60 FPS selon l'écran). */
  function tick() {
    render()
    raf = requestAnimationFrame(tick)
  }

  addEventListener('resize', resize)
  const copyObserver = new ResizeObserver(resize)
  const heroCopy = document.querySelector('.hero-copy')
  if (heroCopy) copyObserver.observe(heroCopy)
  document.fonts?.ready.then(() => {
    if (!disposed) resize()
  })

  resize()
  if (!reducedMotion) tick()

  return {
    /** Met à jour la progression globale du scroll (`0` à `5`). */
    setProgress(value) {
      progress = value
      render()
    },
    /** Applique une légère rotation supplémentaire lors du basculement de projet. */
    setProject(value) {
      project = value
      render()
    },
    /** Libère proprement toutes les ressources GPU (géométries, matériaux, textures, contexte WebGL). */
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      removeEventListener('resize', resize)
      copyObserver.disconnect()
      removeEventListener('pointermove', onPointer)
      Object.values(geometries).forEach((geometry) => geometry.dispose())
      ;[
        glass,
        cyanGlass,
        roseGlass,
        prismGlass,
        warmGlass,
        ribbonGlass,
        chrome,
        discARimMaterial,
        ...objectMaterials,
      ].forEach((material) => material.dispose())
      microDetail.roughnessMap.dispose()
      microDetail.normalMap.dispose()
      studio.dispose()
      renderer.dispose()
    },
  }
}
