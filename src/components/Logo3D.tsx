import { useEffect, useRef, useState } from 'react'
import { telefon } from '../qurilma'
import Logo from './Logo'
import LogoLenta from './LogoLenta'

// Aylanadigan bir kishilik kreslo: suyanchig'ining oldi va orqasida chiroqdek yonib turgan yozuv bor.
// Kutubxonasiz, bitta kichik shader: yumshoq qutilardan yig'ilgan kreslo, haqiqiy yorug'lik va soya bilan.
const vertex = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const fragment = `
precision highp float;
uniform vec2 olcham;
uniform float burchak;
uniform sampler2D harflar;
const float YER = -.72;
float quti(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r;
}
// suyanchiq sal orqaga yotgan: uning o'z o'qidagi nuqta
vec3 suyan(vec3 p) {
  p -= vec3(0., .17, -.3);
  return vec3(p.x, p.y * .991 - p.z * .131, p.z * .991 + p.y * .131);
}
float oyoq(vec3 p) {
  vec3 q = vec3(abs(p.x) - .5, p.y + .6, abs(p.z - .02) - .3);
  q.xz += q.y * .16;
  return max(length(q.xz) - .03 - q.y * .1, abs(q.y) - .12);
}
float mato(vec3 p) {
  vec3 s = suyan(p);
  float dong = max(0., 1. - s.x * s.x * 4.) * max(0., 1. - s.y * s.y * 4.6);
  float d = quti(s, vec3(.49, .47, .1 + .045 * dong), .1);
  d = min(d, quti(vec3(abs(p.x) - .575, p.y + .19, p.z - .03), vec3(.125, .29, .46), .095));
  vec3 o = vec3(p.x, p.y + .26, p.z - .1);
  dong = max(0., 1. - o.x * o.x * 4.6) * max(0., 1. - o.z * o.z * 6.);
  d = min(d, quti(o, vec3(.455, .11 + .04 * dong, .4), .08));
  // yonidagi suyanchiq orqani ham aylanib o'tadi: yozuv ikki tomonda ham ochiq joyning o'rtasida turadi
  d = min(d, quti(p - vec3(0., -.19, -.4), vec3(.6, .29, .1), .08));
  return min(d, quti(p - vec3(0., -.43, .0), vec3(.65, .06, .47), .03));
}
float shakl(vec3 p) { return min(mato(p), oyoq(p)); }
void main() {
  vec2 e = (gl_FragCoord.xy * 2. - olcham) / olcham.y;
  float c = cos(burchak), s = sin(burchak);
  mat3 y = mat3(c, 0., -s, 0., 1., 0., s, 0., c);
  // kamera sal tepadan qaraydi
  mat3 x = mat3(1., 0., 0., 0., .974, -.227, 0., .227, .974);
  vec3 o = y * (x * vec3(0., 0., 6.)) + vec3(0., -.05, 0.);
  vec3 n = y * (x * normalize(vec3(e * .92, -6.)));
  float piksel = 1.84 / olcham.y, t = 4.5, eng = 9., yaqin = t;
  for (int i = 0; i < 80; i++) {
    float d = shakl(o + n * t);
    if (d < eng) { eng = d; yaqin = t; }
    if (d < .0003 || t > 7.5) break;
    t += d * .92;
  }
  float qoplam = clamp(1. - max(eng - .001, 0.) / piksel, 0., 1.);
  // yerdagi yumshoq soya
  vec3 g = o + n * ((YER - o.y) / n.y);
  float yer = .5 * (1. - smoothstep(.02, .42, shakl(g + vec3(0., .1, 0.))));
  if (qoplam <= 0.) { gl_FragColor = vec4(0., 0., 0., yer); return; }
  // nuqta yuzaga aniq tushsin, aks holda soyada halqalar chiqadi
  for (int i = 0; i < 3; i++) yaqin += shakl(o + n * yaqin);
  vec3 p = o + n * yaqin;
  vec2 h = vec2(1., -1.) * .003;
  vec3 q = normalize(h.xyy * shakl(p + h.xyy) + h.yyx * shakl(p + h.yyx) + h.yxy * shakl(p + h.yxy) + h.xxx * shakl(p + h.xxx));
  vec3 rang = vec3(.034, .118, .072), yog = vec3(0.);
  float harf = 0.;
  float jiloKuch = .22, otkir = 22.;
  // yozuv tomoshabinga qaraganda yorqinroq yonadi
  float yon = .6 + .4 * c * c;
  if (oyoq(p) < mato(p)) { rang = vec3(.92, .68, .3); jiloKuch = .8; otkir = 40.; }
  else {
    // yozuv suyanchiqning oldida ham, orqasida ham bor. Kamera tepadan qaragani va orqasi yaqinroq turgani uchun
    // orqadagisi sal tepa va kichik chiziladi, ekranda ikkalasi bir balandlikda va bir xil kattalikda chiqadi
    vec3 v = suyan(p), vn = suyan(p + q) - v;
    float orqa = step(vn.z, 0.);
    vec2 u = mix(vec2(v.x, v.y - .087), vec2(-v.x, v.y - .235) / .9, orqa) / vec2(1., .625) + .5;
    float bor = step(abs(u.x - .5), .49) * step(abs(u.y - .5), .49) * step(.75, abs(vn.z)) * step(abs(v.z), .17);
    // rasmning tepa yarmida aniq harf, past yarmida uning yoyilgan nuri
    vec2 r = vec2(u.x, u.y * .5);
    harf = texture2D(harflar, r + vec2(0., .5)).a * bor;
    yog = vec3(.95, .62, .2) * texture2D(harflar, r).a * bor * yon;
    // yozuv nuri o'rindiqqa ham tushadi
    vec3 lp = vec3(0., .24, -.02) - p;
    yog += rang * vec3(1., .78, .42) * max(dot(q, normalize(lp)), 0.) / (1. + 14. * dot(lp, lp)) * 2.6 * yon * step(-.12, p.z);
  }
  // chiroqlar tomoshabin tomonda qoladi, kreslo aylanganda soyasi o'zgaradi
  vec3 l = y * normalize(vec3(-.5, .85, .62)), l2 = y * normalize(vec3(.9, .25, .35)), k = -n;
  float soya = 1., st = .05;
  for (int i = 0; i < 18; i++) {
    float d = shakl(p + q * .02 + l * st);
    soya = min(soya, 5. * d / st);
    st += clamp(d * .8, .02, .14);
  }
  soya = smoothstep(0., 1., soya);
  float yopiq = clamp(.3 + shakl(p + q * .05) / .05 * .3 + shakl(p + q * .18) / .18 * .4, 0., 1.);
  float yorug = max(dot(q, l), 0.) * soya;
  vec3 nur = vec3(1., .95, .88) * yorug * 1.15 + vec3(.75, .85, 1.) * max(dot(q, l2), 0.) * .22 * yopiq + mix(vec3(.2, .16, .13), vec3(.42, .43, .45), q.y * .5 + .5) * yopiq;
  float jilo = pow(max(dot(q, normalize(l + k)), 0.), otkir) * jiloKuch * soya;
  float chet = pow(1. - max(dot(q, k), 0.), 3.) * .2 * yopiq;
  rang = rang * nur + jilo * vec3(1., .9, .78) + chet * vec3(.85, 1., .8) + yog;
  rang = mix(rang, vec3(1.34, 1.12, .7) * yon, harf);
  rang = pow(rang / (1. + rang * .12), vec3(1. / 2.2));
  gl_FragColor = vec4(rang * qoplam, qoplam + yer * (1. - qoplam));
}`

function dasturYoz(gl: WebGLRenderingContext) {
  const dastur = gl.createProgram()
  if (!dastur) return null
  for (const [tur, kod] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const sh = gl.createShader(tur)!
    gl.shaderSource(sh, kod)
    gl.compileShader(sh)
    gl.attachShader(dastur, sh)
  }
  gl.linkProgram(dastur)
  return dastur
}

function tayyorla(gl: WebGLRenderingContext, dastur: WebGLProgram) {
  if (!gl.getProgramParameter(dastur, gl.LINK_STATUS)) return null
  gl.useProgram(dastur)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(dastur, 0, 'p')
  gl.vertexAttribPointer(gl.getAttribLocation(dastur, 'p'), 2, gl.FLOAT, false, 0, 0)
  // yozuv logotipdagi shriftda chiziladi
  const h = document.createElement('canvas')
  h.width = 256
  h.height = 320
  const x = h.getContext('2d')!
  x.font = SHRIFT
  x.textAlign = 'center'
  x.lineWidth = 6
  x.lineJoin = 'round'
  x.fillText('MX', 128, 120)
  x.strokeText('MX', 128, 120)
  // nur: yozuvning o'zi kadrdan tashqarida, faqat yoyilgan soyasi chiziladi
  x.shadowColor = '#000'
  x.shadowOffsetX = 2000
  for (const yoy of [34, 16]) {
    x.shadowBlur = yoy
    x.fillText('MX', 128 - 2000, 280)
    x.strokeText('MX', 128 - 2000, 280)
  }
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, h)
  for (const [nom, qiymat] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, nom, qiymat)
  return { burchak: gl.getUniformLocation(dastur, 'burchak'), olcham: gl.getUniformLocation(dastur, 'olcham') }
}

const SHRIFT = "600 126px 'Cormorant Garamond', Georgia, serif"
const AYLANISH = 9000 // bir to'liq aylanish, ms

// Telefonda kreslo tayyor suratlardan aylanadi, kompyuterda jonli hisoblanadi
export default telefon ? LogoLenta : LogoJonli

function LogoJonli({ className = '' }: { className?: string }) {
  const tuval = useRef<HTMLCanvasElement>(null)
  const [tayyor, setTayyor] = useState(false)

  useEffect(() => {
    const c = tuval.current!
    const gl = c.getContext('webgl', { alpha: true, antialias: false })
    if (!gl) return // 3D bo'lmasa oddiy logotip qoladi
    let kadr = 0

    const toxta = () => {
      cancelAnimationFrame(kadr)
      setTayyor(false)
    }
    // Videokarta dasturi orqa fonda tayyorlanadi, sahifa kutib qolmaydi
    const boshla = () => {
      const dastur = !gl.isContextLost() && dasturYoz(gl)
      if (!dastur) return
      const ext = gl.getExtension('KHR_parallel_shader_compile')
      const kut = () => {
        if (!tirik || gl.isContextLost()) return
        if (ext && !gl.getProgramParameter(dastur, ext.COMPLETION_STATUS_KHR)) setTimeout(kut, 30)
        else yurgiz(dastur)
      }
      kut()
    }
    const yurgiz = (dastur: WebGLProgram) => {
      const joy = tayyorla(gl, dastur)
      if (!joy) return
      const zich = Math.min(3, Math.max(2, devicePixelRatio * 1.5))
      c.width = Math.round(c.clientWidth * zich)
      c.height = Math.round(c.clientHeight * zich)
      gl.viewport(0, 0, c.width, c.height)
      gl.uniform2f(joy.olcham, c.width, c.height)
      let oldingi = -99
      const chiz = (vaqt: number) => {
        if (gl.isContextLost()) return toxta()
        kadr = requestAnimationFrame(chiz)
        if (vaqt - oldingi < 30) return // sekundiga 30 kadr yetarli, batareya tejaladi
        const birinchi = oldingi < 0
        oldingi = vaqt
        const a = (vaqt / AYLANISH) * Math.PI * 2
        // yozuv to'g'ri qaragan paytda sekinlashadi, bemalol o'qiladi
        gl.uniform1f(joy.burchak, a - Math.sin(a * 2) * 0.42)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        if (birinchi) setTayyor(true)
      }
      kadr = requestAnimationFrame(chiz)
    }
    // telefon 3D xotirasini bo'shatsa oddiy logotip turadi, qaytarsa 3D davom etadi
    const uzildi = (e: Event) => {
      e.preventDefault()
      toxta()
    }
    let tirik = true
    // shrift kelmasa ham kreslo chiqadi
    const shrift = document.fonts?.load(SHRIFT, 'MX') ?? Promise.resolve()
    shrift.catch(() => {}).then(() => tirik && boshla())
    c.addEventListener('webglcontextlost', uzildi)
    c.addEventListener('webglcontextrestored', boshla)
    return () => {
      tirik = false
      cancelAnimationFrame(kadr)
      c.removeEventListener('webglcontextlost', uzildi)
      c.removeEventListener('webglcontextrestored', boshla)
    }
  }, [])

  return (
    <span className={`relative block ${className}`} aria-hidden="true">
      {!tayyor && <Logo className="absolute inset-[8%] size-[84%] text-oltin" />}
      <canvas ref={tuval} className={`absolute inset-0 size-full ${tayyor ? '' : 'opacity-0'}`} />
    </span>
  )
}
