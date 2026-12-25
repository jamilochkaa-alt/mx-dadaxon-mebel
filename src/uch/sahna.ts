import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Rang } from '../data/ranglar'
import type { Yigma } from '../data/yigma'

export type Holat = 'yopiq' | 'ochiq' | 'eshiksiz'

const PROFIL = { qora: '#191817', tilla: '#b48a4c', kumush: '#b9bcbd' }

// Oqish yog'och chizig'i: material rangi bilan ko'payadi
function yogoch(): T.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 1024
  const g = c.getContext('2d')!
  g.fillStyle = '#f2f2f2'
  g.fillRect(0, 0, 512, 1024)
  let s = 7
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 260; i++) {
    const x = r() * 512
    g.strokeStyle = `rgba(60,35,15,${0.03 + r() * 0.13})`
    g.lineWidth = 0.5 + r() * 2.2
    g.beginPath()
    const a = 3 + r() * 9
    const f = r() * 6
    for (let y = -10; y <= 1034; y += 26) g.lineTo(x + Math.sin(y / 190 + f) * a, y)
    g.stroke()
  }
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}

export function sahnaYarat(joy: HTMLElement) {
  const chizuvchi = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false })
  chizuvchi.shadowMap.enabled = true
  chizuvchi.shadowMap.type = T.PCFSoftShadowMap
  chizuvchi.toneMapping = T.ACESFilmicToneMapping
  chizuvchi.toneMappingExposure = 1.08
  const tuval = chizuvchi.domElement
  tuval.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab'
  joy.appendChild(tuval)

  const sahna = new T.Scene()
  sahna.background = new T.Color('#d8cfc2')
  const pm = new T.PMREMGenerator(chizuvchi)
  const muhit = pm.fromScene(new RoomEnvironment(), 0.03)
  sahna.environment = muhit.texture
  sahna.environmentIntensity = 0.42
  const kamera = new T.PerspectiveCamera(30, 1, 0.1, 40)

  const quyosh = new T.DirectionalLight('#fff1de', 2.1)
  quyosh.position.set(-3.2, 4.4, 5.2)
  quyosh.castShadow = true
  quyosh.shadow.mapSize.set(2048, 2048)
  quyosh.shadow.radius = 5
  quyosh.shadow.bias = -0.0004
  quyosh.shadow.normalBias = 0.02
  Object.assign(quyosh.shadow.camera, { left: -4.5, right: 4.5, top: 4, bottom: -3, near: 0.5, far: 16 })
  sahna.add(quyosh, new T.HemisphereLight('#fff8ee', '#9b8468', 0.55))

  const tola = yogoch()
  const std = (o: T.MeshStandardMaterialParameters) => new T.MeshStandardMaterial(o)
  const devorM = std({ color: '#d9d0c3', roughness: 0.95 })
  const shiftM = std({ color: '#f3efe8', roughness: 1, emissive: '#f3eadc', emissiveIntensity: 0.34 })
  const polT = tola.clone()
  polT.rotation = Math.PI / 2
  polT.repeat.set(5, 9)
  const polM = std({ color: '#b08a62', map: polT, roughness: 0.55 })
  const nurM = std({ color: '#fff', emissive: '#ffd9a0', emissiveIntensity: 2.6 })
  const qoraM = std({ color: '#1b1a19', roughness: 0.45 })
  const ichM = std({ color: '#cbb598', map: tola, roughness: 0.7 })
  const ichQora = std({ color: '#4a4038', roughness: 0.8 })
  const shishaM = new T.MeshPhysicalMaterial({ color: '#2a2622', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.4, clearcoat: 1, side: T.DoubleSide, depthWrite: false })
  // Oynada ko'rinadigan qarshi tomon: bir marta chiziladi, telefonga yengil
  const aks = new T.WebGLCubeRenderTarget(1024, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, type: T.HalfFloatType })
  {
    const q = new T.Scene()
    const eski: T.Material[] = []
    const m = (color: string, yorug = 0) => {
      const x = new T.MeshStandardMaterial({ color, roughness: 0.9, emissive: color, emissiveIntensity: yorug })
      eski.push(x)
      return x
    }
    const b = (x: number, y: number, z: number, w: number, h: number, d: number, mt: T.Material) => {
      const k = new T.Mesh(new T.BoxGeometry(w, h, d), mt)
      k.position.set(x, y, z)
      q.add(k)
    }
    b(0, -0.05, 3, 12, 0.1, 9, m('#b98f64', 0.12))
    b(0, 2.75, 3, 12, 0.1, 9, m('#f1ece4', 0.5))
    b(0, 1.35, 5.2, 12, 2.8, 0.1, m('#cfc3b2', 0.25))
    b(-4.2, 1.35, 2.5, 0.1, 2.8, 7, m('#e6ddd0', 0.3))
    b(4.2, 1.35, 2.5, 0.1, 2.8, 7, m('#ddd2c3', 0.3))
    const re = m('#8a6446', 0.12)
    for (let x = -0.2; x < 4.2; x += 0.11) b(x, 1.35, 5.1, 0.06, 2.7, 0.06, re)
    b(-4.1, 1.45, 2.6, 0.06, 1.9, 1.9, m('#f7fbff', 1.5))
    b(2.1, 0.85, 4.95, 2.3, 1.1, 0.16, m('#5e6a56', 0.15))
    b(2.1, 0.24, 3.9, 2.1, 0.44, 2.1, m('#4a3a2e', 0.1))
    b(2.1, 0.53, 3.85, 2.05, 0.2, 2, m('#f4efe6', 0.35))
    b(2.1, 0.64, 3.35, 2.1, 0.05, 0.9, m('#b9764f', 0.2))
    for (const s of [-1, 1]) {
      b(2.1 + s * 0.5, 0.74, 4.65, 0.8, 0.26, 0.36, m('#ffffff', 0.4))
      b(2.1 + s * 1.5, 0.28, 4.7, 0.5, 0.5, 0.42, m('#33281f', 0.1))
      b(2.1 + s * 1.5, 0.95, 4.7, 0.26, 0.3, 0.26, m('#ffe2b0', 1.6))
    }
    q.add(new T.HemisphereLight('#fff6ea', '#9b8468', 1.2))
    const kub = new T.CubeCamera(0.1, 20, aks)
    kub.position.set(0, 1.25, 0.9)
    kub.update(chizuvchi, q)
    q.traverse((o) => (o as T.Mesh).geometry?.dispose())
    eski.forEach((x) => x.dispose())
  }
  // Aks xona devorlariga moslab hisoblanadi, shunda oyna haqiqiydek ko'rinadi
  const oynaM = new T.ShaderMaterial({
    uniforms: { aks: { value: aks.texture } },
    vertexShader: `varying vec3 vW; varying vec3 vN;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform samplerCube aks; varying vec3 vW; varying vec3 vN;
      void main() {
        vec3 r = reflect(normalize(vW - cameraPosition), normalize(vN));
        vec3 m = max((vec3(4.15, 2.7, 5.05) - vW) / r, (vec3(-4.15, 0.0, -0.6) - vW) / r);
        vec3 d = vW + r * min(min(m.x, m.y), m.z) - vec3(0.0, 1.25, 0.9);
        gl_FragColor = vec4(textureCube(aks, d).rgb * vec3(0.93, 0.96, 0.95) + 0.015, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const ekranM = new T.MeshPhysicalMaterial({ color: '#0b0c0d', roughness: 0.12, clearcoat: 1 })
  const doimiy: T.Material[] = [devorM, shiftM, polM, nurM, qoraM, ichM, ichQora, shishaM, oynaM, ekranM]

  const xona = new T.Group()
  const pol = new T.Mesh(new T.PlaneGeometry(14, 9), polM)
  pol.rotation.x = -Math.PI / 2
  pol.position.z = 4.4
  pol.receiveShadow = true
  const devor = new T.Mesh(new T.PlaneGeometry(14, 5), devorM)
  devor.position.y = 2.5
  devor.receiveShadow = true
  const yonDevor = new T.Mesh(new T.PlaneGeometry(9, 5), devorM)
  yonDevor.rotation.y = Math.PI / 2
  yonDevor.position.set(0, 2.5, 4.5)
  yonDevor.receiveShadow = true
  const shift = new T.Mesh(new T.PlaneGeometry(14, 9), shiftM)
  shift.rotation.x = Math.PI / 2
  shift.position.z = 4.4
  xona.add(pol, devor, yonDevor, shift)
  sahna.add(xona)

  let mebel = new T.Group()
  sahna.add(mebel)
  let vaqtincha: T.Material[] = []
  let eshiklar: { g: T.Object3D; yopiq: number; ochiq: number }[] = []
  let ochilish = 0
  let nishon = 0
  let holat: Holat = 'yopiq'
  let burilish = 0
  let burNishon = 0
  let olcham = { eni: 3, boyi: 2.7, orta: 0, chuq: 0.6 }
  let urug = 1
  const tas = () => (urug = (urug * 16807) % 2147483647) / 2147483647

  function quti(g: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, m: T.Material, yumaloq = 0) {
    const geo = yumaloq ? new RoundedBoxGeometry(w, h, d, 3, Math.min(yumaloq, w / 2.1, h / 2.1, d / 2.1)) : new T.BoxGeometry(w, h, d)
    if (!yumaloq && (m as T.MeshStandardMaterial).map) {
      const uv = geo.attributes.uv
      const yuz = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
      const su = tas()
      const sv = tas()
      for (let i = 0; i < uv.count; i++) {
        const [a, b] = yuz[Math.floor(i / 4)]
        uv.setXY(i, (uv.getX(i) * a) / 0.9 + su, (uv.getY(i) * b) / 1.8 + sv)
      }
    }
    const q = new T.Mesh(geo, m)
    q.position.set(x + w / 2, y + h / 2, z + d / 2)
    q.castShadow = m !== shishaM && m !== nurM
    q.receiveShadow = m !== nurM
    g.add(q)
    return q
  }

  function fasadM(r: Rang, material: Yigma['material']) {
    const o = { color: r.hex, map: r.yogoch ? tola : null }
    const m =
      material === 'Akril'
        ? new T.MeshPhysicalMaterial({ ...o, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, envMap: muhit.texture, envMapIntensity: 0.8 })
        : std({ ...o, roughness: material === 'LDSP' ? 0.85 : 0.5 })
    vaqtincha.push(m)
    return m
  }

  const metall = (rang: string) => {
    const m = std({ color: rang, roughness: 0.32, metalness: rang === PROFIL.qora ? 0.4 : 0.9 })
    vaqtincha.push(m)
    return m
  }
  const mato = (rang: string) => {
    const m = std({ color: rang, roughness: 1 })
    vaqtincha.push(m)
    return m
  }

  function lampa(g: T.Object3D, x: number, y: number, z: number, kuch: number, uzoq: number) {
    const l = new T.PointLight('#ffcf94', kuch, uzoq, 1.6)
    l.position.set(x, y, z)
    g.add(l)
  }

  // Ilgichdagi kiyim, yon tomoni ko'rinadi
  function kiyim(g: T.Object3D, x: number, y: number, z: number, boy: number, qalin: number, m: T.Material, oldi = false) {
    const s = new T.Shape()
    s.moveTo(-0.05, 0)
    s.lineTo(0.05, 0)
    s.quadraticCurveTo(0.2, -0.03, 0.225, -0.12)
    s.lineTo(0.21, -boy)
    s.lineTo(-0.21, -boy)
    s.lineTo(-0.225, -0.12)
    s.quadraticCurveTo(-0.2, -0.03, -0.05, 0)
    const k = new T.Mesh(new T.ExtrudeGeometry(s, { depth: qalin, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 5 }), m)
    k.rotation.y = oldi ? (tas() - 0.5) * 0.3 : Math.PI / 2 + (tas() - 0.5) * 0.16
    k.position.set(x, y, z)
    k.castShadow = k.receiveShadow = true
    g.add(k)
  }

  // Kupe ichidagi bitta bo'lim
  function bolim(g: T.Object3D, x: number, w: number, boy: number, d: number, turi: 'ilgich' | 'uzun' | 'javon', matolar: T.Material[], metal: T.Material, chiroq: boolean) {
    const p = 0.018
    const tepa = boy - 0.4
    quti(g, x, tepa, 0.02, w, p, d - 0.06, ichM)
    if (chiroq) quti(g, x + 0.02, tepa - 0.012, d - 0.1, w - 0.04, 0.012, 0.014, nurM)
    // Yuqori tokcha: qutilar
    const n = Math.max(1, Math.floor(w / 0.42))
    for (let i = 0; i < n; i++) quti(g, x + 0.04 + (i * (w - 0.06)) / n, tepa + p, 0.12, (w - 0.06) / n - 0.04, 0.2 + tas() * 0.05, d - 0.26, matolar[(i + 5) % matolar.length], 0.015)
    if (turi === 'javon') {
      const k = Math.max(4, Math.round((tepa - 0.1) / 0.36))
      for (let i = 0; i < k; i++) {
        const y = 0.1 + (i * (tepa - 0.1)) / k
        if (i) quti(g, x, y, 0.02, w, p, d - 0.08, ichM)
        if (i === 0) {
          // Poyabzal
          for (let j = 0; j < Math.floor(w / 0.24); j++)
            for (const u of [0, 0.105]) quti(g, x + 0.05 + j * 0.24 + u, y + p, 0.2, 0.085, 0.075 + (j % 2) * 0.03, 0.27, matolar[(j * 2 + 1) % matolar.length], 0.035)
          continue
        }
        if (i % 4 === 3) {
          quti(g, x + w * 0.2, y + p, 0.16, Math.min(0.34, w * 0.6), 0.22, 0.16, matolar[3], 0.04)
          continue
        }
        const m = Math.max(1, Math.floor(w / 0.36))
        for (let j = 0; j < m; j++) {
          const sw = Math.min(0.3, (w - 0.08) / m - 0.03)
          const sx = x + 0.04 + (j * (w - 0.06)) / m
          for (let q = 0; q < 3 + ((i + j) % 3); q++) quti(g, sx + tas() * 0.012, y + p + q * 0.043, 0.13, sw, 0.041, 0.34, matolar[(i + j + (q >> 1)) % matolar.length], 0.017)
        }
      }
      return
    }
    const past = turi === 'uzun' ? 0.32 : Math.min(0.86, boy * 0.33)
    const tort = turi === 'uzun' ? 1 : 3
    for (let i = 0; i < tort; i++) {
      const h = (past - 0.1) / tort
      quti(g, x + 0.004, 0.1 + i * h + 0.003, d - 0.1, w - 0.008, h - 0.006, 0.02, ichM)
      quti(g, x + w / 2 - 0.07, 0.1 + i * h + h - 0.03, d - 0.08, 0.14, 0.008, 0.012, metal)
    }
    quti(g, x, past, 0.02, w, p, d - 0.08, ichM)
    const st = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, w, 12), metal)
    st.rotation.z = Math.PI / 2
    st.position.set(x + w / 2, tepa - 0.075, d / 2)
    g.add(st)
    let kx = x + 0.04
    let i = 0
    const guruh = Math.floor(tas() * 4)
    while (kx < x + w - 0.07) {
      const boyk = turi === 'uzun' ? 1.12 + tas() * 0.2 : 0.72 + tas() * 0.16
      kiyim(g, kx, tepa - 0.1, d / 2, Math.min(boyk, tepa - 0.16 - past), 0.022 + tas() * 0.014, matolar[(guruh + Math.floor(i / 3)) % matolar.length])
      kx += 0.052 + tas() * 0.026
      i++
      if (kx > x + w * 0.8 && tas() > 0.6) break
    }
    if (turi === 'ilgich') quti(g, x + w * 0.2, past + p, 0.14, w * 0.5, 0.12, 0.28, matolar[4], 0.03)
  }

  function kupe(g: T.Group, y: Yigma) {
    const W = y.eni / 100
    const H = y.boyi / 100
    const D = 0.62
    const x0 = -W / 2
    const f = fasadM(y.rang, y.material)
    const pr = metall(PROFIL[y.profil])
    const matolar = ['#e9e3d8', '#8c7a66', '#39424a', '#b9a58c', '#c7bfb3', '#5c5148', '#a08468', '#77806f'].map(mato)
    // Korpus
    quti(g, x0, 0, 0, 0.022, H, D, f)
    quti(g, x0 + W - 0.022, 0, 0, 0.022, H, D, f)
    quti(g, x0 + 0.022, H - 0.05, 0, W - 0.044, 0.05, D, f)
    quti(g, x0 + 0.022, 0, 0, W - 0.044, 0.08, D - 0.02, qoraM)
    quti(g, x0 + 0.022, 0.08, 0, W - 0.044, H - 0.13, 0.018, ichM)
    const ichW = W - 0.044
    const n = y.eshik === 3 ? 3 : Math.max(2, Math.round(ichW / 0.95))
    const w = ichW / n
    const tartib = { kiyim: ['ilgich', 'uzun', 'ilgich'], javon: ['javon', 'javon', 'ilgich'], aralash: ['ilgich', 'javon', 'uzun', 'javon'] }[y.ichi] as ('ilgich' | 'uzun' | 'javon')[]
    const ich = new T.Group()
    ich.position.y = 0
    for (let i = 0; i < n; i++) {
      const bx = x0 + 0.022 + i * w
      if (i) quti(ich, bx - 0.009, 0.08, 0.018, 0.018, H - 0.13, D - 0.1, ichM)
      bolim(ich, bx + (i ? 0.009 : 0), w - (i ? 0.009 : 0) - (i < n - 1 ? 0.009 : 0), H - 0.05, D - 0.06, tartib[i % tartib.length], matolar, pr, y.chiroq)
      if (y.chiroq && n <= 6) lampa(ich, bx + w / 2, H - 0.56, D - 0.2, 0.6, 2.6)
    }
    g.add(ich)
    // Eshiklar: ikki yo'lda suriladi
    const e = y.eshik
    const ew = ichW / e
    const eh = H - 0.13
    const juft: Record<number, number> = e === 2 ? { 0: 1 } : e === 3 ? { 1: 2 } : e === 4 ? { 1: 0, 2: 3 } : { 1: 0, 3: 4 }
    for (let i = 0; i < e; i++) {
      const eg = new T.Group()
      const kochma = i in juft
      const chet = i === 0 || i === e - 1
      const turi = y.eshikTuri === 'oynali' ? (e < 4 ? (i % 2 ? 'oyna' : 'shisha') : chet ? 'shisha' : 'oyna') : y.eshikTuri === 'aralash' ? (e === 2 ? (i ? 'rangli' : 'shisha') : chet ? 'rangli' : 'shisha') : y.eshikTuri
      const t = y.chiziq ? 0.036 : 0.022
      const m = turi === 'rangli' ? f : turi === 'oyna' ? oynaM : shishaM
      quti(eg, 0.006 + t, t, 0.004, ew - 0.012 - 2 * t + 0.02, eh - 2 * t, 0.014, m)
      quti(eg, 0, 0, 0, t, eh, 0.028, pr)
      quti(eg, ew - t + 0.012, 0, 0, t, eh, 0.028, pr)
      quti(eg, 0, 0, 0, ew + 0.012, t * 0.8, 0.026, pr)
      quti(eg, 0, eh - t * 0.8, 0, ew + 0.012, t * 0.8, 0.026, pr)
      if (y.chiziq) for (const u of [1 / 3, 2 / 3]) quti(eg, t, eh * u - 0.017, 0, ew - 2 * t + 0.012, 0.034, 0.026, pr)
      const px = x0 + 0.022 + i * ew - 0.006
      eg.position.set(px, 0.08, D - (kochma ? 0.034 : 0.068))
      g.add(eg)
      eshiklar.push({ g: eg, yopiq: px, ochiq: kochma ? x0 + 0.022 + juft[i] * ew - 0.006 : px })
    }
    return D
  }

  type Tutqich = { turi: Yigma['tutqich']; m: T.Material }

  // Eshik yoki tortma yuzi, tutqichi bilan
  function yuz(g: T.Object3D, x: number, y: number, z: number, w: number, h: number, m: T.Material, t: Tutqich, qayer: 'tepa' | 'past' | 'chap' | 'ong') {
    quti(g, x + 0.0015, y + 0.0015, z, w - 0.003, h - 0.003, 0.019, m)
    if (t.turi === 'yashirin') return
    const u = 0.16
    if (qayer === 'tepa' || qayer === 'past') quti(g, x + w / 2 - u / 2, qayer === 'tepa' ? y + h - 0.045 : y + 0.035, z + 0.03, u, 0.01, 0.01, t.m)
    else quti(g, qayer === 'chap' ? x + 0.035 : x + w - 0.045, y + h / 2 - Math.min(0.3, h * 0.3), z + 0.03, 0.01, Math.min(0.6, h * 0.6), 0.01, t.m)
  }

  // Oshxonaning bitta to'g'ri qatori: x = 0..L, old tomoni +z
  function qator(g: T.Object3D, L: number, y: Yigma, m: { past: T.Material; tepa: T.Material; tosh: T.Material; t: Tutqich }, bosh: number, o: { penal: boolean; jihoz: boolean; tepaBosh: number; burchakda?: boolean }) {
    const H = y.boyi / 100
    const D = 0.58
    const P = o.penal ? Math.min(1.2, L > 2.6 ? 1.2 : 0.6) : 0
    const I = L - P
    const yash = m.t.turi === 'yashirin'
    const n = Math.max(1, Math.round((I - bosh) / 0.6))
    const w = (I - bosh) / n
    const jy = Math.min(n - 1, Math.max(0, Math.floor(n / 2) + (o.penal ? -1 : 0) + 1))
    quti(g, 0, 0, 0, L, 0.1, D - 0.05, qoraM)
    quti(g, 0, 0.1, 0, I, 0.76, D - 0.004, ichQora)
    for (let i = 0; i < n; i++) {
      const x = bosh + i * w
      const h = yash ? 0.725 : 0.755
      if (o.jihoz && i === jy && !o.penal) {
        quti(g, x + 0.002, 0.2, D, w - 0.004, 0.58, 0.02, ekranM)
        quti(g, x + 0.05, 0.71, D + 0.03, w - 0.1, 0.014, 0.014, m.t.m)
        yuz(g, x, 0.1, D, w, 0.1, m.past, { ...m.t, turi: 'yashirin' }, 'tepa')
      } else if (i % 3 === 1) {
        for (const [a, b] of [[0, 0.4], [0.4, 0.4], [0.8, 0.2]]) yuz(g, x, 0.1 + a * h, D, w, b * h - (yash ? 0.008 : 0), m.past, m.t, 'tepa')
      } else yuz(g, x, 0.1, D, w, h, m.past, m.t, 'tepa')
    }
    // Yon devorlar fasad rangida
    for (const x of [-0.008, L]) {
      quti(g, x, 0.1, 0, 0.008, (o.penal && x > 0 ? H : 0.86) - 0.1, D + 0.015, m.past)
      if (!(o.penal && x > 0) && !(o.burchakda && x > 0)) quti(g, x, 1.48, 0, 0.008, H - 1.48, 0.355, m.tepa)
    }
    if (P) quti(g, I - 0.002, 0.89, 0.01, 0.008, H - 0.89, D + 0.008, m.past)
    // Stoleshnitsa va fartuk
    quti(g, -0.002, 0.86, 0, I + 0.002, 0.03, D + 0.035, m.tosh)
    const T0 = 1.48
    quti(g, 0, 0.89, 0, I, T0 - 0.89, 0.012, m.tosh)
    if (o.jihoz) {
      quti(g, bosh + jy * w + 0.03, 0.89, 0.07, Math.min(w, 0.6) - 0.06, 0.006, 0.45, ekranM)
      const sx = bosh + Math.max(0, jy - 2) * w + w / 2
      quti(g, sx - 0.22, 0.888, 0.12, 0.44, 0.005, 0.36, qoraM)
      const kr = new T.Mesh(new T.TorusGeometry(0.075, 0.011, 10, 24, Math.PI), m.t.turi === 'tilla' ? m.t.m : qoraM)
      kr.rotation.y = Math.PI / 2
      kr.position.set(sx, 1.19, 0.15)
      const ku = new T.Mesh(new T.CylinderGeometry(0.011, 0.013, 0.3, 12), kr.material)
      ku.position.set(sx, 1.04, 0.075)
      const ku2 = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 0.05, 12), kr.material)
      ku2.position.set(sx, 1.165, 0.225)
      g.add(kr, ku, ku2)
      const tx = Math.min(I - 0.36, bosh + (jy + 1) * w + 0.06)
      const tax = quti(g, tx, 0.89, 0.03, 0.26, 0.38, 0.02, ichM)
      tax.rotation.x = -0.12
      tax.position.z += 0.03
      const guldon = new T.Mesh(new T.CylinderGeometry(0.045, 0.035, 0.12, 20), mato('#ece6db'))
      guldon.position.set(sx - w * 0.75 > 0.1 ? sx - w * 0.75 : 0.14, 0.95, 0.2)
      guldon.castShadow = true
      g.add(guldon)
      for (let i = 0; i < 9; i++) {
        const b = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), mato(i % 2 ? '#5f7550' : '#72895f'))
        b.scale.set(0.5, 1.3, 0.5)
        b.position.set(guldon.position.x + (tas() - 0.5) * 0.13, 1.05 + tas() * 0.12, 0.2 + (tas() - 0.5) * 0.12)
        b.rotation.set(tas() - 0.5, 0, (tas() - 0.5) * 1.6)
        g.add(b)
      }
    }
    // Osma shkaflar: 2 yoki 3 qavat
    const Du = 0.34
    const h2 = y.qavat === 3 ? 0.72 : H - T0
    const nb = Math.max(1, Math.round((I - o.tepaBosh) / 0.6))
    const wb = (I - o.tepaBosh) / nb
    quti(g, 0, T0, 0, I, H - T0, Du - 0.004, ichQora)
    for (let i = 0; i < nb; i++) {
      const x = o.tepaBosh + i * wb
      yuz(g, x, T0, Du, wb, h2, m.tepa, m.t, 'past')
      if (y.qavat === 3) yuz(g, x, T0 + 0.72, Du, wb, H - T0 - 0.72, m.tepa, m.t, 'past')
    }
    // Burchakni yopadigan bo'lak
    if (o.burchakda) {
      quti(g, I, T0, 0, 0.27, H - T0, Du + 0.019, m.tepa)
      quti(g, I, 0.89, 0, 0.6, T0 - 0.89, 0.012, m.tosh)
    }
    if (y.chiroq) {
      quti(g, 0.02, T0 - 0.012, Du - 0.05, I - 0.04, 0.012, 0.016, nurM)
      const k = Math.min(3, Math.max(1, Math.round(I / 1.2)))
      for (let i = 0; i < k; i++) lampa(g, ((i + 0.5) * I) / k, T0 - 0.08, 0.36, 0.5, 1.7)
    }
    // Penal: duxovka va muzlatkich
    for (let i = 0; i * 0.6 < P - 0.1; i++) {
      const x = I + i * 0.6
      const eni = Math.min(0.6, P)
      quti(g, x, 0.1, 0, eni, H - 0.1, D - 0.004, ichQora)
      const tepaY = y.qavat === 3 ? T0 + 0.72 : H
      if (i === 0) {
        yuz(g, x, 0.1, D, eni, 0.36, m.past, m.t, 'tepa')
        yuz(g, x, 0.46, D, eni, 0.36, m.past, m.t, 'tepa')
        quti(g, x + 0.003, 0.823, D, eni - 0.006, 0.59, 0.02, ekranM)
        quti(g, x + 0.06, 1.33, D + 0.035, eni - 0.12, 0.014, 0.014, m.t.m)
        quti(g, x + 0.003, 1.417, D, eni - 0.006, 0.38, 0.02, ekranM)
        yuz(g, x, 1.8, D, eni, tepaY - 1.8, m.past, m.t, 'past')
      } else {
        yuz(g, x, 0.1, D, eni, 0.72, m.past, m.t, 'chap')
        yuz(g, x, 0.82, D, eni, tepaY - 0.82, m.past, m.t, 'chap')
      }
      if (y.qavat === 3) yuz(g, x, tepaY, D, eni, H - tepaY, m.past, m.t, 'past')
    }
  }

  function oshxona(g: T.Group, y: Yigma) {
    const W = y.eni / 100
    const tosh = y.tosh === 'yogoch' ? std({ color: '#b98d5f', map: tola, roughness: 0.6 }) : std({ color: y.tosh === 'oq' ? '#efece6' : '#2b2a29', roughness: 0.28 })
    vaqtincha.push(tosh)
    const m = {
      past: fasadM(y.rang, y.material),
      tepa: fasadM(y.rang2, y.material),
      tosh,
      t: { turi: y.tutqich, m: metall(y.tutqich === 'tilla' ? PROFIL.tilla : PROFIL.qora) },
    }
    const asosiy = new T.Group()
    asosiy.position.x = -W / 2
    const b = y.shakl === 'burchak'
    qator(asosiy, W, y, m, b ? 0.6 : 0, { penal: y.penal, jihoz: true, tepaBosh: b ? 0.36 : 0 })
    g.add(asosiy)
    if (b) {
      const L = y.yon / 100
      const yonG = new T.Group()
      yonG.rotation.y = Math.PI / 2
      yonG.position.set(-W / 2, 0, 0.6 + L)
      qator(yonG, L, { ...y, penal: false }, m, 0, { penal: false, jihoz: false, tepaBosh: 0, burchakda: true })
      g.add(yonG)
      return 0.6 + L
    }
    return 0.6
  }

  function tv(g: T.Group, y: Yigma) {
    const W = y.eni / 100
    const H = y.boyi / 100
    const D = 0.45
    const f = fasadM(y.rang, y.material)
    const f2 = fasadM(y.rang2, y.material)
    const t = { turi: y.tutqich, m: metall(y.tutqich === 'tilla' ? PROFIL.tilla : PROFIL.qora) }
    const u = Math.min(0.6, W * 0.17)
    const chap = y.ustun !== 'yoq'
    const ong = y.ustun === 'ikki'
    const a = -W / 2 + (chap ? u : 0)
    const b = W / 2 - (ong ? u : 0)
    for (const [bor, x, tq] of [[chap, -W / 2, 'ong'], [ong, W / 2 - u, 'chap']] as const) {
      if (!bor) continue
      quti(g, x, 0, 0, u, 0.08, D - 0.04, qoraM)
      quti(g, x, 0.08, 0, u, H - 0.08, D - 0.004, f)
      yuz(g, x, 0.08, D, u, H - 0.08, f, t, tq)
    }
    const tepaH = y.tepa ? 0.42 : 0
    const M = b - a
    // Yoritilgan ochiq javon
    const jav = Math.min(0.34, M * 0.16)
    quti(g, a, 0.62, 0, jav, H - tepaH - 0.62, 0.02, f2)
    quti(g, a, 0.62, 0, 0.02, H - tepaH - 0.62, 0.3, f2)
    quti(g, a + jav - 0.02, 0.62, 0, 0.02, H - tepaH - 0.62, 0.3, f2)
    const k = 4
    const jh = (H - tepaH - 0.62) / k
    const buyum = ['#a8573c', '#e7dfd2', '#4d5a4a', '#c7a46f'].map(mato)
    for (let i = 0; i <= k; i++) {
      quti(g, a, 0.62 + i * jh - (i === k ? 0.02 : 0), 0, jav, 0.02, 0.3, f2)
      if (i < k) {
        if (y.chiroq) quti(g, a + 0.02, 0.62 + (i + 1) * jh - 0.03, 0.03, jav - 0.04, 0.01, 0.014, nurM)
        if (i % 2) for (let q = 0; q < 4; q++) quti(g, a + 0.05 + q * 0.035, 0.64 + i * jh, 0.08, 0.028, jh * (0.5 + tas() * 0.15), 0.15, buyum[q])
        else quti(g, a + jav / 2 - 0.05, 0.64 + i * jh, 0.1, 0.1, jh * 0.42, 0.1, buyum[(i / 2 + 1) % 4], 0.045)
      }
    }
    // Orqa panel yoki reyka
    const ox = a + jav
    const ow = M - jav
    const oh = H - tepaH - 0.5
    quti(g, ox, 0.5, 0, ow, oh, 0.02, y.reyka ? ichQora : f2)
    if (y.reyka) for (let x = ox + 0.01; x < ox + ow - 0.03; x += 0.05) quti(g, x, 0.5, 0.02, 0.03, oh, 0.022, f2)
    const tw = Math.min(ow * 0.78, 1.66)
    const th = tw * 0.565
    const ty = 0.5 + (oh - th) / 2
    if (y.chiroq) {
      quti(g, ox + ow / 2 - tw / 2 + 0.03, ty + 0.03, 0.043, tw - 0.06, th - 0.06, 0.012, nurM)
      lampa(g, ox + ow / 2, ty + th + 0.1, 0.16, 0.5, 1.6)
      lampa(g, ox + ow / 2, ty - 0.12, 0.16, 0.4, 1.4)
    }
    quti(g, ox + ow / 2 - tw / 2, ty, 0.06, tw, th, 0.035, ekranM)
    // Osilib turgan past tumba
    quti(g, a, 0.18, 0, M, 0.32, D - 0.004, f)
    const s = Math.max(2, Math.round(M / 0.8))
    for (let i = 0; i < s; i++) yuz(g, a + (i * M) / s, 0.18, D, M / s, 0.32, f, t, 'tepa')
    if (y.chiroq) {
      quti(g, a + 0.05, 0.168, 0.1, M - 0.1, 0.012, 0.016, nurM)
      lampa(g, (a + b) / 2, 0.14, 0.12, 0.12, 1.5)
    }
    if (y.tepa) {
      quti(g, a, H - tepaH, 0, M, tepaH, 0.34, f)
      for (let i = 0; i < s; i++) yuz(g, a + (i * M) / s, H - tepaH, 0.34, M / s, tepaH, f, t, 'past')
    }
    return D
  }

  function dahliz(g: T.Group, y: Yigma) {
    const W = y.eni / 100
    const H = y.boyi / 100
    const D = 0.42
    const f = fasadM(y.rang, y.material)
    const f2 = fasadM(y.rang2, y.material)
    const t = { turi: y.tutqich, m: metall(y.tutqich === 'tilla' ? PROFIL.tilla : PROFIL.qora) }
    const oy = y.oyna ? Math.min(0.55, W * 0.24) : 0
    const sh = (W - oy) * 0.46
    const x0 = -W / 2
    quti(g, x0, 0, 0, W, 0.08, D - 0.04, qoraM)
    quti(g, x0, 0.08, 0, sh, H - 0.08, D - 0.004, f)
    const e = Math.max(1, Math.round(sh / 0.48))
    for (let i = 0; i < e; i++) yuz(g, x0 + (i * sh) / e, 0.08, D, sh / e, H - 0.08, f, t, i < e / 2 ? 'ong' : 'chap')
    const a = x0 + sh
    const M = W - sh - oy
    const tepaH = 0.48
    quti(g, a, 0.08, 0, M, H - tepaH - 0.08, 0.02, ichQora)
    for (let x = a + 0.01; x < a + M - 0.02; x += 0.05) quti(g, x, 0.08, 0.02, 0.03, H - tepaH - 0.08, 0.02, f2)
    quti(g, a, H - tepaH, 0, M, tepaH, D - 0.004, f)
    const s = Math.max(1, Math.round(M / 0.55))
    for (let i = 0; i < s; i++) yuz(g, a + (i * M) / s, H - tepaH, D, M / s, tepaH, f, t, 'past')
    if (y.chiroq) {
      quti(g, a + 0.03, H - tepaH - 0.012, D - 0.08, M - 0.06, 0.012, 0.016, nurM)
      lampa(g, a + M / 2, H - tepaH - 0.12, D - 0.06, 0.7, 2.4)
    }
    const kn = Math.max(2, Math.floor(M / 0.2))
    const paltolar = ['#8a5a3c', '#4a5560', '#c9b79b'].map(mato)
    for (let i = 0; i < kn; i++) {
      const hx = a + ((i + 0.5) * M) / kn
      quti(g, hx - 0.008, 1.68, 0.04, 0.016, 0.07, 0.05, t.m)
      if (i < Math.min(3, kn - 1)) {
        kiyim(g, hx, 1.69, 0.1 + (i % 2) * 0.09, 0.98 - i * 0.13, 0.055, paltolar[i], true)
      }
    }
    if (y.orindiq) {
      quti(g, a, 0.08, 0, M, 0.36, D - 0.004, ichQora)
      for (let i = 0; i < s; i++) yuz(g, a + (i * M) / s, 0.08, D, M / s, 0.34, f, t, 'tepa')
      quti(g, a, 0.42, 0, M, 0.02, D + 0.02, f2)
      quti(g, a + 0.01, 0.44, 0.03, M - 0.02, 0.07, D - 0.03, mato('#b7a68f'), 0.03)
    } else {
      quti(g, a, 0.3, 0.02, M, 0.02, D - 0.06, f2)
      for (let j = 0; j < Math.floor(M / 0.26); j++) for (const q of [0, 0.11]) quti(g, a + 0.05 + j * 0.26 + q, 0.32, 0.1, 0.09, 0.09, 0.26, paltolar[(j + 1) % 3], 0.035)
    }
    if (oy) {
      quti(g, W / 2 - oy, 0.08, 0, oy, H - 0.08, D - 0.004, f)
      quti(g, W / 2 - oy + 0.012, 0.1, D, oy - 0.024, H - 0.13, 0.012, oynaM)
      if (y.chiroq) for (const x of [W / 2 - oy + 0.004, W / 2 - 0.012]) quti(g, x, 0.1, D, 0.008, H - 0.13, 0.016, nurM)
    }
    return D
  }

  function tozala() {
    mebel.traverse((o) => (o as T.Mesh).geometry?.dispose())
    sahna.remove(mebel)
    vaqtincha.forEach((m) => m.dispose())
    vaqtincha = []
    eshiklar = []
  }

  function qur(y: Yigma) {
    tozala()
    urug = 4242
    mebel = new T.Group()
    const chuq = { kupe, oshxona, tv, dahliz }[y.tur](mebel, y)
    const W = y.eni / 100
    const H = y.boyi / 100
    quyosh.position.x = y.tur === 'oshxona' && y.shakl === 'burchak' ? 2.4 : -3.2
    const S = Math.max(2.62, H + 0.012)
    shift.position.y = S
    const burchakli = y.tur === 'oshxona' && y.shakl === 'burchak'
    yonDevor.visible = burchakli
    yonDevor.position.x = -W / 2 - 0.002
    olcham = { eni: W, boyi: S, orta: 0, chuq }
    burNishon = Math.max(burchakli ? 0.12 : -0.9, burNishon)
    if (burchakli && burNishon < 0.3) burNishon = 0.5
    sahna.add(mebel)
    eshikQoy()
    kadr()
  }

  function eshikQoy() {
    eshiklar.forEach((e) => {
      e.g.position.x = e.yopiq + (e.ochiq - e.yopiq) * ochilish
      e.g.visible = holat !== 'eshiksiz'
    })
  }

  function kameraQoy() {
    const { eni, boyi, chuq } = olcham
    const tg = Math.tan((kamera.fov * Math.PI) / 360)
    const c = Math.abs(Math.cos(burilish))
    const si = Math.abs(Math.sin(burilish))
    const keng = eni * c + chuq * si + 0.5
    const r = Math.max((boyi * 0.5 + 0.2) / tg, keng / 2 / (tg * kamera.aspect)) + (chuq > 1 ? chuq * 0.45 : chuq * 0.75)
    const mz = chuq > 1 ? chuq * 0.3 : 0.2
    kamera.position.set(Math.sin(burilish) * r, boyi * 0.52, mz + Math.cos(burilish) * r)
    kamera.lookAt(0, boyi * 0.478, mz)
  }

  let kutmoqda = 0
  function kadr() {
    if (!kutmoqda) kutmoqda = requestAnimationFrame(chiz)
  }
  let oldingi = 0
  function chiz(v: number) {
    kutmoqda = 0
    const dt = Math.min(0.05, (v - oldingi) / 1000 || 0.016)
    oldingi = v
    let yana = false
    const y = (a: number, b: number, tez: number) => {
      if (Math.abs(b - a) < 0.0015) return b
      yana = true
      return a + (b - a) * (1 - Math.exp(-dt * tez))
    }
    ochilish = y(ochilish, nishon, 3.4)
    burilish = y(burilish, burNishon, 7)
    eshikQoy()
    kameraQoy()
    chizuvchi.render(sahna, kamera)
    if (yana) kadr()
    else oldingi = 0
  }

  const kuzat = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = joy
    if (!w || !h) return
    chizuvchi.setPixelRatio(Math.min(2, devicePixelRatio))
    chizuvchi.setSize(w, h, false)
    kamera.aspect = w / h
    kamera.updateProjectionMatrix()
    // O'lcham o'zgarganda oq chaqnash bo'lmasin
    kameraQoy()
    chizuvchi.render(sahna, kamera)
  })
  kuzat.observe(joy)

  let bosildi: number | null = null
  let yurdi = 0
  tuval.addEventListener('pointerdown', (e) => {
    bosildi = e.clientX
    yurdi = 0
    tuval.style.cursor = 'grabbing'
  })
  const siljit = (e: PointerEvent) => {
    if (bosildi === null) return
    const d = e.clientX - bosildi
    bosildi = e.clientX
    yurdi += Math.abs(d)
    burNishon = Math.max(yonDevor.visible ? 0.05 : -0.95, Math.min(0.95, burNishon - d * 0.006))
    kadr()
  }
  const qoyib = () => {
    bosildi = null
    tuval.style.cursor = 'grab'
  }
  addEventListener('pointermove', siljit)
  addEventListener('pointerup', qoyib)
  addEventListener('pointercancel', qoyib)

  return {
    qur,
    bur(n: number) {
      burNishon = n
      kadr()
    },
    ochiqlik(h: Holat) {
      holat = h
      nishon = h === 'ochiq' ? 1 : 0
      kadr()
    },
    // Bosish bilan surishni ajratadi
    surildimi: () => yurdi > 8,
    yoq() {
      cancelAnimationFrame(kutmoqda)
      kuzat.disconnect()
      removeEventListener('pointermove', siljit)
      removeEventListener('pointerup', qoyib)
      removeEventListener('pointercancel', qoyib)
      tozala()
      doimiy.forEach((m) => m.dispose())
      xona.traverse((o) => (o as T.Mesh).geometry?.dispose())
      tola.dispose()
      polT.dispose()
      muhit.dispose()
      aks.dispose()
      pm.dispose()
      chizuvchi.dispose()
      tuval.remove()
    },
  }
}
