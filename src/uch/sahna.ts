import * as T from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import xonaHdr from './xona.hdr?inline'
import type { Rang } from '../data/ranglar'
import type { Yigma } from '../data/yigma'

// ong: kupening oxirgi eshigi surilgan, o'ng tomonining ichi ko'rinadi
export type Holat = 'yopiq' | 'ochiq' | 'ong' | 'eshiksiz'

const PROFIL = { qora: '#191817', tilla: '#b48a4c', kumush: '#b9bcbd' }

// qol: eshik ustida ko'rsatib beradigan qo'l belgisi (SVG yo'li)
type Korsat = { qol?: string }

// ozgardi: mijoz kupe eshigini o'zi surganda yangi holatni aytadi. chizildi: birinchi ko'rinish tayyor bo'lganda bir marta.
// telefon: videokarta bitta kadrni tugatmaguncha keyingisi berilmaydi va sifat uning tezligiga qarab tanlanadi, sahifa qotmaydi
export function sahnaYarat(joy: HTMLElement, korsat?: Korsat, ozgardi?: (h: Holat) => void, chizildi?: () => void, telefon = false) {
  let yoqilgan = true
  // Ekranga faqat tayyor surat chiqadi, qirralar undan oldin tekislanadi
  const chizuvchi = new T.WebGLRenderer({ antialias: false, powerPreference: telefon ? 'default' : 'high-performance' })
  chizuvchi.debug.checkShaderErrors = import.meta.env.DEV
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
  // Oshxona uchun: derazadan barglar orasidan tushgan nur
  const deraza = new T.SpotLight('#fff3e6', 0, 0, 0.36, 0.5, 0)
  {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const x = c.getContext('2d')!
    x.fillStyle = '#000'
    x.fillRect(0, 0, 512, 512)
    x.filter = 'blur(5px)'
    x.fillStyle = '#fff'
    for (const [a, b] of [[96, 60], [262, 60], [96, 232], [262, 232]]) x.fillRect(a, b, 152, 160)
    x.filter = 'blur(7px)'
    let u = 77
    const r = () => (u = (u * 16807) % 2147483647) / 2147483647
    x.fillStyle = 'rgba(0,0,0,.72)'
    for (let i = 0; i < 46; i++) {
      x.beginPath()
      x.ellipse(60 + r() * 230, 30 + r() * 300, 9 + r() * 9, 26 + r() * 18, r() * 3, 0, 7)
      x.fill()
    }
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    deraza.map = t
    deraza.castShadow = true
    deraza.shadow.mapSize.set(1024, 1024)
    deraza.shadow.bias = -0.0004
    deraza.shadow.normalBias = 0.012
    deraza.shadow.camera.near = 3
    deraza.shadow.camera.far = 16
    deraza.target.position.set(0.1, 1.15, 0.3)
    deraza.visible = false
    sahna.add(deraza, deraza.target)
  }

  const yuklovchi = new T.TextureLoader()
  const rasmlar: T.Texture[] = []
  let kelmagan = 0 // hali yuklanmagan sirt rasmlari
  const rasm = (nom: string, rangli = true, taqror = 1, bur = 0) => {
    const keldi = () => {
      kelmagan--
      if (yoqilgan) kadr('yangi')
    }
    kelmagan++
    const t = yuklovchi.load(`uch/${nom}.jpg`, keldi, undefined, keldi)
    t.wrapS = t.wrapT = T.RepeatWrapping
    if (rangli) t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    t.repeat.set(taqror, taqror)
    t.rotation = bur
    rasmlar.push(t)
    return t
  }
  const emanN = rasm('eman-n', false)
  const ichT = rasm('ich', true, 1, Math.PI / 2)
  const matoN = rasm('mato-n', false, 3)
  // Shkafning ichki nuri: har shkafniki o'ziniki va faqat o'sha shkaf ichidagi narsalarga tushadi.
  // Oddiy chiroq bo'lsa, boshqa eshik ochilganda u yoqqa ko'chib, oldingi shkaf qorong'ilashib qolardi
  type IchNur = { kuch: { value: number }; joy: { value: T.Vector3 } }
  const nursiz: IchNur = { kuch: { value: 0 }, joy: { value: new T.Vector3() } }
  function nurla<M extends T.MeshStandardMaterial>(m: M, nur = nursiz) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.ichKuch = nur.kuch
      sh.uniforms.ichJoy = nur.joy
      sh.fragmentShader = 'uniform float ichKuch;\nuniform vec3 ichJoy;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (ichKuch > 0.0) {
          vec3 ichL = (viewMatrix * vec4(ichJoy, 1.0)).xyz + vViewPosition;
          float ichD = length(ichL);
          totalEmissiveRadiance += diffuseColor.rgb * (1.0 - metalnessFactor) * RECIPROCAL_PI * vec3(1.0, 0.871, 0.686) * ichKuch * getDistanceAttenuation(ichD, 1.1, 1.4) * max(dot(normal, ichL / ichD), 0.0);
        }`)
    }
    return m
  }
  const std = (o: T.MeshStandardMaterialParameters) => nurla(new T.MeshStandardMaterial(o))
  const devorM = std({ color: '#dcd8d0', roughness: 0.96 })
  const shiftM = std({ color: '#f1ede6', roughness: 1, emissive: '#f3eadc', emissiveIntensity: 0.42 })
  const polM = std({ color: '#ffffff', map: rasm('pol', true, 3.4, Math.PI / 2), normalMap: rasm('pol-n', false, 3.4, Math.PI / 2), roughnessMap: rasm('pol-r', false, 3.4, Math.PI / 2), roughness: 1.1 })
  const nurM = std({ color: '#fff', emissive: '#ffdcaa', emissiveIntensity: 3.4 })
  const qoraM = std({ color: '#161514', roughness: 0.5 })
  const ichM = std({ color: '#d9ccb8', roughness: 0.64 })
  const taxtaM = std({ map: ichT, normalMap: emanN, normalScale: new T.Vector2(0.25, 0.25), roughness: 0.62 })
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
  const ekranM = new T.MeshPhysicalMaterial({ color: '#060606', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 3 })
  // Oshxona buyumlari
  const marmarT = rasm('marmar')
  const chinniM = new T.MeshPhysicalMaterial({ color: '#f4f1ea', roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.08, envMapIntensity: 2 })
  const polatM = std({ color: '#b9bab8', roughness: 0.3, metalness: 1, envMapIntensity: 3.5 })
  const tillaM = std({ color: '#c39a5c', roughness: 0.28, metalness: 1, envMapIntensity: 3.5 })
  const billurM = new T.MeshPhysicalMaterial({ color: '#eef4f3', roughness: 0.04, transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide, envMapIntensity: 4 })
  const bargM = std({ color: '#6f8062', roughness: 0.7, side: T.DoubleSide })
  const shkafIchM = std({ color: '#ece7de', roughness: 0.6 })
  // Aylanma shakllar: [radius, balandlik]
  const aylanma = (n: number[][]) => new T.LatheGeometry(n.map(([a, b]) => new T.Vector2(a, b)), 30)
  const SHAKL = {
    piyola: aylanma([[0, 0], [0.021, 0], [0.023, 0.007], [0.04, 0.026], [0.049, 0.052], [0.047, 0.052], [0.037, 0.028], [0.018, 0.011], [0, 0.009]]),
    kosa: aylanma([[0, 0], [0.034, 0], [0.036, 0.01], [0.064, 0.036], [0.078, 0.07], [0.075, 0.07], [0.06, 0.038], [0.03, 0.015], [0, 0.013]]),
    likop: aylanma([[0, 0], [0.066, 0], [0.07, 0.004], [0.122, 0.017], [0.123, 0.02], [0.074, 0.009], [0, 0.007]]),
    choynak: aylanma([[0, 0], [0.045, 0], [0.05, 0.004], [0.077, 0.035], [0.08, 0.06], [0.062, 0.098], [0.038, 0.114], [0.04, 0.119], [0.026, 0.13], [0.008, 0.135], [0.012, 0.146], [0.007, 0.153], [0, 0.154]]),
    stakan: aylanma([[0, 0.004], [0.028, 0.004], [0.034, 0.12]]),
    qozon: aylanma([[0, 0], [0.1, 0], [0.108, 0.008], [0.11, 0.115], [0.113, 0.118], [0.1, 0.128], [0.03, 0.14], [0, 0.142]]),
    dasta: new T.CylinderGeometry(0.016, 0.012, 0.022, 16),
    halqa: new T.TorusGeometry(0.0485, 0.0014, 6, 32),
    quloq: new T.TorusGeometry(0.036, 0.007, 8, 18, Math.PI * 1.1),
    jumrak: new T.CylinderGeometry(0.007, 0.014, 0.085, 12),
    banka: new T.CylinderGeometry(0.045, 0.045, 0.15, 24),
    qopqoq: new T.CylinderGeometry(0.047, 0.047, 0.018, 24),
    don: new T.CylinderGeometry(0.042, 0.042, 0.1, 24),
  }
  for (const m of [shishaM, ekranM, chinniM, billurM]) nurla(m)
  const donlar = ['#efe6d2', '#8c4a2c', '#d9b26a', '#5a4632'].map((color) => std({ color, roughness: 0.9 }))
  const ILGAK = new T.TorusGeometry(0.02, 0.0022, 6, 14, Math.PI * 1.4)
  const doimiy: T.Material[] = [devorM, shiftM, polM, nurM, qoraM, ichM, taxtaM, ichQora, shishaM, oynaM, ekranM, chinniM, polatM, tillaM, billurM, bargM, shkafIchM, ...donlar]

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
  // Shiftdagi nuqtali chiroqlar, faqat oshxonada
  const nuqtalar = new T.Group()
  for (let i = -3; i <= 3; i++) {
    const c = new T.Mesh(new T.CylinderGeometry(0.042, 0.042, 0.006, 24), nurM)
    const h = new T.Mesh(new T.TorusGeometry(0.047, 0.006, 8, 28), qoraM)
    h.rotation.x = Math.PI / 2
    const q = new T.Group().add(c, h)
    q.position.set(i * 0.95, -0.003, 1.15)
    nuqtalar.add(q)
  }
  xona.add(nuqtalar)
  sahna.add(xona)

  let mebel = new T.Group()
  sahna.add(mebel)
  let vaqtincha: T.Material[] = []
  // p: hozir qancha ochiq, n: qancha ochilishi kerak. ichi faqat ochilganda chiziladi, yopiqda o'rniga qora to'ldirma turadi
  type Eshik = { g: T.Object3D; oq: 'x' | 'z' | 'ry' | 'rx'; yopiq: number; ochiq: number; p: number; n: number; ichi: T.Object3D[]; toldirma?: T.Object3D; markaz?: T.Vector3; yuzi?: T.Vector3; belgi?: number; asosiy?: boolean; nur?: IchNur }
  let eshiklar: Eshik[] = []
  let ustida: Eshik | null = null
  // Oxirgi qo'shilgan eshik ustida miltillovchi nuqta turadi, n: tartibi
  const belgila = (n: number) => (eshiklar[eshiklar.length - 1].belgi = n)
  // Kupe: eshiklar yo'lining chap cheti, bitta eshik eni va har eshik suriladigan qo'shni joy
  let yol = { x: 0, eni: 1, boyi: 1, z: 0, qoshni: [] as number[] }
  let hozirgiTur: Yigma['tur'] | null = null
  let korsatildi = false
  let lampalar: { l: T.PointLight; x: number; yarim: number }[] = []
  let nishon = 0
  let holat: Holat = 'yopiq'
  let burilish = 0
  let burNishon = 0
  let olcham = { eni: 3, boyi: 2.7, orta: 0, chuq: 0.6 }
  let kor = olcham // kamera hozir ko'rib turgan o'lcham, yangisiga ohista yetib boradi
  let hozirgiY: Yigma | null = null
  let kelgusi: Yigma | null = null
  let urug = 1
  const tas = () => (urug = (urug * 16807) % 2147483647) / 2147483647

  // Taxtalar tayyor qolipdan olinadi: o'lcham surilganda yuzlab taxta har kadrda qayta quriladi
  const BIR = new T.BoxGeometry(1, 1, 1)
  const QOLIP = new T.BoxGeometry(1, 1, 1, 7, 7, 7)
  {
    const p = QOLIP.attributes.position
    const n = QOLIP.attributes.normal
    const v = new T.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      for (const o of ['x', 'y', 'z'] as const) v[o] -= Math.sign(v[o]) / 14
      v.normalize()
      n.setXYZ(i, v.x, v.y, v.z)
    }
  }
  function yumaloqQuti(w: number, h: number, d: number, r: number) {
    const geo = QOLIP.clone()
    const p = geo.attributes.position.array
    const n = geo.attributes.normal.array
    const uv = geo.attributes.uv.array
    const b = [w / 2 - r, h / 2 - r, d / 2 - r]
    for (let i = 0; i < p.length; i++) p[i] = Math.sign(p[i]) * b[i % 3] + n[i] * r
    for (let i = 0, k = p.length / 3; i < k; i++) {
      const yuz = Math.floor((i * 6) / k)
      const [x, y, z] = [p[i * 3] / w, p[i * 3 + 1] / h, p[i * 3 + 2] / d]
      uv[i * 2] = 0.5 + [-z, z, x, x, x, -x][yuz]
      uv[i * 2 + 1] = 0.5 + [y, y, -z, z, y, y][yuz]
    }
    return geo
  }
  function quti(g: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, m: T.Material, yumaloq = 0) {
    const rasmli = !yumaloq && !!(m as T.MeshStandardMaterial).map
    const geo = yumaloq ? yumaloqQuti(w, h, d, Math.min(yumaloq, w / 2.1, h / 2.1, d / 2.1)) : rasmli ? new T.BoxGeometry(w, h, d) : BIR
    if (rasmli) {
      const uv = geo.attributes.uv
      const yuz = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
      const uzluksiz = m.userData.uzluksiz
      let su = tas()
      let sv = tas()
      for (let i = 0; i < uv.count; i++) {
        const [a, b] = yuz[Math.floor(i / 4)]
        if (uzluksiz) {
          su = (i < 8 ? z : x) / 1.25
          sv = (i >= 8 && i < 16 ? -z - d : y) / 1.25
        }
        uv.setXY(i, (uv.getX(i) * a) / 1.25 + su, (uv.getY(i) * b) / 1.25 + sv)
      }
    }
    const q = new T.Mesh(geo, m)
    q.position.set(x + w / 2, y + h / 2, z + d / 2)
    if (geo === BIR) q.scale.set(w, h, d)
    q.castShadow = m !== shishaM && m !== nurM
    q.receiveShadow = m !== nurM
    g.add(q)
    return q
  }

  function fasadM(r: Rang) {
    const m = std({ color: r.hex, roughness: 0.42 })
    vaqtincha.push(m)
    return m
  }

  const metall = (rang: string) => {
    const m = std({ color: rang, roughness: 0.32, metalness: rang === PROFIL.qora ? 0.4 : 0.9 })
    vaqtincha.push(m)
    return m
  }
  const matoXotira = new Map<string, T.MeshStandardMaterial>()
  const mato = (rang: string, turi = '') => {
    const bor = matoXotira.get(rang + turi)
    if (bor) return bor
    const m = std({ color: rang, roughness: 0.95, normalMap: matoN, normalScale: new T.Vector2(0.9, 0.9) })
    matoXotira.set(rang + turi, m)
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
    const f = fasadM(y.rang)
    const pr = metall(PROFIL[y.profil])
    const matolar = ['#e9e3d8', '#8c7a66', '#39424a', '#b9a58c', '#c7bfb3', '#5c5148', '#a08468', '#77806f'].map((c) => mato(c))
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
    // oldingi yo'ldagi eshiklar: "Ochiq" bosilganda shular suriladi. Qolganlari orqa yo'lda, o'zi bosilsa yuradi
    const oldingilar = e === 2 ? [0] : e === 3 ? [1] : e === 4 ? [1, 2] : [1, 3]
    const qoshni = { 2: [1, 0], 3: [1, 2, 1], 4: [1, 0, 3, 2], 5: [1, 0, 3, 4, 3] }[e]!
    yol = { x: x0 + 0.022, eni: ew, boyi: H, z: D - 0.03, qoshni }
    for (let i = 0; i < e; i++) {
      const eg = new T.Group()
      const kochma = oldingilar.includes(i)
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
      eshiklar.push({ g: eg, oq: 'x', yopiq: px, ochiq: x0 + 0.022 + qoshni[i] * ew - 0.006, asosiy: kochma, p: 0, n: 0, ichi: [], yuzi: new T.Vector3(px + ew / 2, H * 0.5, D) })
      if (chet) belgila(i ? 2 : 1)
    }
    return D
  }

  type Tutqich = { turi: Yigma['tutqich']; m: T.Material }

  // Eshik yoki tortma yuzi, tutqichi bilan
  function yuz(g: T.Object3D, x: number, y: number, z: number, w: number, h: number, m: T.Material, t: Tutqich, qayer: 'tepa' | 'past' | 'chap' | 'ong') {
    quti(g, x + 0.0015, y + 0.0015, z, w - 0.003, h - 0.003, 0.019, m, (m as T.MeshStandardMaterial).map ? 0 : 0.0022)
    if (t.turi === 'yashirin') return
    const u = 0.16
    if (qayer === 'tepa' || qayer === 'past') quti(g, x + w / 2 - u / 2, qayer === 'tepa' ? y + h - 0.045 : y + 0.035, z + 0.03, u, 0.01, 0.01, t.m)
    else quti(g, qayer === 'chap' ? x + 0.035 : x + w - 0.045, y + h / 2 - Math.min(0.3, h * 0.3), z + 0.03, 0.01, Math.min(0.6, h * 0.6), 0.01, t.m)
  }

  // Bitta shkaf bo'lmasi: yopiq turganda qora to'ldirma, ochilganda ichi, tokchalari va buyumlari ko'rinadi.
  // x, y: chap past burchak, D: old yuz, eshik shu tekislikda ochiladi
  type Ochil = 'chap' | 'ong' | 'tepaga' | 'pastga' | 'tortma'
  type Ichi = (q: T.Group, w: number, h: number, d: number) => void
  function modul(g: T.Object3D, x: number, y: number, D: number, w: number, h: number, m: T.Material, t: Tutqich, qayer: 'tepa' | 'past' | 'chap' | 'ong', ochil: Ochil, toldir: Ichi, tirqish = 0) {
    const toldirma = quti(g, x + 0.002, y + 0.002, 0.002, w - 0.004, h - 0.004, D - 0.006, ichQora)
    const p = 0.016
    const d = D - 0.012
    const ich = new T.Group()
    ich.position.set(x + 0.003, y + 0.003, 0)
    g.add(ich)
    const iw = w - 0.006
    const ih = h - 0.006
    quti(ich, 0, 0, 0.002, p, ih, d, shkafIchM)
    quti(ich, iw - p, 0, 0.002, p, ih, d, shkafIchM)
    quti(ich, p, 0, 0.002, iw - 2 * p, p, d, shkafIchM)
    quti(ich, p, ih - p, 0.002, iw - 2 * p, p, d, shkafIchM)
    quti(ich, p, p, 0.002, iw - 2 * p, ih - 2 * p, 0.006, shkafIchM)
    const eg = new T.Group()
    const fh = h - tirqish
    const ichi: T.Object3D[] = [ich]
    let e: Eshik
    if (ochil === 'tortma') {
      eg.position.set(x, y, D)
      yuz(eg, 0, 0, 0, w, fh, m, t, qayer)
      const dd = Math.min(0.5, d - 0.03)
      const bh = Math.min(h - 0.05, 0.2)
      const quticha = new T.Group()
      quticha.position.set(0.025, 0.022, -dd)
      const qw = w - 0.05
      quti(quticha, 0, 0, 0, 0.013, bh, dd, shkafIchM)
      quti(quticha, qw - 0.013, 0, 0, 0.013, bh, dd, shkafIchM)
      quti(quticha, 0.013, 0, 0, qw - 0.026, bh, 0.013, shkafIchM)
      quti(quticha, 0.013, 0, 0.013, qw - 0.026, 0.01, dd - 0.013, shkafIchM)
      toldir(quticha, qw, bh, dd)
      eg.add(quticha)
      ichi.push(quticha)
      e = { g: eg, oq: 'z', yopiq: D, ochiq: D + dd * 0.8, p: 0, n: 0, ichi, toldirma }
    } else {
      toldir(ich, iw, ih, d)
      const o = { chap: [x, y, 0, 0], ong: [x + w, y, -w, 0], tepaga: [x, y + fh, 0, -fh], pastga: [x, y, 0, 0] }[ochil]
      eg.position.set(o[0], o[1], D)
      yuz(eg, o[2], o[3], 0, w, fh, m, t, qayer)
      e = { g: eg, oq: ochil === 'chap' || ochil === 'ong' ? 'ry' : 'rx', yopiq: 0, ochiq: { chap: -1.82, ong: 1.82, tepaga: -1.42, pastga: 1.5 }[ochil], p: 0, n: 0, ichi, toldirma }
    }
    g.add(eg)
    g.updateWorldMatrix(true, false)
    e.markaz = g.localToWorld(new T.Vector3(x + w / 2, y + h * 0.72, D * 0.72))
    e.yuzi = g.localToWorld(new T.Vector3(x + w / 2, y + h / 2, D + 0.02))
    eshiklar.push(e)
    return eg
  }

  // Shkafning ko'rinadigan tashqi yonlari, fasad rangida
  function korpus(g: T.Object3D, x: number, y: number, w: number, h: number, D: number, m: T.Material) {
    for (const q of [x, x + w - 0.008]) quti(g, q, y, 0, 0.008, h, D - 0.001, m)
    for (const q of [y, y + h - 0.008]) quti(g, x + 0.008, q, 0, w - 0.016, 0.008, D - 0.001, m)
  }

  function tokchalar(q: T.Group, w: number, h: number, d: number, n: number, toldir: (i: number, y: number, w: number, balandlik: number) => void) {
    const b = (h - 0.016) / n
    for (let i = 0; i < n; i++) {
      if (i) quti(q, 0.016, i * b, 0.01, w - 0.032, 0.016, d - 0.03, shkafIchM)
      toldir(i, i * b + 0.016, w, b - 0.016)
    }
  }
  const qoy = (q: T.Object3D, geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, k = 1) => {
    const o = new T.Mesh(geo, m)
    o.position.set(x, y, z)
    o.scale.setScalar(k)
    o.castShadow = m !== billurM
    o.receiveShadow = true
    q.add(o)
    return o
  }
  const piyola = (q: T.Object3D, x: number, y: number, z: number, k = 1) => {
    qoy(q, SHAKL.piyola, chinniM, x, y, z, k)
    qoy(q, SHAKL.halqa, tillaM, x, y + 0.0515 * k, z, k).rotation.x = Math.PI / 2
  }
  const choynak = (q: T.Object3D, x: number, y: number, z: number, bur = 0) => {
    const o = new T.Group()
    qoy(o, SHAKL.choynak, chinniM, 0, 0, 0)
    const quloq = qoy(o, SHAKL.quloq, chinniM, -0.072, 0.064, 0)
    quloq.rotation.z = Math.PI / 2 - 0.15
    const j = qoy(o, SHAKL.jumrak, chinniM, 0.094, 0.077, 0)
    j.rotation.z = -0.72
    const h = qoy(o, SHAKL.halqa, tillaM, 0, 0.117, 0, 0.8)
    h.rotation.x = Math.PI / 2
    o.position.set(x, y, z)
    o.rotation.y = bur
    q.add(o)
  }
  const banka = (q: T.Object3D, x: number, y: number, z: number, i: number) => {
    qoy(q, SHAKL.don, donlar[i % donlar.length], x, y + 0.052, z)
    qoy(q, SHAKL.banka, billurM, x, y + 0.075, z)
    qoy(q, SHAKL.qopqoq, taxtaM, x, y + 0.158, z)
  }
  const qozon = (q: T.Object3D, x: number, y: number, z: number, k = 1) => {
    qoy(q, SHAKL.qozon, polatM, x, y, z, k)
    qoy(q, SHAKL.dasta, qoraM, x, y + 0.15 * k, z, k)
    for (const s of [-1, 1]) {
      const h = qoy(q, SHAKL.quloq, polatM, x + s * 0.112 * k, y + 0.092 * k, z, k * 0.7)
      h.rotation.set(Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2)
    }
  }
  // Tokchadagi bitta to'plam, cx atrofida
  function idish(q: T.Object3D, turi: string, cx: number, y: number, z: number) {
    if (turi === 'likop') {
      for (let i = 0; i < 7; i++) qoy(q, SHAKL.likop, chinniM, cx, y + i * 0.0085, z)
      for (let i = 0; i < 3; i++) qoy(q, SHAKL.kosa, chinniM, cx, y + 0.066 + i * 0.022, z, 0.9)
    } else if (turi === 'kosa') for (const s of [-0.5, 0.5]) for (let i = 0; i < 4; i++) qoy(q, SHAKL.kosa, chinniM, cx + s * 0.165, y + i * 0.024, z)
    else if (turi === 'piyola') for (let i = 0; i < 6; i++) piyola(q, cx + ((i % 3) - 1) * 0.108, y, z + (i < 3 ? 0.055 : -0.06))
    else if (turi === 'choy') {
      choynak(q, cx - 0.045, y, z, -0.5)
      for (let i = 0; i < 3; i++) piyola(q, cx + 0.115, y + i * 0.018, z + 0.03)
    } else if (turi === 'stakan') for (let i = 0; i < 8; i++) qoy(q, SHAKL.stakan, billurM, cx + ((i % 4) - 1.5) * 0.08, y, z + (i < 4 ? 0.05 : -0.05))
    else if (turi === 'banka') for (let i = 0; i < 3; i++) banka(q, cx + (i - 1) * 0.108, y, z, i + Math.floor(cx * 10))
    else if (turi === 'qozon') qozon(q, cx, y, z)
  }
  const TOPLAM = [['likop', 'piyola'], ['stakan', 'choy'], ['kosa', 'banka'], ['banka', 'likop']]
  const tepaIchi = (i: number): Ichi => (q, w, h, d) => {
    tokchalar(q, w, h, d, Math.max(1, Math.round(h / 0.34)), (k, y) => {
      const t = TOPLAM[(i + k) % TOPLAM.length]
      idish(q, t[0], w * 0.27, y, d * 0.52)
      idish(q, t[1], w * 0.72, y, d * 0.52)
    })
  }
  const pastIchi: Ichi = (q, w, h, d) => {
    tokchalar(q, w, h, d, 2, (k, y) => {
      if (k) {
        idish(q, 'kosa', w * 0.3, y, d * 0.6)
        qozon(q, w * 0.72, y, d * 0.58, 0.8)
      } else {
        qozon(q, w * 0.3, y, d * 0.6, 1.1)
        qozon(q, w * 0.74, y, d * 0.6, 0.85)
      }
    })
  }
  const tortmaIchi = (i: number): Ichi => (q, w, _h, d) => {
    if (i === 0) for (const s of [0.27, 0.72]) qozon(q, w * s, 0.012, d * 0.55, 0.95)
    else if (i === 1) for (const s of [0.2, 0.5, 0.8]) for (let k = 0; k < 3; k++) qoy(q, SHAKL.kosa, chinniM, w * s, 0.012 + k * 0.024, d * 0.62)
    else {
      // Qoshiq-vilka bo'limi
      for (let k = 1; k < 5; k++) quti(q, (w * k) / 5, 0.01, 0.02, 0.006, 0.05, d - 0.04, shkafIchM)
      for (let k = 0; k < 5; k++)
        for (let j = 0; j < 5; j++) {
          const x = (w * (k + 0.5)) / 5 + (j - 2) * 0.011
          quti(q, x - 0.003, 0.012 + (j % 2) * 0.004, 0.12, 0.006, 0.003, 0.15, polatM)
          qoy(q, SHAKL.don, polatM, x, 0.015 + (j % 2) * 0.004, 0.3, 0.2).scale.set(0.17, 0.03, 0.5)
        }
    }
  }
  function qutilar(q: T.Object3D, w: number, y: number, d: number, h = 0.2) {
    const n = Math.max(1, Math.floor(w / 0.3))
    const r = ['#b9a58c', '#8c7a66', '#d8cdbd'].map((c) => mato(c))
    for (let i = 0; i < n; i++) quti(q, 0.03 + (i * (w - 0.05)) / n, y, d * 0.22, (w - 0.05) / n - 0.02, h * (0.8 + tas() * 0.2), d * 0.66, r[i % 3], 0.012)
  }
  function kitobQator(q: T.Object3D, w: number, y: number) {
    const r = ['#e4dccd', '#54604e', '#a78b6d', '#7c3f30', '#2e2b29'].map((c) => mato(c))
    for (let kx = 0.035; kx < w * 0.8; kx += 0.036) quti(q, kx, y, 0.08, 0.03, 0.19 + tas() * 0.05, 0.16, r[Math.floor(tas() * 5)])
  }
  function poyabzal(q: T.Object3D, w: number, y: number, d: number) {
    const r = ['#3b2d25', '#8a5a3c', '#e8e2d8'].map((c) => mato(c))
    const n = Math.max(1, Math.floor((w - 0.04) / 0.24))
    for (let j = 0; j < n; j++)
      for (const s of [0, 0.1]) {
        quti(q, 0.035 + (j * (w - 0.05)) / n + s, y, d * 0.24, 0.084, 0.045, 0.26, r[j % 3], 0.02)
        quti(q, 0.037 + (j * (w - 0.05)) / n + s, y + 0.02, d * 0.24, 0.08, 0.075, 0.12, r[j % 3], 0.03)
      }
  }

  // Zaytun shoxi: ingichka novda va mayda barglar
  const BARG = new T.CircleGeometry(0.5, 10)
  function shoxlar(g: T.Object3D, x: number, y: number, z: number) {
    qoy(g, aylanma([[0, 0], [0.034, 0], [0.05, 0.05], [0.046, 0.12], [0.024, 0.17], [0.028, 0.2], [0.02, 0.2]]), mato('#d9cdbb'), x, y, z)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + tas()
      const egil = 0.1 + tas() * 0.12
      const boy = 0.24 + tas() * 0.14
      const nuqta = (u: number) => new T.Vector3(x + Math.cos(a) * egil * u * u, y + 0.17 + boy * u, z + Math.sin(a) * egil * u * u * 0.7)
      g.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(nuqta(0), nuqta(0.5), nuqta(1)), 8, 0.0016, 5), qoraM))
      for (let k = 2; k <= 13; k++) {
        const b = new T.Mesh(BARG, bargM)
        b.position.copy(nuqta(k / 13))
        b.scale.set(0.015 + tas() * 0.004, 0.05 + tas() * 0.018, 1)
        b.rotation.set((tas() - 0.5) * 1.2, tas() * 3, (k % 2 ? 1 : -1) * (0.7 + tas() * 0.5))
        b.translateY(0.024)
        b.castShadow = b.receiveShadow = true
        g.add(b)
      }
    }
  }

  // Texnika yuzidagi yozuv va belgilar
  const paneli = (soat: string) => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 64
    const k = c.getContext('2d')!
    k.fillStyle = '#050505'
    k.fillRect(0, 0, 512, 64)
    k.fillStyle = '#ffe9cf'
    k.textAlign = 'center'
    k.font = '600 34px system-ui, sans-serif'
    k.fillText(soat, 256, 44)
    k.globalAlpha = 0.75
    for (const q of [70, 130, 382, 442]) {
      k.beginPath()
      k.arc(q, 32, 7, 0, 7)
      k.lineWidth = 3
      k.strokeStyle = '#ffe9cf'
      k.stroke()
    }
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    rasmlar.push(t)
    return new T.MeshBasicMaterial({ map: t, toneMapped: false, color: '#cfc4b6' })
  }
  const soatM = paneli('12:45')
  doimiy.push(soatM)
  const PANEL = new T.PlaneGeometry(1, 0.125)

  // Duxovka: oynali eshigi pastga ochiladi, ichida panjarasi va chirog'i bor
  function duxovka(g: T.Object3D, x: number, y: number, D: number, w: number, h: number, t: Tutqich) {
    quti(g, x + 0.003, y + h - 0.09, D, w - 0.006, 0.088, 0.02, ekranM)
    const s = new T.Mesh(PANEL, soatM)
    s.position.set(x + w / 2, y + h - 0.046, D + 0.0206)
    s.scale.setScalar(w * 0.72)
    g.add(s)
    const eh = h - 0.093
    const toldirma = quti(g, x + 0.002, y, 0.01, w - 0.004, h, D - 0.014, ichQora)
    const ich = new T.Group()
    ich.position.set(x, y, 0)
    quti(ich, 0.002, 0.002, 0.05, 0.05, eh, D - 0.06, qoraM)
    quti(ich, w - 0.052, 0.002, 0.05, 0.05, eh, D - 0.06, qoraM)
    quti(ich, 0.05, 0.002, 0.05, w - 0.1, 0.05, D - 0.06, qoraM)
    quti(ich, 0.05, eh - 0.05, 0.05, w - 0.1, 0.05, D - 0.06, qoraM)
    quti(ich, 0.05, 0.05, 0.05, w - 0.1, eh - 0.1, 0.01, ichQora)
    for (const u of [0.32, 0.62]) for (let i = 0; i < 9; i++) quti(ich, 0.055 + (i * (w - 0.115)) / 8, eh * u, 0.08, 0.004, 0.004, D - 0.12, polatM)
    quti(ich, 0.07, eh * 0.32 + 0.006, 0.12, w - 0.14, 0.016, D - 0.2, qoraM, 0.006)
    quti(ich, w - 0.1, eh - 0.075, 0.07, 0.03, 0.02, 0.05, nurM)
    g.add(ich)
    const eg = new T.Group()
    eg.position.set(x, y, D)
    quti(eg, 0.003, 0.002, 0, w - 0.006, eh - 0.004, 0.02, ekranM)
    // Oyna atrofidagi ingichka po'lat hoshiya
    for (const [a, b, c, d] of [[0.003, 0.002, w - 0.006, 0.006], [0.003, eh - 0.008, w - 0.006, 0.006]]) quti(eg, a, b, 0.0195, c, d, 0.0015, polatM)
    quti(eg, 0.05, eh - 0.058, 0.045, w - 0.1, 0.014, 0.012, t.turi === 'tilla' ? t.m : polatM, 0.005)
    for (const q of [0.075, w - 0.087]) quti(eg, q, eh - 0.056, 0.018, 0.012, 0.01, 0.03, polatM)
    g.add(eg)
    g.updateWorldMatrix(true, false)
    eshiklar.push({ g: eg, oq: 'rx', yopiq: 0, ochiq: 1.5, p: 0, n: 0, ichi: [ich], toldirma, markaz: g.localToWorld(new T.Vector3(x + w / 2, y + eh * 0.8, D * 0.6)), yuzi: g.localToWorld(new T.Vector3(x + w / 2, y + eh * 0.42, D + 0.02)) })
  }

  // Muzlatkich ichi: shisha tokchalar
  const sovuqIchi: Ichi = (q, w, h, d) => {
    const n = Math.max(2, Math.round(h / 0.3))
    for (let i = 0; i < n; i++) {
      const y = (i * h) / n + 0.016
      if (i) quti(q, 0.018, y - 0.006, 0.03, w - 0.036, 0.006, d - 0.08, billurM)
      if (i % 3 === 0) for (let j = 0; j < 3; j++) quti(q, 0.05 + j * 0.165, y, 0.16, 0.14, 0.09, 0.26, j % 2 ? donlar[2] : chinniM, 0.02)
      else if (i % 3 === 1) for (let j = 0; j < 4; j++) banka(q, 0.09 + j * 0.115, y, d * 0.5, j + i)
      else {
        qozon(q, w * 0.33, y, d * 0.5, 0.85)
        for (let j = 0; j < 2; j++) qoy(q, SHAKL.kosa, chinniM, w * 0.74, y + j * 0.024, d * 0.5)
      }
    }
    quti(q, 0.02, h - 0.03, 0.1, w - 0.04, 0.008, 0.02, nurM)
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
    const ky = o.jihoz ? Math.max(0, jy - 2) : 0
    const sx = bosh + ky * w + w / 2
    quti(g, 0, 0, 0, L, 0.1, D - 0.05, qoraM)
    if (bosh) {
      // Burchakdagi 5 sm dobor: eshik yon qatorga tegmay ochiladi
      quti(g, 0, 0.1, 0, bosh, 0.76, D - 0.004, ichQora)
      quti(g, bosh - 0.05, 0.1, D - 0.004, 0.05, 0.76, 0.02, m.past)
    }
    for (let i = 0; i < n; i++) {
      const x = bosh + i * w
      const h = 0.76
      const ti = yash ? 0.035 : 0.005
      if (o.jihoz && i === jy && !o.penal) {
        duxovka(g, x, 0.2, D, w, 0.62, m.t)
        yuz(g, x, 0.1, D, w, 0.1, m.past, { ...m.t, turi: 'yashirin' }, 'tepa')
        if (o.jihoz) belgila(4)
      } else if ((i - ky + 3) % 3 === 1) {
        // Rakovinaning o'ng yonida tortmalar
        for (const [j, a, b] of [[0, 0, 0.4], [1, 0.4, 0.38], [2, 0.78, 0.22]]) {
          modul(g, x, 0.1 + a * h, D, w, b * h, m.past, m.t, 'tepa', 'tortma', tortmaIchi(j), j === 2 ? ti : yash ? 0.012 : 0)
          if (o.jihoz && j === 1 && i === ky + 1) belgila(2)
        }
      } else {
        // Rakovina tagidagi eshik chapdan osiladi: o'ngdan chapga ochiladi. Qolganlari juft-juft, ikki tomonga
        const rakovina = o.jihoz && i === ky
        const juftOngi = (i - ky + 3) % 3 === 0 || i === n - 1
        const chapdan = rakovina || !i || (o.burchakda ? i === n - 1 || !juftOngi : !juftOngi)
        modul(g, x, 0.1, D, w, h, m.past, m.t, 'tepa', chapdan ? 'chap' : 'ong', pastIchi, ti)
        if (rakovina) belgila(3)
        if (bosh && !i) eshiklar[eshiklar.length - 1].ochiq = -1.54
      }
    }
    // Yon devorlar fasad rangida
    for (const x of [-0.008, L]) {
      quti(g, x, 0.1, 0, 0.008, (o.penal && x > 0 ? H : 0.86) - 0.1, D + 0.015, m.past)
      if (!(o.penal && x > 0) && !(o.burchakda && x > 0)) quti(g, x, 1.48, 0, 0.008, H - 1.48, 0.355, m.tepa)
    }
    if (P) quti(g, I - 0.002, 0.89, 0.01, 0.008, H - 0.89, D + 0.008, m.past)
    // Stoleshnitsa va fartuk. Rakovina uchun toshda haqiqiy teshik bor
    const T0 = 1.48
    const oldi = D + 0.035
    const tosh = (x: number, z: number, tw: number, d: number) => quti(g, x, 0.86, z, tw, 0.03, d, m.tosh)
    quti(g, 0, 0.89, 0, I, T0 - 0.89, 0.012, m.tosh)
    if (o.jihoz) {
      const [a, b, za, zb] = [sx - 0.23, sx + 0.23, 0.14, 0.5]
      tosh(-0.002, 0, a + 0.002, oldi)
      tosh(b, 0, I - b, oldi)
      tosh(a, 0, b - a, za)
      tosh(a, zb, b - a, oldi - zb)
      for (const [qx, qz, qw, qd] of [[a - 0.002, za, 0.006, zb - za], [b - 0.004, za, 0.006, zb - za], [a, za - 0.002, b - a, 0.006], [a, zb - 0.004, b - a, 0.006]]) quti(g, qx, 0.7, qz, qw, 0.186, qd, polatM)
      quti(g, a, 0.7, za, b - a, 0.005, zb - za, polatM)
      qoy(g, SHAKL.qopqoq, qoraM, sx, 0.706, 0.3, 0.7).scale.y = 0.1
      // Jo'mrak
      const km = m.t.turi === 'tilla' ? tillaM : m.t.turi === 'qora' ? qoraM : polatM
      const yol = new T.CatmullRomCurve3([[0, 0.89, 0.075], [0, 1.14, 0.075], [0, 1.225, 0.105], [0, 1.25, 0.16], [0, 1.225, 0.215], [0, 1.15, 0.235]].map(([, b, c]) => new T.Vector3(sx, b, c)))
      const kr = new T.Mesh(new T.TubeGeometry(yol, 40, 0.0105, 12), km)
      kr.castShadow = true
      g.add(kr)
      qoy(g, SHAKL.qopqoq, km, sx, 0.897, 0.075, 0.55)
      quti(g, sx + 0.012, 0.955, 0.069, 0.055, 0.01, 0.012, km, 0.004)
      // Plita
      const px = bosh + jy * w + 0.03
      const pw = Math.min(w, 0.6) - 0.06
      quti(g, px, 0.89, 0.07, pw, 0.006, 0.45, ekranM)
      // Shkaf tagiga o'rnatilgan havo tortgich
      quti(g, px, T0 - 0.022, 0.04, pw, 0.018, 0.22, polatM)
      const doira = std({ color: '#8d8a86', roughness: 0.5 })
      vaqtincha.push(doira)
      for (const [u, v, r] of [[0.27, 0.17, 0.075], [0.73, 0.17, 0.095], [0.27, 0.35, 0.095], [0.73, 0.35, 0.075]]) {
        const c = new T.Mesh(new T.RingGeometry(r - 0.0022, r, 40), doira)
        c.rotation.x = -Math.PI / 2
        c.position.set(px + pw * u, 0.8966, 0.05 + v)
        g.add(c)
      }
      qozon(g, px + pw * 0.27, 0.896, 0.4, 0.85)
      // Taxtalar, choynak va piyolalar, zaytun shoxi
      const tx = Math.min(I - 0.36, bosh + (jy + 1) * w + 0.06)
      const tax = quti(g, tx, 0.89, 0.03, 0.26, 0.4, 0.02, taxtaM, 0.008)
      tax.rotation.x = -0.12
      tax.position.z += 0.03
      const tax2 = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.018, 40), taxtaM)
      tax2.position.set(tx + 0.2, 1.026, 0.105)
      tax2.rotation.x = Math.PI / 2 - 0.15
      tax2.castShadow = tax2.receiveShadow = true
      g.add(tax2)
      if (jy - ky > 1) {
        const cx = bosh + (ky + 1) * w + w * 0.42
        quti(g, cx - 0.17, 0.89, 0.2, 0.36, 0.014, 0.22, taxtaM, 0.006)
        choynak(g, cx - 0.06, 0.904, 0.3, -0.45)
        piyola(g, cx + 0.09, 0.904, 0.35)
        piyola(g, cx + 0.13, 0.904, 0.25)
      }
      shoxlar(g, sx - w * 0.72 > 0.1 ? sx - w * 0.72 : Math.min(I - 0.12, sx + 0.34), 0.89, 0.17)
    } else tosh(-0.002, 0, I + 0.002, oldi)
    // Osma shkaflar: 2 yoki 3 qavat
    const Du = 0.34
    const h2 = y.qavat === 3 ? 0.72 : H - T0
    const nb = Math.max(1, Math.round((I - o.tepaBosh) / 0.6))
    const wb = (I - o.tepaBosh) / nb
    if (o.tepaBosh) {
      quti(g, 0, T0, 0, o.tepaBosh, H - T0, Du - 0.004, ichQora)
      quti(g, o.tepaBosh - 0.05, T0, Du - 0.004, 0.05, H - T0, 0.02, m.tepa)
    }
    quti(g, 0, T0 - 0.004, 0.002, I, 0.004, Du - 0.004, m.tepa)
    for (let i = 0; i < nb; i++) {
      const x = o.tepaBosh + i * wb
      const e = modul(g, x, T0, Du, wb, h2, m.tepa, m.t, 'past', i % 2 ? 'ong' : 'chap', tepaIchi(i))
      if (o.tepaBosh && !i) eshiklar[eshiklar.length - 1].ochiq = -1.54
      if (o.jihoz && i === Math.min(1, nb - 1)) {
        e.userData.namuna = true
        belgila(1)
      }
      if (y.qavat === 3) modul(g, x, T0 + 0.72, Du, wb, H - T0 - 0.72, m.tepa, m.t, 'past', 'tepaga', (q, qw, _h, d) => qutilar(q, qw, 0.016, d))
    }
    // Burchakni yopadigan bo'lak
    if (o.burchakda) {
      quti(g, I, T0, 0, 0.27, H - T0, Du + 0.019, m.tepa)
      quti(g, I, 0.89, 0, 0.6, T0 - 0.89, 0.012, m.tosh)
    }
    if (y.chiroq) {
      quti(g, 0.02, T0 - 0.014, Du - 0.05, I - 0.04, 0.01, 0.014, nurM)
      const k = Math.min(3, Math.max(1, Math.round(I / 1.2)))
      for (let i = 0; i < k; i++) lampa(g, ((i + 0.5) * I) / k, T0 - 0.08, 0.36, 0.5, 1.7)
    }
    // Penal: duxovka va muzlatkich
    for (let i = 0; i * 0.6 < P - 0.1; i++) {
      const x = I + i * 0.6
      const eni = Math.min(0.6, P)
      const tepaY = y.qavat === 3 ? T0 + 0.72 : H
      if (i === 0) {
        modul(g, x, 0.1, D, eni, 0.36, m.past, m.t, 'tepa', 'tortma', tortmaIchi(0))
        modul(g, x, 0.46, D, eni, 0.36, m.past, m.t, 'tepa', 'tortma', tortmaIchi(1))
        duxovka(g, x, 0.822, D, eni, 0.592, m.t)
        belgila(4)
        duxovka(g, x, 1.416, D, eni, 0.382, m.t)
        modul(g, x, 1.8, D, eni, tepaY - 1.8, m.past, m.t, 'past', 'tepaga', (q, qw, _h, d) => qutilar(q, qw, 0.016, d))
      } else {
        modul(g, x, 0.1, D, eni, 0.72, m.past, m.t, 'chap', 'ong', sovuqIchi)
        modul(g, x, 0.82, D, eni, tepaY - 0.82, m.past, m.t, 'chap', 'ong', sovuqIchi)
        belgila(5)
      }
      if (y.qavat === 3) modul(g, x, tepaY, D, eni, H - tepaY, m.past, m.t, 'past', 'tepaga', (q, qw, _h, d) => qutilar(q, qw, 0.016, d))
    }
  }

  function oshxona(g: T.Group, y: Yigma) {
    const W = y.eni / 100
    const tosh = std({ ...(y.tosh === 'qora' ? { color: '#2b2a29' } : { map: marmarT, color: y.tosh === 'oq' ? '#ffffff' : '#d8c3a5' }), roughness: 0.22, envMapIntensity: 2.4 })
    tosh.userData.uzluksiz = true
    vaqtincha.push(tosh)
    const m = {
      past: fasadM(y.rang),
      tepa: fasadM(y.rang2),
      tosh,
      t: { turi: y.tutqich, m: metall(y.tutqich === 'tilla' ? PROFIL.tilla : PROFIL.qora) },
    }
    const asosiy = new T.Group()
    asosiy.position.x = -W / 2
    const b = y.shakl === 'burchak'
    g.add(asosiy)
    qator(asosiy, W, y, m, b ? 0.65 : 0, { penal: y.penal, jihoz: true, tepaBosh: b ? 0.41 : 0 })
    if (b) {
      const L = y.yon / 100
      const yonG = new T.Group()
      yonG.rotation.y = Math.PI / 2
      yonG.position.set(-W / 2, 0, 0.6 + L)
      g.add(yonG)
      qator(yonG, L, { ...y, penal: false }, m, 0, { penal: false, jihoz: false, tepaBosh: 0, burchakda: true })
      return 0.6 + L
    }
    return 0.6
  }

  function tv(g: T.Group, y: Yigma) {
    const W = y.eni / 100
    const H = y.boyi / 100
    const D = 0.45
    const f = fasadM(y.rang)
    const f2 = fasadM(y.rang2)
    const t = { turi: y.tutqich, m: metall(y.tutqich === 'tilla' ? PROFIL.tilla : PROFIL.qora) }
    const u = Math.min(0.6, W * 0.17)
    const chap = y.ustun !== 'yoq'
    const ong = y.ustun === 'ikki'
    const a = -W / 2 + (chap ? u : 0)
    const b = W / 2 - (ong ? u : 0)
    for (const [bor, x, tq] of [[chap, -W / 2, 'ong'], [ong, W / 2 - u, 'chap']] as const) {
      if (!bor) continue
      quti(g, x, 0, 0, u, 0.08, D - 0.04, qoraM)
      korpus(g, x, 0.08, u, H - 0.08, D, f)
      modul(g, x, 0.08, D, u, H - 0.08, f, t, tq, tq === 'ong' ? 'chap' : 'ong', (i, w, h, d) => tokchalar(i, w, h, d, 6, (k, ty, tw) => (k % 2 ? kitobQator(i, tw, ty) : qutilar(i, tw, ty, d))))
      belgila(tq === 'ong' ? 1 : 4)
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
    const buyum = ['#a8573c', '#e7dfd2', '#4d5a4a', '#c7a46f'].map((c) => mato(c))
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
    korpus(g, a, 0.18, M, 0.32, D, f)
    const s = Math.max(2, Math.round(M / 0.8))
    for (let i = 0; i < s; i++) {
      modul(g, a + (i * M) / s, 0.18, D, M / s, 0.32, f, t, 'tepa', 'tortma', (q, w, _h, d) => qutilar(q, w, 0.02, d, 0.14))
      if (i === Math.floor(s / 2)) belgila(2)
    }
    if (y.chiroq) {
      quti(g, a + 0.05, 0.168, 0.1, M - 0.1, 0.012, 0.016, nurM)
      lampa(g, (a + b) / 2, 0.14, 0.12, 0.12, 1.5)
    }
    if (y.tepa) {
      korpus(g, a, H - tepaH, M, tepaH, 0.344, f)
      for (let i = 0; i < s; i++) {
        modul(g, a + (i * M) / s, H - tepaH, 0.344, M / s, tepaH, f, t, 'past', 'tepaga', (q, w, _h, d) => qutilar(q, w, 0.018, d))
        if (i === Math.floor(s / 2)) belgila(3)
      }
    }
    return D
  }

  function dahliz(g: T.Group, y: Yigma) {
    const W = y.eni / 100
    const H = y.boyi / 100
    const D = 0.42
    const f = fasadM(y.rang)
    const f2 = fasadM(y.rang2)
    const t = { turi: y.tutqich, m: metall(y.tutqich === 'tilla' ? PROFIL.tilla : PROFIL.qora) }
    const oy = y.oyna ? Math.min(0.55, W * 0.24) : 0
    const sh = (W - oy) * 0.46
    const x0 = -W / 2
    quti(g, x0, 0, 0, W, 0.08, D - 0.04, qoraM)
    korpus(g, x0, 0.08, sh, H - 0.08, D, f)
    const paltolar = ['#8a5a3c', '#4a4f4c', '#c9b79b', '#6d5a4c'].map((c) => mato(c, 'palto'))
    const e = Math.max(1, Math.round(sh / 0.48))
    for (let i = 0; i < e; i++) {
      modul(g, x0 + (i * sh) / e, 0.08, D, sh / e, H - 0.08, f, t, i < e / 2 ? 'ong' : 'chap', i < e / 2 ? 'chap' : 'ong', (q, w, h, d) => {
        quti(q, 0.016, h - 0.42, 0.02, w - 0.032, 0.016, d - 0.05, shkafIchM)
        qutilar(q, w, h - 0.4, d, 0.2)
        quti(q, 0.016, 0.42, 0.02, w - 0.032, 0.016, d - 0.05, shkafIchM)
        poyabzal(q, w, 0.018, d)
        poyabzal(q, w, 0.436, d)
        const st = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, w - 0.034, 12), polatM)
        st.rotation.z = Math.PI / 2
        st.position.set(w / 2, h - 0.49, d / 2)
        q.add(st)
        for (let kx = 0.07, j = 0; kx < w - 0.06; kx += 0.075, j++) kiyim(q, kx, h - 0.515, d / 2, 0.86 + tas() * 0.2, 0.024, paltolar[(j + i) % 4])
      })
      if (!i) belgila(1)
    }
    const a = x0 + sh
    const M = W - sh - oy
    const tepaH = 0.48
    quti(g, a, 0.08, 0, M, H - tepaH - 0.08, 0.02, ichQora)
    for (let x = a + 0.01; x < a + M - 0.02; x += 0.05) quti(g, x, 0.08, 0.02, 0.03, H - tepaH - 0.08, 0.02, f2)
    korpus(g, a, H - tepaH, M, tepaH, D, f)
    const s = Math.max(1, Math.round(M / 0.55))
    for (let i = 0; i < s; i++) {
      modul(g, a + (i * M) / s, H - tepaH, D, M / s, tepaH, f, t, 'past', 'tepaga', (q, w, _h, d) => qutilar(q, w, 0.018, d))
      if (!i) belgila(3)
    }
    if (y.chiroq) {
      quti(g, a + 0.03, H - tepaH - 0.012, D - 0.08, M - 0.06, 0.012, 0.016, nurM)
      lampa(g, a + M / 2, H - tepaH - 0.12, D - 0.06, 0.7, 2.4)
    }
    const kn = Math.max(2, Math.floor(M / 0.2))
    for (let i = 0; i < kn; i++) {
      const hx = a + ((i + 0.5) * M) / kn
      quti(g, hx - 0.008, 1.68, 0.04, 0.016, 0.07, 0.05, t.m)
      if (i < Math.min(3, kn - 1)) {
        kiyim(g, hx, 1.69, 0.1 + (i % 2) * 0.09, 0.98 - i * 0.13, 0.055, paltolar[i], true)
      }
    }
    if (y.orindiq) {
      for (let i = 0; i < s; i++) {
        modul(g, a + (i * M) / s, 0.08, D, M / s, 0.34, f, t, 'tepa', 'tortma', (q, w, _h, d) => poyabzal(q, w, 0.02, d))
        if (!i) belgila(2)
      }
      quti(g, a, 0.42, 0, M, 0.02, D + 0.02, f2)
      quti(g, a + 0.01, 0.44, 0.03, M - 0.02, 0.07, D - 0.03, mato('#b7a68f'), 0.03)
    } else {
      quti(g, a, 0.3, 0.02, M, 0.02, D - 0.06, f2)
      for (let j = 0; j < Math.floor(M / 0.26); j++) for (const q of [0, 0.11]) quti(g, a + 0.05 + j * 0.26 + q, 0.32, 0.1, 0.09, 0.09, 0.26, paltolar[(j + 1) % 3], 0.035)
    }
    if (oy) {
      quti(g, W / 2 - oy + 0.001, 0.08, 0, oy, H - 0.08, D - 0.004, f)
      quti(g, W / 2 - oy + 0.012, 0.1, D, oy - 0.024, H - 0.13, 0.012, oynaM)
      if (y.chiroq) for (const x of [W / 2 - oy + 0.004, W / 2 - 0.012]) quti(g, x, 0.1, D, 0.008, H - 0.13, 0.016, nurM)
    }
    return D
  }

  const umumiy = new Set<T.BufferGeometry>([BIR, BARG, PANEL, ILGAK, ...Object.values(SHAKL)])
  function tozala() {
    mebel.traverse((o) => {
      const { geometry } = o as T.Mesh
      if (geometry && !umumiy.has(geometry)) geometry.dispose()
    })
    sahna.remove(mebel)
    vaqtincha.forEach((m) => m.dispose())
    vaqtincha = []
    matoXotira.clear()
    eshiklar = []
    ustida = null
    lampalar = []
  }

  // Bir xil materialdagi taxtalar bitta shaklga yig'iladi: ochiq oshxonada har kadrga 2700 o'rniga bir necha yuz buyruq ketadi.
  // Eshik, shkaf ichi va to'ldirma alohida qimirlaydi yoki yashirinadi, shuning uchun har biri o'zicha yig'iladi
  function jamla() {
    const alohida = new Set<T.Object3D>([mebel])
    for (const e of eshiklar) for (const q of [e.g, ...e.ichi, e.toldirma]) if (q) alohida.add(q)
    const N = new T.Matrix3()
    for (const ildiz of alohida) {
      const guruh = new Map<string, { q: T.Mesh; k: T.Matrix4 }[]>()
      const yur = (o: T.Object3D, m?: T.Matrix4) => {
        for (const q of o.children) {
          if (alohida.has(q)) continue
          q.updateMatrix()
          const k = m ? new T.Matrix4().multiplyMatrices(m, q.matrix) : q.matrix
          if (q instanceof T.Mesh) {
            const nomi = `${(q.material as T.Material).uuid} ${q.castShadow} ${q.receiveShadow}`
            const r = guruh.get(nomi)
            if (r) r.push({ q, k })
            else guruh.set(nomi, [{ q, k }])
          }
          yur(q, k)
        }
      }
      yur(ildiz)
      for (const r of guruh.values()) {
        if (r.length < 2) continue
        let nuqtalar = 0
        let indekslar = 0
        for (const { q } of r) {
          nuqtalar += q.geometry.attributes.position.count
          indekslar += q.geometry.index!.count
        }
        const pos = new Float32Array(nuqtalar * 3)
        const nor = new Float32Array(nuqtalar * 3)
        const uv = new Float32Array(nuqtalar * 2)
        const ix = new Uint32Array(indekslar)
        let a = 0
        let b = 0
        for (const { q, k } of r) {
          const g = q.geometry
          const p = g.attributes.position.array
          const n = g.attributes.normal.array
          const e = k.elements
          const w = N.getNormalMatrix(k).elements
          for (let i = 0, j = a * 3; i < p.length; i += 3, j += 3) {
            const x = p[i]
            const y = p[i + 1]
            const z = p[i + 2]
            const nx = n[i]
            const ny = n[i + 1]
            const nz = n[i + 2]
            pos[j] = e[0] * x + e[4] * y + e[8] * z + e[12]
            pos[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]
            pos[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]
            const ax = w[0] * nx + w[3] * ny + w[6] * nz
            const ay = w[1] * nx + w[4] * ny + w[7] * nz
            const az = w[2] * nx + w[5] * ny + w[8] * nz
            const u = 1 / (Math.sqrt(ax * ax + ay * ay + az * az) || 1)
            nor[j] = ax * u
            nor[j + 1] = ay * u
            nor[j + 2] = az * u
          }
          uv.set(g.attributes.uv.array, a * 2)
          const gi = g.index!.array
          for (let i = 0; i < gi.length; i++) ix[b + i] = gi[i] + a
          a += g.attributes.position.count
          b += gi.length
          q.removeFromParent()
        }
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.BufferAttribute(pos, 3))
        geo.setAttribute('normal', new T.BufferAttribute(nor, 3))
        geo.setAttribute('uv', new T.BufferAttribute(uv, 2))
        geo.setIndex(new T.BufferAttribute(ix, 1))
        const y = new T.Mesh(geo, r[0].q.material)
        y.castShadow = r[0].q.castShadow
        y.receiveShadow = r[0].q.receiveShadow
        ildiz.add(y)
      }
    }
  }

  // Surgich surilganda mebel darrov cho'ziladi, taxtalari esa oralab qayta quriladi: sekin telefonda ham silliq yuradi
  let qurilgan = 0
  let qurVaqti = 0
  const farqi = (y: Yigma, qaysi: string[]) => !!hozirgiY && (Object.keys(y) as (keyof Yigma)[]).every((q) => qaysi.includes(q) || y[q] === hozirgiY![q])
  function chozil(y: Yigma) {
    if (!hozirgiY || !tayyor || !farqi(y, ['eni', 'boyi']) || performance.now() - qurilgan > qurVaqti * 3.5) return false
    mebel.scale.set(y.eni / hozirgiY.eni, y.boyi / hozirgiY.boyi, 1)
    olcham = { ...olcham, eni: y.eni / 100, boyi: Math.max(2.62, y.boyi / 100 + 0.012) }
    kadr('yangi')
    return true
  }
  function qur(y: Yigma) {
    if (hozirgiTur !== y.tur) return qurHozir(y)
    kelgusi = y
    if (!kutmoqda) kutmoqda = requestAnimationFrame(chiz)
  }
  // Faqat rang almashganda mebelning shakli o'zgarmaydi
  const RANGLAR = ['rang', 'rang2', 'profil']
  function qurHozir(y: Yigma) {
    const faqatRang = farqi(y, RANGLAR)
    qurilgan = performance.now()
    qurVaqti = 0
    const boshqaTur = hozirgiTur !== y.tur
    const eskiY = hozirgiY
    hozirgiY = y
    kelgusi = null
    // Rang yoki o'lcham o'zgarsa ham ochiq eshiklar ochiq qoladi
    const eski = hozirgiTur === y.tur ? eshiklar.map(({ p, n, yuzi }) => ({ p, n, yuzi })) : []
    if (hozirgiTur !== y.tur) qolToxta()
    hozirgiTur = y.tur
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
    if (boshqaTur) kor = { ...olcham }
    burNishon = Math.max(burchakli ? 0.12 : -0.9, burNishon)
    if (burchakli && burNishon < 0.3) burNishon = 0.5
    const osh = y.tur === 'oshxona'
    deraza.visible = nuqtalar.visible = osh
    deraza.intensity = osh ? 2.3 : 0
    quyosh.intensity = osh ? 0.35 : 1.6
    osmon.intensity = osh ? 1.6 : 1.75
    sahna.environmentIntensity = osh ? 0.3 : 0.22
    nuqtalar.position.y = S
    eshiklar.forEach((e, i) => {
      const o = eski.length === eshiklar.length && (faqatRang || y.tur === 'kupe') ? eski[i] : null
      ;[e.p, e.n] = o ? [o.p, o.n] : y.tur === 'kupe' ? [e.asosiy ? nishon : 0, e.asosiy ? nishon : 0] : [eski.length ? nishon : 0, nishon]
      e.g.userData.eshik = e
      e.ichi.forEach((q) => (q.userData.eshik = e))
      if (!e.markaz) return
      const nur: IchNur = (e.nur = { kuch: { value: 0 }, joy: { value: e.markaz } })
      const nusxa = new Map<T.Material, T.Material>()
      for (const q of [...e.ichi, e.g])
        q.traverse((o) => {
          const m = (o as T.Mesh).material
          if (!(m instanceof T.MeshStandardMaterial) || m === nurM || m.userData.asl) return
          if (!nusxa.has(m)) {
            const yangi = nurla(m.clone(), nur)
            yangi.userData.asl = m.uuid
            vaqtincha.push(yangi)
            nusxa.set(m, yangi)
          }
          ;(o as T.Mesh).material = nusxa.get(m)!
        })
    })
    jamla()
    // O'lcham o'zgarib eshiklar soni yoki tartibi boshqacha bo'lsa ham mijoz ochgan eshik ochiq qoladi: o'rniga eng yaqin turgani olinadi
    if (eskiY && y.tur !== 'kupe' && !faqatRang) {
      const band = new Set<Eshik>()
      for (const o of eski) {
        if (!o.yuzi || (o.n === nishon && o.p === o.n)) continue
        const joyi = o.yuzi.clone().multiply(new T.Vector3(y.eni / eskiY.eni, y.boyi / eskiY.boyi, 1))
        const uzoq = (e: Eshik) => e.yuzi?.distanceTo(joyi) ?? 9
        const e = eshiklar.filter((q) => !band.has(q)).sort((a, b) => uzoq(a) - uzoq(b))[0]
        if (!e || uzoq(e) > 0.6) continue
        band.add(e)
        e.p = o.p
        e.n = o.n
      }
    }
    // Mebel turi almashadigan sahnada chiroqlar soni bir xil turadi: shunda tayyor dasturlar qayta ishlatiladi
    if (korsat?.qol) {
      deraza.visible = true
      deraza.shadow.autoUpdate = osh
      let soni = 0
      mebel.traverse((o) => (soni += (o as T.PointLight).isPointLight ? 1 : 0))
      for (; soni < 4; soni++) mebel.add(new T.PointLight('#fff', 0, 0.1))
    }
    sahna.add(mebel)
    // Birinchi marta oshxonaning bitta eshigi o'zi ochilib, bosish mumkinligini ko'rsatadi (qo'l belgisi bo'lmagan joyda)
    if (osh && !korsatildi && !korsat?.qol) {
      korsatildi = true
      setTimeout(() => {
        const e = eshiklar.find((q) => q.g.userData.namuna)
        if (e && yoqilgan) {
          e.n = 1
          kadr()
        }
      }, 1100)
    }
    eshikQoy()
    tayyorla(faqatRang)
  }

  function eshikQoy() {
    eshiklar.forEach((e) => {
      const v = e.yopiq + (e.ochiq - e.yopiq) * e.p
      if (e.oq === 'x') e.g.position.x = v
      else if (e.oq === 'z') e.g.position.z = v
      else if (e.oq === 'ry') e.g.rotation.y = v
      else e.g.rotation.x = v
      e.g.visible = holat !== 'eshiksiz'
      const ochiq = e.p > 0.002
      e.ichi.forEach((q) => (q.visible = ochiq))
      if (e.toldirma) e.toldirma.visible = !ochiq
      if (e.nur) e.nur.kuch.value = 0.42 * e.p
    })
  }

  function kameraQoy() {
    const { eni, boyi, chuq } = kor
    const tg = Math.tan((kamera.fov * Math.PI) / 360)
    const c = Math.abs(Math.cos(burilish))
    const si = Math.abs(Math.sin(burilish))
    const keng = eni * c + chuq * si + (telefon ? 0.25 : 0.5) // kichik ekranda chetidagi bo'sh devor kamroq
    const r = Math.max((boyi * 0.5 + 0.2) / tg, keng / 2 / (tg * kamera.aspect)) + (chuq > 1 ? chuq * 0.45 : chuq * 0.75)
    const mz = chuq > 1 ? chuq * 0.3 : 0.2
    kamera.position.set(Math.sin(burilish) * r, boyi * 0.52, mz + Math.cos(burilish) * r)
    kamera.lookAt(0, boyi * 0.478, mz)
  }

  // Tinch turganda ko'p kadr qo'shilib, suratdek yumshoq soya va tekis qirra chiqadi
  let nechta = 56
  const turi = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }
  const bir = new T.WebGLRenderTarget(4, 4, turi)
  let jami = new T.WebGLRenderTarget(4, 4, { ...turi, depthBuffer: false })
  const tez = new T.WebGLRenderTarget(4, 4, { ...turi, samples: 4 }) // harakatdagi kadr
  // Eshik qimirlashidan oldingi tinch (yumshoq soyali) va tez kadr. Harakatda tinch kadr ustidan faqat o'zgargan joy
  // chiziladi, shunda bitta eshik ochilganda butun xonaning soyasi o'zgarib ketmaydi
  let asos = new T.WebGLRenderTarget(4, 4, { ...turi, depthBuffer: false })
  const asosTez = new T.WebGLRenderTarget(4, 4, { ...turi, depthBuffer: false })
  let asosN = 0
  let asosSof = false // shu suratdan beri eshiklar qimirlamagan
  let rangda = false // faqat rang almashdi: tinch kadr yangi rangga bo'yaladi, soyalari joyida qoladi
  let asosBur = 0
  let tinchN = 0
  // Ekranda turgan surat. Rang, o'lcham yoki mebel almashganda yangisi shuning ustiga yumshoq qo'shilib o'tadi
  const surati = new T.WebGLRenderTarget(4, 4, { ...turi, depthBuffer: false })
  let almashdi = false
  let otish = 0
  let otgan = 0
  let yurmoqda = false // o'lcham o'zgarib, kamera yurayapti: rasm yoyilmasin, deyarli darrov almashadi
  const parda = new T.Mesh(new T.PlaneGeometry(2, 2))
  parda.frustumCulled = false
  const pardaS = new T.Scene().add(parda)
  const pardaK = new T.Camera()
  const vs = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
  const qoshM = new T.ShaderMaterial({ uniforms: { r: { value: bir.texture } }, vertexShader: vs, fragmentShader: 'uniform sampler2D r; varying vec2 vUv; void main() { gl_FragColor = vec4(min(texture2D(r, vUv).rgb, 12.0), 1.0); }', blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false, toneMapped: false })
  const korsatM = new T.ShaderMaterial({ uniforms: { r: { value: surati.texture } }, vertexShader: vs, fragmentShader: `uniform sampler2D r; varying vec2 vUv;
    void main() { gl_FragColor = vec4(texture2D(r, vUv).rgb, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, depthTest: false, depthWrite: false })
  const yigM = new T.ShaderMaterial({ uniforms: { al: { value: 1 }, rangda: { value: false }, q: { value: tez.texture }, q0: { value: asosTez.texture }, a: { value: asos.texture }, an: { value: 0 }, j: { value: jami.texture }, jn: { value: 1 }, k: { value: 0 } }, vertexShader: vs, fragmentShader: `uniform sampler2D q, q0, a, j; uniform float an, jn, k, al; uniform bool rangda; varying vec2 vUv;
    float farq(vec2 u) {
      vec3 c = min(texture2D(q, u).rgb, 12.0), h = texture2D(q0, u).rgb, f = abs(c - h) / (max(c, h) + 0.02);
      return max(f.r, max(f.g, f.b));
    }
    void main() {
      vec3 c = min(texture2D(q, vUv).rgb, 12.0);
      if (an > 0.0 && rangda) c = texture2D(a, vUv).rgb / an * clamp((c + 0.004) / (texture2D(q0, vUv).rgb + 0.004), 0.0, 12.0);
      else if (an > 0.0) {
        // Atrofi o'zgargan joy ham o'zgargan hisoblanadi: rangi tasodifan mos kelgan nuqtalar dog' bo'lib qolmaydi
        float f = 0.0;
        for (int i = 0; i < 8; i++) f += min(farq(vUv + vec2(cos(float(i) * 0.785), sin(float(i) * 0.785)) * (i % 2 == 0 ? 11.0 : 5.0) / vec2(textureSize(q, 0))), 0.2);
        c = mix(texture2D(a, vUv).rgb / an, c, smoothstep(0.02, 0.14, max(farq(vUv), f / 8.0)));
      }
      gl_FragColor = vec4(mix(c, texture2D(j, vUv).rgb / jn, k), al);
    }`, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, toneMapped: false })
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
  const DERAZA = new T.Vector3(-4.6, 4.9, 7.4)
  // Harakatda soya bitta nuqtadan tushadi va qattiq chiqadi, shuning uchun ochroq qilinadi
  const soyaKuchi = (q: number, o: number) => {
    quyosh.shadow.intensity = q
    osmon.shadow.intensity = o
  }
  function yoruglik(i: number) {
    soyaKuchi(1, 1)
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
    deraza.position.set(DERAZA.x + (a - 0.5) * 0.3, DERAZA.y + (b - 0.5) * 0.3, DERAZA.z)
  }
  function tinchYoruglik() {
    soyaKuchi(0.6, 0.45)
    quyosh.position.set(quyoshX, 3.7, 5.6)
    osmon.position.set(1.8, 4.6, 7)
    deraza.position.copy(DERAZA)
    for (const q of lampalar) q.l.position.x = q.x
  }

  // ---- Eshik ochilishini bildiradigan nuqtalar va bosib ko'rsatadigan qo'l ----
  const ustki = document.createElement('div')
  ustki.className = 'belgilar'
  const nuqta: HTMLElement[] = []
  const qol = document.createElement('div')
  if (korsat) joy.append(ustki)
  if (korsat?.qol) {
    qol.className = 'belgi-qol'
    qol.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${korsat.qol}"/></svg>`
    ustki.append(qol)
  }
  let joyEni = joy.clientWidth
  let joyBoyi = joy.clientHeight
  const ekranda = (v: T.Vector3) => {
    const p = v.clone().project(kamera)
    return `${((p.x + 1) / 2) * joyEni}px ${((1 - p.y) / 2) * joyBoyi}px`
  }
  function belgiQoy() {
    if (!korsat) return
    const bor = eshiklar.filter((e) => e.belgi && e.yuzi)
    while (nuqta.length < bor.length) {
      const q = document.createElement('i')
      q.style.setProperty('--n', String(nuqta.length))
      ustki.prepend(q)
      nuqta.push(q)
    }
    nuqta.forEach((q, i) => {
      const e = bor[i]
      q.toggleAttribute('data-bor', !!e && e.p < 0.12 && !e.n && holat !== 'eshiksiz')
      if (!e) return
      q.dataset.b = String(e.belgi)
      q.style.translate = ekranda(e.yuzi!)
    })
  }
  // Kupe: bosilgan joydagi eshiklar yon tomonga ketadi va shu joyning ichi ko'rinadi. Ochiq joy bosilsa, eshigi qaytadi
  function kupeSur(i: number) {
    const joyi = (q: Eshik, k: number) => (q.n ? yol.qoshni[k] : k)
    const e = eshiklar[i]
    if (holat === 'eshiksiz') eshiklar.forEach((q) => (q.n = 0))
    else if (!eshiklar.some((q, k) => joyi(q, k) === i)) e.n = 0
    else {
      // shu joyga surilib kelganlar o'z joyiga qaytadi, bitta yo'lda ikki eshik ustma-ust tushmaydi
      eshiklar.forEach((q, k) => {
        if (q !== e && q.n && (yol.qoshni[k] === i || (yol.qoshni[k] === yol.qoshni[i] && q.asosiy === e.asosiy))) q.n = 0
      })
      e.n = 1
    }
    kupeHolati()
    kadr()
  }
  function kupeHolati() {
    const bor = eshiklar.filter((q) => q.n)
    holat = !bor.length ? 'yopiq' : bor.length === 1 && bor[0] === eshiklar[eshiklar.length - 1] ? 'ong' : 'ochiq'
    nishon = holat === 'ochiq' ? 1 : 0
    ozgardi?.(holat)
  }

  // Mebel birinchi marta ko'ringanda qo'l kelib ikkita eshikni bosib ochadi
  const korilgan = new Set<string>()
  let korinadi = false
  let yurish = 0
  function qolToxta() {
    yurish++
    delete qol.dataset.bor
    delete qol.dataset.bos
  }
  async function qolYur() {
    const tur = hozirgiTur
    if (!korsat?.qol || !tur || !tayyor || !korinadi || korilgan.has(tur)) return
    korilgan.add(tur)
    qolToxta()
    const sokin = matchMedia('(prefers-reduced-motion: reduce)').matches
    const men = yurish
    const kut = (ms: number) => new Promise<boolean>((r) => setTimeout(() => r(yoqilgan && men === yurish && tur === hozirgiTur), ms))
    if (!(await kut(1000))) return
    for (const n of [1, 2]) {
      const e = eshiklar.find((q) => q.belgi === n)
      if (!e?.yuzi || e.n) continue
      if (!('bor' in qol.dataset) && !sokin) {
        // boshlang'ich joyiga sakrab o'tadi, keyin pastdan sirg'alib keladi
        qol.style.transition = 'none'
        qol.style.translate = `${joy.clientWidth * 0.62}px ${joy.clientHeight * 0.95}px`
        void qol.offsetWidth
        qol.style.transition = ''
      }
      qol.dataset.bor = ''
      qol.style.translate = ekranda(e.yuzi)
      if (!(await kut(950))) return
      qol.dataset.bos = ''
      if (!(await kut(200))) return
      delete qol.dataset.bos
      // kutish paytida rang yoki o'lcham o'zgargan bo'lsa, eshik yangidan olinadi
      const hozirgi = eshiklar.findIndex((q) => q.belgi === n)
      if (hozirgi < 0) continue
      if (tur === 'kupe') kupeSur(hozirgi)
      else {
        eshiklar[hozirgi].n = 1
        kadr()
      }
      if (!(await kut(1200))) return
    }
    qolToxta()
  }
  const korish = new IntersectionObserver(
    ([e]) => {
      korinadi = e.isIntersecting
      if (korinadi) qolYur()
    },
    { threshold: 0.7 },
  )
  if (korsat?.qol) korish.observe(joy)
  let ozi = 0

  let kutmoqda = 0
  let band = true
  // Videokarta dasturlari orqa fonda tayyorlanadi, sahifa qotib qolmaydi. Tayyor bo'lguncha oldingi ko'rinish turadi
  let tayyor = false
  let ishlar: (() => void)[] = []
  let boshlandi = 0
  function tayyorla(faqatRang = false) {
    const pardaIsh = (m: T.ShaderMaterial, r: T.WebGLRenderTarget | null) => () => {
      parda.material = m
      chizuvchi.setRenderTarget(r)
      chizuvchi.compile(pardaS, pardaK)
    }
    boshlandi = performance.now()
    ishlar = [pardaIsh(qoshM, jami), pardaIsh(yigM, surati), pardaIsh(korsatM, null)]
    const bor = new Set<string>()
    sahna.traverse((o) => {
      const { material, geometry } = o as T.Mesh
      if (!material || Array.isArray(material)) return
      const nomi = [material.userData.asl ?? material.uuid, (o as T.InstancedMesh).isInstancedMesh, !!geometry.attributes.color].join()
      if (bor.has(nomi)) return
      bor.add(nomi)
      ishlar.push(() => {
        chizuvchi.setRenderTarget(bir)
        chizuvchi.compile(o, kamera, sahna)
      })
    })
    tayyor = false
    almashdi = true
    kadr(faqatRang ? 'rang' : 'yangi')
  }
  // Har kadrda bittadan yangi dastur beriladi, bir vaqtda ko'pi bilan uchtasi tayyorlanadi. Hammasi tayyor bo'lsa true
  const saqlangan = new WeakSet<object>()
  function tayyormi() {
    const dasturlar = chizuvchi.info.programs!
    // Tayyor dasturlar saqlab qolinadi, aks holda har rang tanlanganda o'chib, yangidan tayyorlanardi
    for (const p of dasturlar as unknown as { usedTimes: number }[])
      if (!saqlangan.has(p)) {
        saqlangan.add(p)
        p.usedTimes++
      }
    for (;;) {
      const kutilgan = dasturlar.filter((p) => !(p as unknown as { isReady(): boolean }).isReady()).length
      if (kutilgan > 2) return false
      const ish = ishlar.shift()
      // Sirt rasmlari kelmasdan ko'rsatilsa pol va oyna qora chiqadi. Internet juda sekin bo'lsa 8 soniyadan ortiq kutilmaydi
      if (!ish) return !kutilgan && (!kelmagan || performance.now() - boshlandi > 8000)
      const oldin = dasturlar.length
      ish()
      chizuvchi.setRenderTarget(null)
      if (dasturlar.length > oldin) return false
    }
  }
  // Sahnani ko'rsatadi: bitta dastur bilan ham harakat, ham yumshoq soyali tinch kadr chiqadi.
  // Birinchi namunalar qattiq soyali, shuning uchun yetarlicha yig'ilgach, tinch kadrga asta o'tiladi
  function namoyish() {
    const u = yigM.uniforms
    const v = performance.now()
    if (almashdi && surati.width > 4) otish = v + 650
    if (almashdi) otgan = Math.max(otgan, v - 16)
    almashdi = false
    u.al.value = v < otish ? 1 - Math.exp(-Math.min(60, v - otgan) / (yurmoqda ? 20 : 90)) : 1
    if (v >= otish) otish = 0
    otgan = v
    u.rangda.value = rangda
    u.a.value = asos.texture
    u.an.value = asosN
    u.j.value = jami.texture
    u.jn.value = Math.max(1, yigildi)
    u.k.value = Math.min(1, Math.max(0, (yigildi - 12) / 20))
    parda.material = yigM
    chizuvchi.autoClear = false
    chizuvchi.setRenderTarget(surati)
    chizuvchi.render(pardaS, pardaK)
    chizuvchi.autoClear = true
    suratQoy()
  }
  function suratQoy() {
    parda.material = korsatM
    chizuvchi.setRenderTarget(null)
    chizuvchi.render(pardaS, pardaK)
  }
  function tezChiz() {
    chizuvchi.setRenderTarget(tez)
    chizuvchi.render(sahna, kamera)
    namoyish()
  }
  // Sahifa surilayotganda va ko'rinmay turganda yumshoq soyalar yig'ilmaydi, surish silliq bo'ladi
  let surildi = 0
  let yaqin = true
  const surilish = () => (surildi = performance.now())
  addEventListener('scroll', surilish, { passive: true })
  const TINCH = telefon ? 350 : 160
  if (telefon) addEventListener('pointerdown', surilish, { passive: true })

  // ---- Telefon ----
  // Videokarta berilgan kadrni tugatmaguncha yangisi berilmaydi: navbat yig'ilsa, telefon bosishga ham javob bermay qoladi
  const gl = chizuvchi.getContext() as WebGL2RenderingContext
  let berilgan: WebGLSync | null = null
  let boshlangan = 0
  let kadrVaqti = 0
  let damgacha = 0
  function ulgurdi() {
    if (!berilgan) return true
    if (gl.clientWaitSync(berilgan, 0, 0) === gl.TIMEOUT_EXPIRED) return false
    gl.deleteSync(berilgan)
    berilgan = null
    kadrVaqti = performance.now() - boshlangan
    // Og'ir kadrdan keyin telefonga shuncha dam beriladi, soyalar oralab yig'iladi
    damgacha = kadrVaqti > 24 ? performance.now() + Math.min(500, kadrVaqti * 1.2) : 0
    return true
  }
  function berildi() {
    if (!telefon) return
    berilgan = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    gl.flush()
  }
  // Birinchi kadrlar rasm ortida sinab chiziladi, tezligiga qarab sifat tanlanadi
  let zich = telefon ? 1.5 : 2
  let sinov = telefon ? 3 : 0
  let engTez = Infinity
  function sifat() {
    if (engTez < 21) zich = 2
    else if (engTez > 55) {
      zich = 1.25
      nechta = 32
      for (const l of [quyosh, osmon, deraza]) {
        l.shadow.mapSize.set(768, 768)
        l.shadow.map?.dispose()
        l.shadow.map = null
      }
    }
    olchamQoy()
  }
  const ekranKuzat = new IntersectionObserver(([e]) => {
    yaqin = e.isIntersecting
    if (yaqin && !kutmoqda && (band || yigildi < nechta)) kutmoqda = requestAnimationFrame(chiz)
  })
  ekranKuzat.observe(joy)
  // yangi: sahnaning o'zi o'zgardi (o'lcham, surat keldi), oldingi tinch kadr yaramaydi. rang: faqat ranglar almashdi
  function kadr(nima?: 'yangi' | 'rang') {
    if (nima === 'yangi') asosN = tinchN = 0
    else if (!band && yigildi >= 14) tinchN = yigildi
    else if (nima && !tinchN && !asosSof) asosN = 0
    if (nima || tinchN) rangda = nima === 'rang'
    yigildi = 0
    band = true
    if (!kutmoqda) kutmoqda = requestAnimationFrame(chiz)
  }
  let oldingi = 0
  function chiz(v: number) {
    kutmoqda = 0
    if (!yoqilgan) return
    if (telefon) {
      if (!tayyor && !yaqin) return
      if (!ulgurdi()) {
        kutmoqda = requestAnimationFrame(chiz)
        return
      }
      boshlangan = performance.now()
    }
    if (kelgusi) {
      if (!chozil(kelgusi)) qurHozir(kelgusi)
      cancelAnimationFrame(kutmoqda)
      kutmoqda = 0
    }
    if (!tayyor) {
      tayyor = tayyormi()
      joy.toggleAttribute('data-kut', !tayyor)
      if (!tayyor) {
        kutmoqda = requestAnimationFrame(chiz)
        return
      }
      olchamQoy()
      qolYur()
    }
    if (!band && !yaqin) return
    if (!band && (performance.now() - surildi < TINCH || performance.now() < damgacha)) {
      kutmoqda = requestAnimationFrame(chiz)
      return
    }
    if (band) {
      if (tinchN) {
        ;[jami, asos] = [asos, jami]
        qoshM.uniforms.r.value = tez.texture
        parda.material = qoshM
        chizuvchi.setRenderTarget(asosTez)
        chizuvchi.render(pardaS, pardaK)
        chizuvchi.setRenderTarget(null)
        qoshM.uniforms.r.value = bir.texture
        asosN = tinchN
        asosBur = burilish
        tinchN = 0
        asosSof = true
      }
      const dt = Math.min(telefon ? 0.12 : 0.05, (v - oldingi) / 1000 || 0.016)
      oldingi = v
      let yana = false
      const y = (a: number, b: number, tez: number) => {
        if (Math.abs(b - a) < 0.0015) return b
        yana = true
        return a + (b - a) * (1 - Math.exp(-dt * tez))
      }
      for (const e of eshiklar) e.p = y(e.p, Math.max(e.n, e === ustida ? 0.07 : 0), e.oq === 'x' ? 3.4 : 4.6)
      const burildi = burilish
      burilish = y(burilish, burNishon, 7)
      const { eni, boyi, chuq } = kor
      kor = { ...olcham, eni: y(eni, olcham.eni, 9), boyi: y(boyi, olcham.boyi, 9), chuq: y(chuq, olcham.chuq, 9) }
      if (yana) asosSof = false
      yurmoqda = kor.eni !== eni || kor.boyi !== boyi || kor.chuq !== chuq || burilish !== burildi
      if (burilish !== asosBur || yurmoqda || (yana && rangda)) asosN = 0
      eshikQoy()
      kameraQoy()
      tinchYoruglik()
      if (sinov) {
        // birinchisida suratlar videokartaga ko'chadi, u hisobga kirmaydi
        if (sinov < 3) engTez = Math.min(engTez, kadrVaqti)
        if (!--sinov) sifat()
        else {
          tezChiz()
          berildi()
          kutmoqda = requestAnimationFrame(chiz)
          return
        }
      }
      tezChiz()
      qurVaqti ||= Math.min(250, performance.now() - qurilgan)
      belgiQoy()
      chizildi?.()
      chizildi = undefined
      if (!yana && !kelgusi) {
        band = false
        oldingi = 0
        chizuvchi.setRenderTarget(jami)
        chizuvchi.setClearColor(0, 1)
        chizuvchi.clear()
        chizuvchi.setRenderTarget(null)
      }
    } else {
      const { width: w, height: h } = bir
      for (let k = telefon ? 1 : 0; k < 2 && yigildi < nechta; k++) {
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
      namoyish()
    }
    berildi()
    if (band || yigildi < nechta || otish) kutmoqda = requestAnimationFrame(chiz)
  }

  // Tuval o'lchami dasturlar tayyorlanishidan oldin qo'yiladi, aks holda brauzer ularni kutib qotadi
  function olchamQoy() {
    const { clientWidth: w, clientHeight: h } = joy
    joyEni = w
    joyBoyi = h
    const z = Math.min(zich, devicePixelRatio)
    if (!w || !h || (tuval.width === Math.floor(w * z) && tuval.height === Math.floor(h * z))) return false
    chizuvchi.setDrawingBufferSize(w, h, z)
    kamera.aspect = w / h
    kamera.updateProjectionMatrix()
    for (const r of [bir, jami, tez, asos, asosTez, surati]) r.setSize(tuval.width, tuval.height)
    return true
  }
  olchamQoy()
  const kuzat = new ResizeObserver(() => {
    if (!tayyor || !olchamQoy()) return
    // O'lcham o'zgarganda oq chaqnash bo'lmasin
    kameraQoy()
    tinchYoruglik()
    asosN = 0
    yigildi = 0
    otish = 0
    tezChiz()
    belgiQoy()
    kadr('yangi')
  })
  kuzat.observe(joy)

  let bosildi: number | null = null
  let yurdi = 0
  tuval.addEventListener('pointerdown', (e) => {
    bosildi = e.clientX
    yurdi = 0
    qolToxta()
    tuval.style.cursor = 'grabbing'
  })
  // Sichqon yoki barmoq ostidagi eshik
  const nur = new T.Raycaster()
  const nurQoy = (e: MouseEvent) => {
    const r = tuval.getBoundingClientRect()
    nur.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), kamera)
  }
  // Kupening qaysi eshik joyi bosildi (chapdan 0, 1, 2...), shkafdan tashqarida bo'lsa -1
  const kupeJoyi = (e: MouseEvent) => {
    nurQoy(e)
    const q = nur.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), -yol.z), new T.Vector3())
    const i = q && q.y > 0 && q.y < yol.boyi ? Math.floor((q.x - yol.x) / yol.eni) : -1
    return i < eshiklar.length ? i : -1
  }
  const eshikTop = (e: MouseEvent) => {
    if (hozirgiTur === 'kupe') return eshiklar.find((q, i) => i === kupeJoyi(e) && !q.n) ?? null
    nurQoy(e)
    for (const { object } of nur.intersectObject(mebel, true)) {
      let korinadi = true
      let topildi: Eshik | null = null
      for (let q: T.Object3D | null = object; q; q = q.parent) {
        if (!q.visible) korinadi = false
        topildi ??= q.userData.eshik ?? null
      }
      if (korinadi) return topildi
    }
    return null
  }
  tuval.addEventListener('click', (e) => {
    if (yurdi <= 8 && hozirgiTur === 'kupe') {
      const i = kupeJoyi(e)
      if (i < 0) return
      ustida = null
      if (++ozi > 2) ustki.dataset.tanish = ''
      return kupeSur(i)
    }
    const q = yurdi > 8 ? null : eshikTop(e)
    if (!q) return
    q.n = q.n ? 0 : 1
    ustida = null
    // Mijoz tushunib oldi: nuqtalar yo'qoladi
    if (++ozi > 2) ustki.dataset.tanish = ''
    kadr()
  })
  // Sichqon eshik ustiga kelsa, eshik sal qiya ochilib turadi
  let songgi = 0
  tuval.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || bosildi !== null || e.timeStamp - songgi < 70) return
    songgi = e.timeStamp
    const q = eshikTop(e)
    tuval.style.cursor = q ? 'pointer' : 'grab'
    if (q === ustida) return
    ustida = q
    kadr()
  })
  tuval.addEventListener('pointerleave', () => {
    if (!ustida) return
    ustida = null
    kadr()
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
    // darrov: eshiklar yurib kelmaydi, birdan shu holatda turadi
    ochiqlik(h: Holat, darrov = false) {
      if (kelgusi) qurHozir(kelgusi)
      // kupeni mijoz o'zi surgan bo'lsa, eshiklar turgan joyida qoladi
      if (hozirgiTur === 'kupe' && h === holat) return
      holat = h
      nishon = h === 'ochiq' ? 1 : 0
      if (hozirgiTur === 'kupe') eshiklar.forEach((e, i) => (e.n = (h === 'ochiq' && e.asosiy) || (h === 'ong' && i === eshiklar.length - 1) ? 1 : 0))
      else eshiklar.forEach((e) => (e.n = nishon))
      if (darrov) for (const e of eshiklar) e.p = e.n
      kadr()
    },
    // Ariza kartasi uchun hozirgi ko'rinishning kichik surati
    surat(eni = 480) {
      suratQoy()
      const c = document.createElement('canvas')
      c.width = eni
      c.height = Math.round((eni * tuval.height) / tuval.width)
      c.getContext('2d')!.drawImage(tuval, 0, 0, c.width, c.height)
      return c.toDataURL('image/jpeg', 0.82)
    },
    // Tayyor suratda qaysi eshiklar ochiq bo'lsa, 3D ham shundan boshlanadi (belgi raqamlari bo'yicha)
    ochiqBoshla(belgilar: number[]) {
      for (const e of eshiklar) e.p = e.n = belgilar.includes(e.belgi ?? 0) ? 1 : 0
      if (hozirgiTur) korilgan.add(hozirgiTur)
      korsatildi = true
      if (hozirgiTur === 'kupe') kupeHolati()
      kadr()
    },
    // Surat ustiga bosilgan joy 3D tayyor bo'lgach bosiladi
    bos: (clientX: number, clientY: number) => tuval.dispatchEvent(new MouseEvent('click', { clientX, clientY })),
    yoq() {
      yoqilgan = false
      cancelAnimationFrame(kutmoqda)
      kuzat.disconnect()
      korish.disconnect()
      ekranKuzat.disconnect()
      removeEventListener('scroll', surilish)
      removeEventListener('pointerdown', surilish)
      ustki.remove()
      removeEventListener('pointermove', siljit)
      removeEventListener('pointerup', qoyib)
      removeEventListener('pointercancel', qoyib)
      tozala()
      doimiy.forEach((m) => m.dispose())
      umumiy.forEach((x) => x.dispose())
      deraza.map?.dispose()
      deraza.dispose()
      xona.traverse((o) => (o as T.Mesh).geometry?.dispose())
      for (const t of rasmlar) t.dispose()
      for (const x of [bir, jami, tez, asos, asosTez, surati, muhit, qoshM, yigM, korsatM, parda.geometry, quyosh, osmon]) x?.dispose()
      chizuvchi.dispose()
      // telefonda xotira kam: keyingi 3D boshlanishidan oldin darrov bo'shatiladi
      if (telefon) chizuvchi.forceContextLoss()
      tuval.remove()
    },
  }
}
