import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

/*
 * Sombrinha de frevo em 3D (three.js), desenhada só quando algo muda.
 *
 * O tecido fica esticado entre oito varetas, com a barra em curva, babado
 * dourado e varetas por baixo. `estado` é um objeto simples que o GSAP anima:
 *   aberta 0–1 · giro/incX/incY em radianos · x/y fração do palco · raio em px
 */
const GOMOS = 8;
const PASSO = (Math.PI * 2) / GOMOS;
const MEIO = PASSO / 2;
const AZUL = "#0a4fb0";
const CIANO = "#00a3e6";
const BRANCO = "#f4f8fc";
const OURO = "#ffc20e";
const TECIDO = [AZUL, BRANCO, CIANO, BRANCO, AZUL, BRANCO, CIANO, BRANCO];

const CURVA = 1.02; // ângulo do domo, em radianos
const ALTURA = 0.46;
const misturar = (a, b, t) => a + (b - a) * t;

// Ponto da vareta: s vai do topo (0) à ponta (1).
function vareta(s, aberta) {
  const rAberto = Math.sin(CURVA * s) / Math.sin(CURVA);
  const zAberto = (ALTURA * (Math.cos(CURVA * s) - 1)) / (1 - Math.cos(CURVA));
  const a = Math.min(Math.max(aberta, 0), 1.15);
  return [misturar(0.035 + 0.05 * s, rAberto, a), misturar(-1.12 * s, zAberto, a)];
}

// Ponto do tecido: t vai de -1 a 1 entre duas varetas.
function tecido(s, t, aberta, saida) {
  const [r, z] = vareta(s, aberta);
  const ang = t * MEIO;
  const vao = 1 - t * t; // 0 na vareta, 1 no meio do gomo
  const corda = Math.cos(MEIO) / Math.cos(ang);
  const barra = 1 - 0.07 * vao * s * s * s; // barra em curva
  const prega = misturar(1 - 0.62 * vao, 1, Math.min(aberta, 1)); // fechada, dobra para dentro
  const rr = r * misturar(1, corda, Math.min(aberta, 1)) * barra * prega;
  // o pano cede um pouco e franze perto da ponta das varetas
  const cede = 0.045 * vao * Math.sin(Math.PI * Math.min(s * 0.92, 1)) * aberta;
  const franze = 0.0035 * Math.sin(t * 34) * s * s * (0.3 + t * t) * aberta;
  saida[0] = rr * Math.cos(ang);
  saida[1] = rr * Math.sin(ang);
  saida[2] = z - cede + franze;
}

function malha(colunas, linhas) {
  const g = new BufferGeometry();
  const n = (colunas + 1) * (linhas + 1);
  g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
  const uv = new Float32Array(n * 2);
  const indices = [];
  for (let j = 0; j <= linhas; j++) {
    for (let i = 0; i <= colunas; i++) {
      const k = j * (colunas + 1) + i;
      uv[k * 2] = i / colunas;
      uv[k * 2 + 1] = j / linhas;
      if (i < colunas && j < linhas) {
        const b = k + colunas + 1;
        indices.push(k, b, k + 1, k + 1, b, b + 1);
      }
    }
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.setIndex(indices);
  return g;
}

// Relevo do pano: vincos compridos do topo à barra e a trama por cima.
function relevo() {
  const T = 512;
  const c = document.createElement("canvas");
  c.width = T;
  c.height = T;
  const x = c.getContext("2d");
  const img = x.createImageData(T, T);
  const ondas = Array.from({ length: 9 }, (_, i) => ({
    f: 2 + i * 1.7,
    p: i * 2.399,
    d: (i % 3) - 1,
    a: 1 / (1 + i * 0.55),
  }));
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const u = i / T;
      const v = j / T;
      let h = 0;
      for (const o of ondas) h += o.a * Math.sin(o.f * 6.283 * u + o.p + o.d * v * 3.4 + Math.sin(v * 5 + o.p) * 0.7);
      const trama = ((i & 2) ^ (j & 2) ? 1 : -1) * 1.5;
      const k = (j * T + i) * 4;
      const valor = 128 + h * 17 + trama;
      img.data[k] = valor;
      img.data[k + 1] = valor;
      img.data[k + 2] = valor;
      img.data[k + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// Estúdio escuro com três painéis de luz: é o que o cetim e o metal refletem.
function estudio(renderer) {
  const cena = new Scene();
  cena.background = new Color("#071526");
  const painel = (cor, forca, w, h, pos) => {
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(forca), side: DoubleSide })
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    cena.add(m);
  };
  painel("#ffffff", 7, 5, 2.2, [-3, 5, 5]);
  painel("#8fd8ff", 6, 1.4, 7, [6, 1, 1]);
  painel("#ffe3a8", 3, 3, 1.4, [2, -5, 3]);
  painel("#4a7fc0", 2, 8, 8, [0, 0, -7]);
  const pmrem = new PMREMGenerator(renderer);
  const alvo = pmrem.fromScene(cena, 0.03);
  pmrem.dispose();
  cena.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  return alvo;
}

export function criarSombrinha(canvas, estado) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const cena = new Scene();
  const ambiente = estudio(renderer);
  cena.environment = ambiente.texture;
  cena.environmentIntensity = 0.5;

  const DIST = 9;
  const camera = new PerspectiveCamera(26, 1, 0.1, 60);
  camera.position.z = DIST;
  const alturaMundo = 2 * DIST * Math.tan((13 * Math.PI) / 180);

  const principal = new DirectionalLight("#fff3df", 3.3);
  principal.castShadow = true;
  principal.shadow.mapSize.set(1024, 1024);
  principal.shadow.radius = 5;
  principal.shadow.bias = -0.0008;
  principal.shadow.normalBias = 0.02;
  const contra = new DirectionalLight("#9fdcff", 1.9);
  cena.add(principal, principal.target, contra, contra.target, new HemisphereLight("#bfe2ff", "#0b2341", 0.45));

  // inclina > gira > peças. O eixo do cabo é o z.
  const inclina = new Group();
  const gira = new Group();
  gira.position.z = 0.24; // gira em torno do meio do domo, não da ponta
  inclina.add(gira);
  cena.add(inclina);

  const luzPano = { value: new Vector3(0, 0, 1) };
  const bump = relevo();
  const pano = (cor) => {
    const m = new MeshPhysicalMaterial({
      color: cor,
      side: DoubleSide,
      roughness: 0.46,
      metalness: 0,
      sheen: 0.7,
      sheenRoughness: 0.35,
      sheenColor: new Color(cor).lerp(new Color("#ffffff"), 0.55),
      bumpMap: bump,
      bumpScale: 1.6,
    });
    // Luz que atravessa o tecido quando ela vem do outro lado.
    m.onBeforeCompile = (s) => {
      s.uniforms.uLuzPano = luzPano;
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec3 uLuzPano;")
        .replace(
          "#include <emissivemap_fragment>",
          "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * pow(max(dot(-normal, uLuzPano), 0.0), 1.3) * 0.42;"
        );
    };
    return m;
  };
  const metal = new MeshStandardMaterial({ color: "#dfe7ee", metalness: 1, roughness: 0.24 });
  const ouro = new MeshStandardMaterial({ color: "#e9ac15", metalness: 0.85, roughness: 0.3 });
  const laca = new MeshPhysicalMaterial({ color: "#0b2f66", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 });
  const materiais = Object.fromEntries([AZUL, CIANO, BRANCO].map((c) => [c, pano(c)]));
  const babadoMat = pano(OURO);

  const COL = 28;
  const LIN = 26;
  const geoGomo = malha(COL, LIN);
  const BCOL = 96;
  const BLIN = 5;
  const geoBabado = malha(BCOL, BLIN);
  const LADOS = 6;
  const geoVareta = malha(LADOS, LIN);
  const pontas = [];
  const hastes = [];

  const sombra = (m, projeta = true) => {
    m.castShadow = projeta;
    m.receiveShadow = true;
    return m;
  };
  for (let i = 0; i < GOMOS; i++) {
    const g = new Group();
    g.rotation.z = i * PASSO + MEIO;
    g.add(sombra(new Mesh(geoGomo, materiais[TECIDO[i]])));
    g.add(sombra(new Mesh(geoBabado, babadoMat)));
    gira.add(g);

    const v = new Group();
    v.rotation.z = i * PASSO;
    v.add(sombra(new Mesh(geoVareta, metal)));
    const ponta = sombra(new Mesh(new SphereGeometry(0.017, 16, 12), ouro));
    const haste = sombra(new Mesh(new CylinderGeometry(0.0065, 0.0065, 1, 8), metal));
    pontas.push(ponta);
    hastes.push(haste);
    v.add(ponta, haste);
    gira.add(v);
  }

  const cilindro = (r1, r2, alt, z, mat) => {
    const m = sombra(new Mesh(new CylinderGeometry(r1, r2, alt, 28), mat));
    m.rotation.x = Math.PI / 2;
    m.position.z = z;
    gira.add(m);
    return m;
  };
  cilindro(0.016, 0.016, 1.42, -0.68, metal);
  cilindro(0.052, 0.07, 0.026, 0.008, ouro);
  cilindro(0.01, 0.026, 0.13, 0.08, ouro);
  const bola = sombra(new Mesh(new SphereGeometry(0.017, 20, 14), ouro));
  bola.position.z = 0.15;
  gira.add(bola);
  const cabo = sombra(new Mesh(new CapsuleGeometry(0.042, 0.26, 8, 24), laca));
  cabo.rotation.x = Math.PI / 2;
  cabo.position.z = -1.5;
  gira.add(cabo);
  cilindro(0.045, 0.045, 0.02, -1.36, ouro);
  const corredica = cilindro(0.032, 0.032, 0.07, -0.6, metal);

  const p = [0, 0, 0];
  const q = [0, 0, 0];
  let abertaFeita = null;
  const moldar = (aberta) => {
    const pos = geoGomo.attributes.position.array;
    let k = 0;
    for (let j = 0; j <= LIN; j++) {
      for (let i = 0; i <= COL; i++) {
        tecido(0.02 + (0.98 * j) / LIN, (i / COL) * 2 - 1, aberta, p);
        pos[k++] = p[0];
        pos[k++] = p[1];
        pos[k++] = p[2];
      }
    }
    // Babado: fita franzida costurada na barra.
    const bab = geoBabado.attributes.position.array;
    k = 0;
    for (let j = 0; j <= BLIN; j++) {
      const v = j / BLIN;
      for (let i = 0; i <= BCOL; i++) {
        const t = (i / BCOL) * 2 - 1;
        tecido(1, t, aberta, p);
        tecido(0.95, t, aberta, q);
        const onda = Math.sin(t * Math.PI * 11) * 0.7 + Math.sin(t * Math.PI * 17 + 1.3) * 0.3;
        const r = Math.hypot(p[0], p[1]) || 1;
        const largura = 0.062 * v;
        const dr = Math.min(aberta, 1) * largura * 0.62 + onda * 0.02 * v;
        bab[k++] = p[0] + (p[0] / r) * dr;
        bab[k++] = p[1] + (p[1] / r) * dr;
        bab[k++] = p[2] + 0.004 - largura * 0.78 + onda * 0.014 * v;
      }
    }
    // Varetas: tubos finos logo abaixo do pano.
    const vr = geoVareta.attributes.position.array;
    k = 0;
    for (let j = 0; j <= LIN; j++) {
      const [r, z] = vareta(j / LIN, aberta);
      for (let i = 0; i <= LADOS; i++) {
        const a = (i / LADOS) * Math.PI * 2;
        vr[k++] = r;
        vr[k++] = Math.cos(a) * 0.0075;
        vr[k++] = z - 0.009 + Math.sin(a) * 0.0075;
      }
    }
    for (const g of [geoGomo, geoBabado, geoVareta]) {
      g.attributes.position.needsUpdate = true;
      g.computeVertexNormals();
      g.computeBoundingSphere();
    }

    const [rp, zp] = vareta(1, aberta);
    const [rm, zm] = vareta(0.52, aberta);
    const zc = misturar(-1.0, -0.56, Math.min(aberta, 1));
    corredica.position.z = zc;
    const comprimento = Math.hypot(rm - 0.03, zm - zc);
    pontas.forEach((m) => m.position.set(rp + 0.006, 0, zp - 0.006));
    hastes.forEach((m) => {
      m.position.set((rm + 0.03) / 2, 0, (zm + zc) / 2 - 0.01);
      m.scale.y = comprimento;
      m.rotation.set(0, 0, 0);
      m.quaternion.setFromUnitVectors(
        new Vector3(0, 1, 0),
        new Vector3(rm - 0.03, 0, zm - zc).normalize()
      );
    });
    abertaFeita = aberta;
  };

  let largura = 1;
  let altura = 1;
  const desenhar = () => {
    if (abertaFeita !== estado.aberta) moldar(estado.aberta);
    const escala = (estado.raio / altura) * alturaMundo;
    const cx = (estado.x - 0.5) * alturaMundo * (largura / altura);
    const cy = (0.5 - estado.y) * alturaMundo;
    inclina.position.set(cx, cy, 0);
    inclina.scale.setScalar(escala);
    inclina.rotation.set(estado.incX, estado.incY, 0);
    gira.rotation.z = estado.giro;

    // As luzes acompanham a sombrinha: a leitura é igual em qualquer pose.
    principal.target.position.set(cx, cy, 0);
    principal.position.set(cx - 2.6 * escala, cy + 3.4 * escala, 4.2 * escala);
    contra.target.position.set(cx, cy, 0);
    contra.position.set(cx + 3.6 * escala, cy + 0.6 * escala, -1.8 * escala);
    const s = principal.shadow.camera;
    s.left = s.bottom = -1.7 * escala;
    s.right = s.top = 1.7 * escala;
    s.near = 0.5 * escala;
    s.far = 9 * escala;
    s.updateProjectionMatrix();
    luzPano.value.set(-2.6, 3.4, 4.2).normalize();

    renderer.render(cena, camera);
  };

  let quadro = 0;
  const pedir = () => {
    if (quadro) return;
    quadro = requestAnimationFrame(() => {
      quadro = 0;
      desenhar();
    });
  };

  return {
    pedir,
    desenhar,
    redimensionar(w, h) {
      largura = w;
      altura = h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 900 ? 2 : 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      pedir();
    },
    destruir() {
      cancelAnimationFrame(quadro);
      cena.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      bump.dispose();
      ambiente.dispose();
      renderer.dispose();
    },
  };
}
