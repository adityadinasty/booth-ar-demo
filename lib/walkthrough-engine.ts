import type { Object3D, Mesh, Material, Vector3 } from "three"

export type WalkthroughInfo = {
  /** Batas denah (meter, relatif pusat): [minX, minZ, maxX, maxZ] */
  bounds: [number, number, number, number]
}

export type Marker = { x: number; y: number; visible: boolean; distance: number }

export type FrameState = {
  x: number
  z: number
  yaw: number
  markers: Marker[]
}

export type WalkthroughOptions = {
  modelSrc: string
  /** Titik 3D (meter, relatif pusat) yang diproyeksikan ke layar sebagai penanda. */
  markerPoints?: [number, number, number][]
  onFrame?: (state: FrameState) => void
  /** Faktor skala model ke meter (mis. model berunit desimeter → 0.1). Default 1. */
  unitScale?: number
  /** Titik pusat denah (satuan asli model) [x, z]. Default: pusat bounding box. */
  origin?: [number, number]
  /** Posisi awal (meter, relatif pusat) [x, z], menghadap pusat. Default: sisi +Z di luar booth. */
  start?: [number, number]
  eyeHeight?: number
  onProgress?: (ratio: number) => void
  onReady?: (info: WalkthroughInfo) => void
  onError?: (error: unknown) => void
  onLockChange?: (locked: boolean) => void
  onFirstMove?: () => void
}

export type WalkthroughEngine = {
  dispose(): void
  /** Joystick virtual: x kanan(+)/kiri(-), y maju(+)/mundur(-), rentang -1..1 */
  setMove(x: number, y: number): void
  look(dx: number, dy: number): void
  requestLock(): void
  /** Pindah ke (x, z) dan menghadap (lookX, lookZ), dalam meter relatif pusat. */
  teleport(x: number, z: number, lookX: number, lookZ: number): void
}

const WALK_SPEED = 1.8
const RUN_SPEED = 3.4
const BODY_RADIUS = 0.3
// Ketinggian sinar tabrakan (lutut & dada) agar furnitur rendah dan dinding sama-sama terdeteksi.
const RAY_HEIGHTS = [0.4, 1.1]
const IGNORED_MATERIALS = /carpet|niraj/i

/**
 * Engine walkthrough orang pertama berbasis three.js.
 * three dimuat dinamis supaya tidak masuk bundle halaman utama.
 */
export async function createWalkthrough(
  container: HTMLElement,
  options: WalkthroughOptions
): Promise<WalkthroughEngine> {
  const THREE = await import("three")
  const { MeshBVH, acceleratedRaycast } = await import("three-mesh-bvh")
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js")
  const { RoomEnvironment } = await import(
    "three/addons/environments/RoomEnvironment.js"
  )

  const eyeHeight = options.eyeHeight ?? 1.6
  let disposed = false

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.domElement.className = "absolute inset-0 size-full touch-none"
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const sky = new THREE.Color("#dde5f0")
  scene.background = sky
  scene.fog = new THREE.Fog(sky, 25, 80)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTexture
  scene.environmentIntensity = 0.9
  scene.add(new THREE.HemisphereLight("#ffffff", "#9aa5b8", 0.7))
  const sun = new THREE.DirectionalLight("#ffffff", 1.4)
  sun.position.set(8, 14, 10)
  scene.add(sun)

  const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 200)
  camera.rotation.order = "YXZ"

  // Lantai bantu di luar karpet agar area sekitar tidak melayang di ruang kosong.
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshStandardMaterial({ color: "#c9d1de", roughness: 1 })
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.02
  scene.add(ground)

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w / h < 1 ? 78 : 68
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  resize()

  const colliders: Object3D[] = []

  const loader = new GLTFLoader()
  const gltf = await new Promise<{ scene: Object3D } | null>((resolve) => {
    loader.load(
      options.modelSrc,
      resolve,
      (e) => {
        if (e.total) options.onProgress?.(e.loaded / e.total)
      },
      (err) => {
        options.onError?.(err)
        resolve(null)
      }
    )
  })

  const cleanupScene = () => {
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (!mesh.isMesh) return
      mesh.geometry.dispose()
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      mats.forEach((m: Material) => m.dispose())
    })
    envTexture.dispose()
    pmrem.dispose()
  }

  if (!gltf || disposed) {
    resizeObserver.disconnect()
    renderer.dispose()
    renderer.domElement.remove()
    cleanupScene()
    return {
      dispose() {},
      setMove() {},
      look() {},
      requestLock() {},
      teleport() {},
    }
  }

  const model = gltf.scene
  const unitScale = options.unitScale ?? 1
  model.scale.setScalar(unitScale)
  model.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(model)
  const center = box.getCenter(new THREE.Vector3())
  const originX = options.origin ? options.origin[0] * unitScale : center.x
  const originZ = options.origin ? options.origin[1] * unitScale : center.z
  model.position.set(-originX, -box.min.y, -originZ)
  scene.add(model)
  model.updateMatrixWorld(true)

  const start = options.start ?? [-1.2, (box.max.z - box.min.z) / 2 + 2.2]
  camera.position.set(start[0], eyeHeight, start[1])
  // Awalnya menghadap pusat booth.
  let yaw = Math.atan2(start[0], start[1])
  let pitch = 0

  model.traverse((obj) => {
    const mesh = obj as Mesh
    if (!mesh.isMesh) return
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    // DoubleSide: dinding tipis tetap terlihat dari dalam dan terdeteksi raycast dari kedua sisi.
    mats.forEach((m: Material) => (m.side = THREE.DoubleSide))
    if (!mats.some((m: Material) => IGNORED_MATERIALS.test(m.name))) {
      // BVH membuat raycast tabrakan cepat walau model berjuta segitiga (penting di HP).
      mesh.geometry.boundsTree = new MeshBVH(mesh.geometry)
      mesh.raycast = acceleratedRaycast
      colliders.push(mesh)
    }
  })

  options.onReady?.({
    bounds: [
      box.min.x - originX,
      box.min.z - originZ,
      box.max.x - originX,
      box.max.z - originZ,
    ],
  })

  // --- Input & gerak ---
  const keys = new Set<string>()
  const joystick = { x: 0, y: 0 }
  let locked = false
  let moved = false
  let dragging = false

  const applyLook = (dx: number, dy: number) => {
    yaw -= dx
    pitch = Math.max(-1.2, Math.min(1.2, pitch - dy))
  }

  const onKeyDown = (e: KeyboardEvent) => {
    keys.add(e.code)
    if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault()
  }
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code)
  const onBlur = () => keys.clear()

  const onMouseMove = (e: MouseEvent) => {
    if (locked) applyLook(e.movementX * 0.0022, e.movementY * 0.0022)
  }
  const onLockChange = () => {
    locked = document.pointerLockElement === renderer.domElement
    options.onLockChange?.(locked)
  }

  // Touch & mouse-drag: geser jari/mouse untuk menoleh. Joystick virtual ada di lapisan UI.
  let lastX = 0
  let lastY = 0
  const el = renderer.domElement
  const onPointerDown = (e: PointerEvent) => {
    // Mouse dengan pointer lock memakai movementX/Y; selain itu pakai drag.
    if (e.pointerType === "mouse" && "requestPointerLock" in el) return
    dragging = true
    lastX = e.clientX
    lastY = e.clientY
  }
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging || locked) return
    applyLook((e.clientX - lastX) * 0.005, (e.clientY - lastY) * 0.005)
    lastX = e.clientX
    lastY = e.clientY
  }
  const onPointerUp = () => {
    dragging = false
  }
  const onClick = (e: MouseEvent) => {
    if ((e as PointerEvent).pointerType === "touch") return
    if (!locked) engine.requestLock()
  }

  window.addEventListener("keydown", onKeyDown)
  window.addEventListener("keyup", onKeyUp)
  window.addEventListener("blur", onBlur)
  document.addEventListener("mousemove", onMouseMove)
  document.addEventListener("pointerlockchange", onLockChange)
  el.addEventListener("pointerdown", onPointerDown)
  el.addEventListener("pointermove", onPointerMove)
  window.addEventListener("pointerup", onPointerUp)
  el.addEventListener("click", onClick)

  // --- Tabrakan ---
  const raycaster = new THREE.Raycaster()
  raycaster.firstHitOnly = true
  const origin = new THREE.Vector3()
  const dir = new THREE.Vector3()
  const side = new THREE.Vector3()

  const hits = (from: Vector3, direction: Vector3, dist: number) => {
    raycaster.set(from, direction)
    raycaster.far = dist
    return raycaster.intersectObjects(colliders, false).length > 0
  }

  // Tiga sinar (tengah, kiri, kanan) per ketinggian supaya sudut dinding tidak tertembus.
  const blocked = (dx: number, dz: number, x: number, z: number) => {
    const dist = Math.hypot(dx, dz)
    if (dist === 0) return false
    dir.set(dx / dist, 0, dz / dist)
    side.set(-dir.z, 0, dir.x)
    for (const h of RAY_HEIGHTS) {
      for (const offset of [0, BODY_RADIUS * 0.8, -BODY_RADIUS * 0.8]) {
        origin.set(x + side.x * offset, h, z + side.z * offset)
        if (hits(origin, dir, dist + BODY_RADIUS)) return true
      }
    }
    return false
  }

  let last = performance.now()
  const markerVectors = (options.markerPoints ?? []).map(
    ([x, y, z]) => new THREE.Vector3(x, y, z)
  )
  const projected = new THREE.Vector3()
  let frame = 0

  const tick = () => {
    frame = requestAnimationFrame(tick)
    const now = performance.now()
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now

    let mx = joystick.x
    let my = joystick.y
    if (keys.has("KeyW") || keys.has("ArrowUp")) my += 1
    if (keys.has("KeyS") || keys.has("ArrowDown")) my -= 1
    if (keys.has("KeyD")) mx += 1
    if (keys.has("KeyA")) mx -= 1
    if (keys.has("ArrowRight")) yaw -= 1.8 * dt
    if (keys.has("ArrowLeft")) yaw += 1.8 * dt

    const mag = Math.hypot(mx, my)
    if (mag > 0.05) {
      if (!moved) {
        moved = true
        options.onFirstMove?.()
      }
      const speed =
        (keys.has("ShiftLeft") || keys.has("ShiftRight") ? RUN_SPEED : WALK_SPEED) *
        Math.min(mag, 1)
      const nx = mx / mag
      const ny = my / mag
      const sin = Math.sin(yaw)
      const cos = Math.cos(yaw)
      // Maju = arah -Z saat yaw 0.
      const vx = (nx * cos - ny * sin) * speed * dt
      const vz = (-nx * sin - ny * cos) * speed * dt
      const p = camera.position
      // Gerak per sumbu agar bisa "menyusuri" dinding, bukan berhenti mendadak.
      if (!blocked(vx, 0, p.x, p.z)) p.x += vx
      if (!blocked(0, vz, p.x, p.z)) p.z += vz
    }

    camera.rotation.set(pitch, yaw, 0)
    renderer.render(scene, camera)

    if (options.onFrame) {
      const w = container.clientWidth
      const h = container.clientHeight
      const markers = markerVectors.map((v) => {
        projected.copy(v).project(camera)
        return {
          x: (projected.x * 0.5 + 0.5) * w,
          y: (-projected.y * 0.5 + 0.5) * h,
          visible: projected.z < 1 && Math.abs(projected.x) < 1.05 && Math.abs(projected.y) < 1.05,
          distance: camera.position.distanceTo(v),
        }
      })
      options.onFrame({ x: camera.position.x, z: camera.position.z, yaw, markers })
    }
  }
  frame = requestAnimationFrame(tick)

  const engine: WalkthroughEngine = {
    setMove(x, y) {
      joystick.x = x
      joystick.y = y
    },
    look: applyLook,
    teleport(x, z, lookX, lookZ) {
      camera.position.set(x, eyeHeight, z)
      yaw = Math.atan2(x - lookX, z - lookZ)
      pitch = 0
    },
    requestLock() {
      const req = renderer.domElement.requestPointerLock?.()
      if (req && typeof (req as Promise<void>).catch === "function") {
        ;(req as Promise<void>).catch(() => {})
      }
    },
    dispose() {
      if (disposed) return
      disposed = true
      cancelAnimationFrame(frame)
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", onBlur)
      document.removeEventListener("mousemove", onMouseMove)
      document.removeEventListener("pointerlockchange", onLockChange)
      window.removeEventListener("pointerup", onPointerUp)
      if (document.pointerLockElement === el) document.exitPointerLock()
      resizeObserver.disconnect()
      cleanupScene()
      renderer.dispose()
      el.remove()
    },
  }

  return engine
}
