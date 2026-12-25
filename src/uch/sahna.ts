import * as T from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import xonaHdr from './xona.hdr?inline'
import type { Rang } from '../data/ranglar'
import type { Yigma } from '../data/yigma'

export type Holat = 'yopiq' | 'ochiq' | 'eshiksiz'

const PROFIL = { qora: '#191817', tilla: '#b48a4c', kumush: '#b9bcbd' }

export function sahnaYarat(joy: HTMLElement) {
  let yoqilgan = true
  const chizuvchi = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  chizuvchi.shadowMap.enabled = true
  chizuvchi.shadowMap.type = T.PCFSoftShadowMap
  chizuvchi.toneMapping = T.NeutralToneMapping
  chizuvchi.toneMappingExposure = 1.42
  const tuval = chizuvchi.domElement
  tuval.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab'
  joy.appendChild(tuval)

  const sahna = new T.Scene()
  sahna.background = new T.Color('#d8cfc2')
  // Haqiqiy xona suratidan yorug'lik (Poly Haven, CC0)
  let muhit: T.WebGLRenderTarget | null = null
  {
    const h = new RGBELoader().parse(Uint8Array.from(atob(xonaHdr.split(',')[1]), (c) => c.charCodeAt(0)).buffer)
    const t = new T.DataTexture(h.data, h.width, h.height, T.RGBAFormat, h.type)
    t.mapping = T.EquirectangularReflectionMapping
    t.minFilter = t.magFilter = T.LinearFilter
    t.flipY = true
    t.needsUpdate = true
    const pm = new T.PMREMGenerator(chizuvchi)
    muhit = pm.fromEquirectangular(t)
    pm.dispose()
    t.dispose()
    sahna.environment = muhit.texture
  }
  sahna.environmentRotation.y = 1.9
  sahna.environmentIntensity = 0.22
  const kamera = new T.PerspectiveCamera(30, 1, 0.1, 40)

  // Deraza nuri va xona osmoni. Tinch turganda har kadrda biroz siljiydi, soyalar yumshaydi
  const soya = (l: T.DirectionalLight) => {
    l.castShadow = true
    l.shadow.mapSize.set(1536, 1536)
    l.shadow.bias = -0.0005
    l.shadow.normalBias = 0.012
    Object.assign(l.shadow.camera, { left: -4.2, right: 4.2, top: 3.6, bottom: -3, near: 0.5, far: 18 })
    sahna.add(l)
    return l
  }
  const quyosh = soya(new T.DirectionalLight('#fffaf5', 1.6))
  const osmon = soya(new T.DirectionalLight('#f8f9fb', 1.75))
  let quyoshX = -3.2

  const yuklovchi = new T.TextureLoader()
  const rasmlar: T.Texture[] = []
  const rasm = (nom: string, rangli = true, taqror = 1, bur = 0) => {
    const t = yuklovchi.load(`uch/${nom}.jpg`, () => yoqilgan && kadr())
    t.wrapS = t.wrapT = T.RepeatWrapping
    if (rangli) t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    t.repeat.set(taqror, taqror)
    t.rotation = bur
    rasmlar.push(t)
    return t
  }
  const eman = rasm('eman')
  const emanN = rasm('eman-n', false)
  const yongoq = rasm('yongoq', true, 1, Math.PI / 2)
  const ichT = rasm('ich', true, 1, Math.PI / 2)
  const matoN = rasm('mato-n', false, 3)
  const nk = new T.Vector2(0.6, 0.6)
  const std = (o: T.MeshStandardMaterialParameters) => new T.MeshStandardMaterial(o)
  const devorM = std({ color: '#dcd8d0', roughness: 0.96 })
  const shiftM = std({ color: '#f1ede6', roughness: 1, emissive: '#f3eadc', emissiveIntensity: 0.42 })
  const polM = std({ color: '#ffffff', map: rasm('pol', true, 3.4, Math.PI / 2), normalMap: rasm('pol-n', false, 3.4, Math.PI / 2), roughnessMap: rasm('pol-r', false, 3.4, Math.PI / 2), roughness: 1.1 })
  const nurM = std({ color: '#fff', emissive: '#ffdcaa', emissiveIntensity: 3.4 })
  const qoraM = std({ color: '#161514', roughness: 0.5 })
  const ichM = std({ map: ichT, normalMap: emanN, normalScale: new T.Vector2(0.25, 0.25), roughness: 0.62 })
  const ichQora = std({ color: '#3c342d', roughness: 0.8 })
  const shishaM = new T.MeshPhysicalMaterial({ color: '#1d1a17', roughness: 0.1, transparent: true, opacity: 0.42, specularIntensity: 1, side: T.FrontSide, depthWrite: false })
  // Oynada haqiqiy xona surati ko'rinadi
  const aksT = rasm('aks')
  aksT.wrapT = T.ClampToEdgeWrapping
  const oynaM = new T.ShaderMaterial({
    uniforms: { aks: { value: aksT } },
    vertexShader: `varying vec3 vW; varying vec3 vN;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D aks; varying vec3 vW; varying vec3 vN;
      void main() {
        // Nuqtaga nisbatan chiziqli hisob: akslangan xonaning to'g'ri chiziqlari to'g'ri qoladi
        vec3 n = normalize(vN);
        vec3 q = reflect(vW - cameraPosition, n) / length(cameraPosition);
        vec3 o = vW - vec3(0.0, 1.3, vW.z);
        vec3 d = normalize(q + o * 0.24);
        vec2 uv = vec2(fract(atan(d.x, d.z) * 0.15915494 + 0.74), 0.5 + asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.02);
        gl_FragColor = vec4(textureLod(aks, uv, 0.0).rgb * vec3(0.86, 0.9, 0.9) * 0.72 + 0.008, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const ekranM = new T.MeshPhysicalMaterial({ color: '#060606', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 })
  const ILGAK = new T.TorusGeometry(0.02, 0.0022, 6, 14, Math.PI * 1.4)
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
  let lampalar: { l: T.PointLight; x: number; yarim: number }[] = []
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
        uv.setXY(i, (uv.getX(i) * a) / 1.25 + su, (uv.getY(i) * b) / 1.25 + sv)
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
    const o = r.yogoch ? { color: '#ffffff', map: r.id === 'eman' ? eman : yongoq, normalMap: emanN, normalScale: nk } : { color: r.hex }
    const m =
      material === 'Akril'
        ? new T.MeshPhysicalMaterial({ ...o, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03 })
        : std({ ...o, roughness: material === 'LDSP' ? 0.72 : 0.42 })
    vaqtincha.push(m)
    return m
  }

  const metall = (rang: string) => {
    const m = std({ color: rang, roughness: 0.32, metalness: rang === PROFIL.qora ? 0.4 : 0.9 })
    vaqtincha.push(m)
    return m
  }
  const mato = (rang: string) => {
    const m = std({ color: rang, roughness: 0.95, normalMap: matoN, normalScale: new T.Vector2(0.9, 0.9) })
    vaqtincha.push(m)
    return m
  }

  function lampa(g: T.Object3D, x: number, y: number, z: number, kuch: number, uzoq: number, yarim = 0.3) {
    const l = new T.PointLight('#ffd6a6', kuch * 0.72, uzoq, 1.6)
    l.position.set(x, y, z)
    g.add(l)
    lampalar.push({ l, x, yarim })
  }

  // Ilgichdagi kiyim: burmali mato, yon tomoni ko'rinadi
  function kiyim(g: T.Object3D, x: number, y: number, z: number, boy: number, qalin: number, m: T.Material, oldi = false) {
    const A = 44
    const B = 20
    const pos: number[] = []
    const uv: number[] = []
    const ix: number[] = []
    const f1 = tas() * 6
    const f2 = tas() * 6
    const burma = 5 + Math.floor(tas() * 4)
    const eni = 0.2 + tas() * 0.035
    for (let j = 0; j <= B; j++) {
      const v = j / B
      const yelka = Math.min(1, Math.sqrt(v * 7.5))
      const w = eni * (0.16 + 0.84 * yelka) * (1 + 0.07 * v)
      const t = qalin * (0.35 + 0.65 * Math.min(1, v * 5)) * (0.8 + 0.5 * v)
      for (let i = 0; i <= A; i++) {
        const a = (i / A) * Math.PI * 2
        const c = Math.cos(a)
        const sn = Math.sin(a)
        const b = Math.sin(a * burma + f1 + v * 1.4) * 0.3 * v + Math.sin(a * 3 + f2) * 0.14 * v
        pos.push(Math.sign(c) * Math.pow(Math.abs(c), 0.8) * w * (1 + b * 0.07), -v * boy - (1 - yelka) * 0.005 + Math.sin(a * 2 + f1) * 0.007 * v, sn * t * (1 + b) + Math.sin(v * 3 + f2) * 0.006)
        uv.push((i / A) * 1.1, v * boy * 1.6)
        if (i < A && j < B) {
          const q = j * (A + 1) + i
          ix.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1)
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(ix)
    geo.computeVertexNormals()
    const k = new T.Mesh(geo, m)
    ;(m as T.MeshStandardMaterial).side = T.DoubleSide
    k.rotation.y = oldi ? (tas() - 0.5) * 0.3 : Math.PI / 2 + (tas() - 0.5) * 0.2
    k.position.set(x, y, z)
    k.castShadow = k.receiveShadow = true
    g.add(k)
    const ilgak = new T.Mesh(ILGAK, qoraM)
    ilgak.position.set(x, y + 0.012, z)
    ilgak.rotation.y = k.rotation.y
    g.add(ilgak)
  }

  // Kupe ichidagi bitta bo'lim
  function bolim(g: T.Object3D, x: number, w: number, boy: number, d: number, turi: 'ilgich' | 'uzun' | 'javon', matolar: T.Material[], metal: T.Material, chiroq: boolean, kitoblar: T.Material[]) {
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
          const sv = Math.max(1, Math.round(w / 0.42))
          for (let j = 0; j < sv; j++) quti(g, x + 0.03 + (j * (w - 0.04)) / sv, y + p, 0.12, (w - 0.04) / sv - 0.03, 0.22, 0.4, matolar[(j * 2 + 1) % matolar.length], 0.012)
          continue
        }
        if (i % 4 === 3) {
          for (let q = 0; q < Math.floor(w / 0.05) - 5; q++) quti(g, x + 0.05 + q * 0.043, y + p, 0.16, 0.034, 0.2 + tas() * 0.05, 0.17, kitoblar[Math.floor(tas() * kitoblar.length)])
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
      kiyim(g, kx, tepa - 0.1, d / 2, Math.min(boyk, tepa - 0.16 - past), 0.017 + tas() * 0.012, matolar[(guruh + Math.floor(i / 3)) % matolar.length])
      kx += 0.052 + tas() * 0.026
      i++
      if (kx > x + w * 0.8 && tas() > 0.6) break
    }
    if (turi === 'ilgich') for (let q = 0; q < 3; q++) quti(g, x + w * 0.18 + tas() * 0.01, past + p + q * 0.05, 0.12, 0.32, 0.047, 0.34, matolar[(q + 3) % matolar.length], 0.02)
  }

  function kupe(g: T.Group, y: Yigma) {
    const W = y.eni / 100
    const H = y.boyi / 100
    const D = 0.62
    const x0 = -W / 2
    const f = fasadM(y.rang, y.material)
    const pr = metall(PROFIL[y.profil])
    const matolar = ['#e9e3d8', '#8c7a66', '#39424a', '#b9a58c', '#c7bfb3', '#5c5148', '#a08468', '#77806f'].map(mato)
    const kitoblar = ['#e4dccd', '#3d4a4f', '#a78b6d', '#7c3f30', '#c9c0b0', '#2e2b29'].map((c) => {
      const m = std({ color: c, roughness: 0.7 })
      vaqtincha.push(m)
      return m
    })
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
      bolim(ich, bx + (i ? 0.009 : 0), w - (i ? 0.009 : 0) - (i < n - 1 ? 0.009 : 0), H - 0.05, D - 0.06, tartib[i % tartib.length], matolar, pr, y.chiroq, kitoblar)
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
    const tosh = y.tosh === 'yogoch' ? std({ map: eman, normalMap: emanN, roughness: 0.55 }) : std({ color: y.tosh === 'oq' ? '#efece6' : '#2b2a29', roughness: 0.28 })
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
    lampalar = []
  }

  function qur(y: Yigma) {
    tozala()
    urug = 4242
    mebel = new T.Group()
    const chuq = { kupe, oshxona, tv, dahliz }[y.tur](mebel, y)
    const W = y.eni / 100
    const H = y.boyi / 100
    quyoshX = y.tur === 'oshxona' && y.shakl === 'burchak' ? 2.4 : -3.2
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

  // Tinch turganda ko'p kadr qo'shilib, suratdek yumshoq soya va tekis qirra chiqadi
  const NECHTA = 56
  const turi = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }
  const bir = new T.WebGLRenderTarget(4, 4, turi)
  const jami = new T.WebGLRenderTarget(4, 4, { ...turi, depthBuffer: false })
  const parda = new T.Mesh(new T.PlaneGeometry(2, 2))
  parda.frustumCulled = false
  const pardaS = new T.Scene().add(parda)
  const pardaK = new T.Camera()
  const vs = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
  const qoshM = new T.ShaderMaterial({ uniforms: { r: { value: bir.texture } }, vertexShader: vs, fragmentShader: 'uniform sampler2D r; varying vec2 vUv; void main() { gl_FragColor = vec4(min(texture2D(r, vUv).rgb, 12.0), 1.0); }', blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false, toneMapped: false })
  const korsatM = new T.ShaderMaterial({ uniforms: { r: { value: jami.texture }, n: { value: 1 } }, vertexShader: vs, fragmentShader: `uniform sampler2D r; uniform float n; varying vec2 vUv;
    void main() { gl_FragColor = vec4(texture2D(r, vUv).rgb / n, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, depthTest: false, depthWrite: false })
  let yigildi = 0

  const halton = (i: number, b: number) => {
    let f = 1
    let v = 0
    for (; i > 0; i = Math.floor(i / b)) {
      f /= b
      v += f * (i % b)
    }
    return v
  }
  function yoruglik(i: number) {
    const a = halton(i + 1, 2)
    const b = halton(i + 1, 3)
    const c = halton(i + 1, 5)
    const d = halton(i + 1, 7)
    quyosh.position.set(quyoshX + (a - 0.5) * 2.6, 3.7 + (b - 0.5) * 2, 5.6 + (c - 0.5) * 1.5)
    // Oldi va tepa yarim sharning hamma tomoni
    const f = a * Math.PI * 2
    const rr = Math.sqrt(b) * 0.96
    osmon.position.set(Math.cos(f) * rr * 8, 1.4 + (Math.sin(f) * rr * 0.62 + 0.36) * 8, Math.sqrt(1 - rr * rr) * 8 + 0.8)
    for (const q of lampalar) q.l.position.x = q.x + (d - 0.5) * 2 * q.yarim
  }
  function tinchYoruglik() {
    quyosh.position.set(quyoshX, 3.7, 5.6)
    osmon.position.set(1.8, 4.6, 7)
    for (const q of lampalar) q.l.position.x = q.x
  }

  let kutmoqda = 0
  let band = true
  function kadr() {
    yigildi = 0
    band = true
    if (!kutmoqda) kutmoqda = requestAnimationFrame(chiz)
  }
  let oldingi = 0
  function chiz(v: number) {
    kutmoqda = 0
    if (!yoqilgan) return
    if (band) {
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
      tinchYoruglik()
      chizuvchi.render(sahna, kamera)
      if (!yana) {
        band = false
        oldingi = 0
        chizuvchi.setRenderTarget(jami)
        chizuvchi.setClearColor(0, 1)
        chizuvchi.clear()
        chizuvchi.setRenderTarget(null)
      }
    } else {
      const { width: w, height: h } = bir
      for (let k = 0; k < 2 && yigildi < NECHTA; k++) {
        yoruglik(yigildi)
        kamera.setViewOffset(w, h, halton(yigildi + 1, 2) - 0.5, halton(yigildi + 1, 3) - 0.5, w, h)
        chizuvchi.setRenderTarget(bir)
        chizuvchi.render(sahna, kamera)
        kamera.clearViewOffset()
        parda.material = qoshM
        chizuvchi.autoClear = false
        chizuvchi.setRenderTarget(jami)
        chizuvchi.render(pardaS, pardaK)
        chizuvchi.autoClear = true
        chizuvchi.setRenderTarget(null)
        yigildi++
      }
      // Birinchi namunalar qattiq soyali, shuning uchun yetarlicha yig'ilgach ko'rsatamiz
      if (yigildi >= 14) {
        parda.material = korsatM
        korsatM.uniforms.n.value = yigildi
        chizuvchi.render(pardaS, pardaK)
      }
    }
    if (band || yigildi < NECHTA) kutmoqda = requestAnimationFrame(chiz)
  }

  const kuzat = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = joy
    if (!w || !h) return
    chizuvchi.setPixelRatio(Math.min(2, devicePixelRatio))
    chizuvchi.setSize(w, h, false)
    kamera.aspect = w / h
    kamera.updateProjectionMatrix()
    const o = chizuvchi.getDrawingBufferSize(new T.Vector2())
    bir.setSize(o.x, o.y)
    jami.setSize(o.x, o.y)
    // O'lcham o'zgarganda oq chaqnash bo'lmasin
    kameraQoy()
    tinchYoruglik()
    chizuvchi.render(sahna, kamera)
    kadr()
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
    tayyormi: () => !band && yigildi >= NECHTA,
    // Bosish bilan surishni ajratadi
    surildimi: () => yurdi > 8,
    yoq() {
      yoqilgan = false
      cancelAnimationFrame(kutmoqda)
      kuzat.disconnect()
      removeEventListener('pointermove', siljit)
      removeEventListener('pointerup', qoyib)
      removeEventListener('pointercancel', qoyib)
      tozala()
      doimiy.forEach((m) => m.dispose())
      xona.traverse((o) => (o as T.Mesh).geometry?.dispose())
      for (const t of rasmlar) t.dispose()
      for (const x of [bir, jami, muhit, qoshM, korsatM, ILGAK, parda.geometry, quyosh, osmon]) x?.dispose()
      chizuvchi.dispose()
      tuval.remove()
    },
  }
}
