/*
 * Sombrinha de frevo em WebGL2 puro (sem biblioteca).
 *
 * A malha é recalculada a cada quadro a partir de um estado simples:
 *   aberta   0 = fechada, 1 = aberta
 *   giro     rotação em torno do cabo (radianos)
 *   incX/Y   inclinação em relação a quem olha (radianos)
 *   x, y     centro na tela (0 a 1)
 *   raio     raio da sombrinha aberta, em pixels CSS
 *   chapado  0 = com luz, 1 = cor pura (usado quando o gomo vira o fundo)
 *
 * Quatro dos oito gomos são janelas para fotos. A foto fica sempre de pé,
 * mesmo com a sombrinha girando. Só desenha quando o estado muda.
 */

const GOMOS = 8;
const COLUNAS = 12;
const LINHAS = 18;
const MEIO = Math.PI / GOMOS;
const DISTANCIA = 4.6; // câmera, em raios
const CENTRO_GOMO = 0.62; // onde fica o centro da foto dentro do gomo
const CAMPOS = 11; // pos3 normal3 cor3 uv2

const cor = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const SOL = cor("#FFC20E");
const BRANCO = cor("#FFFFFF");
const CIANO = cor("#00AEEF");
const MARINHO = cor("#0B2341");

// Índice par = foto; ímpar = tecido liso.
const TECIDO = [CIANO, SOL, CIANO, BRANCO, CIANO, SOL, CIANO, BRANCO];

const VERTICE = `#version 300 es
in vec3 aPos; in vec3 aNormal; in vec3 aCor; in vec2 aUv;
uniform vec2 uCentro; uniform vec2 uEscala;
out vec3 vNormal; out vec3 vCor; out vec2 vUv;
void main() {
  float w = (${DISTANCIA.toFixed(1)} - aPos.z) / ${DISTANCIA.toFixed(1)};
  gl_Position = vec4(aPos.xy * uEscala + uCentro * w, (-aPos.z / 3.0) * w, w);
  vNormal = aNormal; vCor = aCor; vUv = aUv;
}`;

// vUv.x < 0 = sem foto.
const FRAGMENTO = `#version 300 es
precision highp float;
in vec3 vNormal; in vec3 vCor; in vec2 vUv;
uniform sampler2D uFotos; uniform float uChapado; uniform float uFotosProntas;
out vec4 cor;
void main() {
  vec3 base = vCor;
  if (vUv.x >= 0.0) base = mix(base, texture(uFotos, vUv).rgb, uFotosProntas);
  vec3 n = normalize(vNormal);
  float frente = n.z;
  if (frente < 0.0) n = -n;
  float luz = 0.7 + 0.36 * max(dot(n, normalize(vec3(-0.35, 0.65, 0.75))), 0.0);
  if (frente < 0.0) luz *= 0.6;
  luz = min(luz, 1.03);
  cor = vec4(base * mix(luz, 1.0, uChapado), 1.0);
}`;

function programa(gl) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]].forEach(([tipo, fonte]) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    gl.attachShader(p, s);
  });
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

// Índices: gomos, costuras, cabo.
function montarIndices(grades) {
  const indices = [];
  let base = 0;
  grades.forEach(([colunas, linhas]) => {
    for (let j = 0; j < linhas; j += 1) {
      for (let i = 0; i < colunas; i += 1) {
        const a = base + j * (colunas + 1) + i;
        const b = a + colunas + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    base += (colunas + 1) * (linhas + 1);
  });
  return { indices: new Uint16Array(indices), vertices: base };
}

// Desenha as quatro fotos num atlas 2x2 já recortado em quadrado.
async function montarAtlas(fotos, lado) {
  const tela = document.createElement("canvas");
  tela.width = lado * 2;
  tela.height = lado * 2;
  const ctx = tela.getContext("2d");
  await Promise.all(
    fotos.map(async ({ url, cx, cy, tamanho }, i) => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      await img.decode();
      const corte = img.naturalHeight * tamanho;
      const sx = Math.min(Math.max(img.naturalWidth * cx - corte / 2, 0), img.naturalWidth - corte);
      const sy = Math.min(Math.max(img.naturalHeight * cy - corte / 2, 0), img.naturalHeight - corte);
      ctx.drawImage(img, sx, sy, corte, corte, (i % 2) * lado, (i >> 1) * lado, lado, lado);
    })
  );
  return tela;
}

export function criarSombrinha(canvas, fotos, estado) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const prog = programa(gl);
  if (!prog) return null;

  // 8 gomos + 8 costuras + cabo + empunhadura + ponteira
  const grades = [
    ...Array.from({ length: GOMOS }, () => [COLUNAS, LINHAS]),
    ...Array.from({ length: GOMOS }, () => [1, LINHAS]),
    [10, 1],
    [10, 1],
    [10, 1],
  ];
  const { indices, vertices } = montarIndices(grades);
  const dados = new Float32Array(vertices * CAMPOS);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, dados.byteLength, gl.DYNAMIC_DRAW);
  [["aPos", 3, 0], ["aNormal", 3, 3], ["aCor", 3, 6], ["aUv", 2, 9]].forEach(([nome, n, inicio]) => {
    const local = gl.getAttribLocation(prog, nome);
    gl.enableVertexAttribArray(local);
    gl.vertexAttribPointer(local, n, gl.FLOAT, false, CAMPOS * 4, inicio * 4);
  });
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  const u = Object.fromEntries(
    ["uCentro", "uEscala", "uChapado", "uFotosProntas"].map((n) => [n, gl.getUniformLocation(prog, n)])
  );
  const textura = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, textura);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 174, 239, 255]));
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(prog);

  let largura = 0;
  let altura = 0;
  let agendado = 0;
  let morto = false;
  let fotosProntas = 0;

  // Perfil da vareta: raio e profundidade ao longo do gomo, integrando a
  // inclinação do tecido. Fechada, a vareta desce junto do cabo.
  const PASSOS = 48;
  const perfilR = new Float32Array(PASSOS + 1);
  const perfilZ = new Float32Array(PASSOS + 1);
  let normaR = 1;
  const calcularPerfil = (aberta) => {
    let r = 0;
    let z = 0;
    for (let i = 1; i <= PASSOS; i += 1) {
      const v = (i - 0.5) / PASSOS;
      const ang = 1.5 + (v * 0.92 - 1.5) * aberta;
      r += Math.cos(ang) / PASSOS;
      z -= Math.sin(ang) / PASSOS;
      perfilR[i] = r;
      perfilZ[i] = z;
    }
    normaR = 1 / 0.865; // raio aberto = 1
  };
  const amostra = (tabela, v) => {
    const f = Math.min(Math.max(v, 0), 1) * PASSOS;
    const i = Math.min(Math.floor(f), PASSOS - 1);
    return (tabela[i] + (tabela[i + 1] - tabela[i]) * (f - i)) * normaR;
  };

  const pos = new Float32Array(3);
  const girar = (x, y, z, m) => {
    pos[0] = m[0] * x + m[1] * y + m[2] * z;
    pos[1] = m[3] * x + m[4] * y + m[5] * z;
    pos[2] = m[6] * x + m[7] * y + m[8] * z;
  };

  const atualizarMalha = () => {
    const { aberta, giro, incX, incY } = estado;
    calcularPerfil(aberta);
    const cx = Math.cos(incX);
    const sx = Math.sin(incX);
    const cy = Math.cos(incY);
    const sy = Math.sin(incY);
    // Ry * Rx
    const m = [cy, sy * sx, sy * cx, 0, cx, -sx, -sy, cy * sx, cy * cx];
    let p = 0;

    const escrever = (corV, uvx, uvy) => {
      dados[p] = pos[0];
      dados[p + 1] = pos[1];
      dados[p + 2] = pos[2];
      dados[p + 6] = corV[0];
      dados[p + 7] = corV[1];
      dados[p + 8] = corV[2];
      dados[p + 9] = uvx;
      dados[p + 10] = uvy;
      p += CAMPOS;
    };

    const normais = (inicio, colunas, linhas) => {
      const passo = colunas + 1;
      const le = (i, j, k) => dados[inicio + (j * passo + i) * CAMPOS + k];
      for (let j = 0; j <= linhas; j += 1) {
        for (let i = 0; i <= colunas; i += 1) {
          const i0 = Math.max(i - 1, 0);
          const i1 = Math.min(i + 1, colunas);
          // no centro todas as colunas coincidem: usa a linha seguinte
          const jj = Math.max(j, 1);
          const j0 = Math.max(jj - 1, 0);
          const j1 = Math.min(jj + 1, linhas);
          const ax = le(i1, jj, 0) - le(i0, jj, 0);
          const ay = le(i1, jj, 1) - le(i0, jj, 1);
          const az = le(i1, jj, 2) - le(i0, jj, 2);
          const bx = le(i, j1, 0) - le(i, j0, 0);
          const by = le(i, j1, 1) - le(i, j0, 1);
          const bz = le(i, j1, 2) - le(i, j0, 2);
          const o = inicio + (j * passo + i) * CAMPOS + 3;
          dados[o] = by * az - bz * ay;
          dados[o + 1] = bz * ax - bx * az;
          dados[o + 2] = bx * ay - by * ax;
        }
      }
    };

    // Tecido
    for (let g = 0; g < GOMOS; g += 1) {
      const eixo = g * 2 * MEIO + giro;
      const foto = g % 2 === 0;
      const celX = ((g / 2) % 2) * 0.5;
      const celY = (g >> 2) * 0.5;
      const cX = CENTRO_GOMO * Math.cos(eixo);
      const cY = CENTRO_GOMO * Math.sin(eixo);
      const inicio = p;
      for (let j = 0; j <= LINHAS; j += 1) {
        const v0 = j / LINHAS;
        for (let i = 0; i <= COLUNAS; i += 1) {
          const uu = (i / COLUNAS) * 2 - 1;
          const a = eixo + uu * MEIO;
          const meio = 1 - uu * uu; // 1 no meio do gomo, 0 na vareta
          const v = v0 * (1 - 0.075 * meio * v0 * v0); // barra recortada
          // entre as varetas o pano fica esticado (corda) e, fechada, forma prega
          const corda = Math.cos(MEIO) / Math.cos(uu * MEIO);
          const r = amostra(perfilR, v) * (corda + (1 - corda) * 0.35) + 0.07 * meio * v * (1 - aberta);
          girar(r * Math.cos(a), r * Math.sin(a), amostra(perfilZ, v), m);
          if (foto) {
            const px = v * Math.cos(a) - cX;
            const py = v * Math.sin(a) - cY;
            const s = Math.min(Math.max(0.5 + px / 1.26, 0.004), 0.996);
            const t = Math.min(Math.max(0.5 - py / 1.26, 0.004), 0.996);
            escrever(TECIDO[g], celX + s * 0.5, celY + t * 0.5);
          } else {
            escrever(TECIDO[g], -1, -1);
          }
        }
      }
      normais(inicio, COLUNAS, LINHAS);
    }

    // Costuras sobre as varetas
    for (let g = 0; g < GOMOS; g += 1) {
      const a = (g * 2 + 1) * MEIO + giro;
      const inicio = p;
      for (let j = 0; j <= LINHAS; j += 1) {
        const v = j / LINHAS;
        const r = amostra(perfilR, v);
        const z = amostra(perfilZ, v) + 0.006;
        for (let i = 0; i <= 1; i += 1) {
          const lado = (i * 2 - 1) * 0.0055;
          girar(r * Math.cos(a) - lado * Math.sin(a), r * Math.sin(a) + lado * Math.cos(a), z, m);
          escrever(MARINHO, -1, -1);
        }
      }
      normais(inicio, 1, LINHAS);
    }

    // Cabo, empunhadura e ponteira
    [
      [0, -1.62, 0.017, 0.017, BRANCO],
      [-1.3, -1.72, 0.036, 0.03, SOL],
      [0.13, -0.02, 0.004, 0.034, SOL],
    ].forEach(([z0, z1, r0, r1, corT]) => {
      const inicio = p;
      for (let j = 0; j <= 1; j += 1) {
        for (let i = 0; i <= 10; i += 1) {
          const a = (i / 10) * Math.PI * 2;
          const r = j ? r1 : r0;
          girar(r * Math.cos(a), r * Math.sin(a), j ? z1 : z0, m);
          escrever(corT, -1, -1);
        }
      }
      normais(inicio, 10, 1);
    });
  };

  const desenhar = () => {
    agendado = 0;
    if (morto || !largura || gl.isContextLost()) return;
    atualizarMalha();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dados);
    gl.uniform2f(u.uCentro, estado.x * 2 - 1, 1 - estado.y * 2);
    gl.uniform2f(u.uEscala, (2 * estado.raio) / largura, (2 * estado.raio) / altura);
    gl.uniform1f(u.uChapado, estado.chapado);
    gl.uniform1f(u.uFotosProntas, fotosProntas);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  };

  const pedir = () => {
    if (!agendado && !morto) agendado = requestAnimationFrame(desenhar);
  };

  const redimensionar = (w, h) => {
    largura = w;
    altura = h;
    const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.75 : 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    pedir();
  };

  montarAtlas(fotos, 1024)
    .then((atlas) => {
      if (morto) return;
      gl.bindTexture(gl.TEXTURE_2D, textura);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      fotosProntas = 1;
      pedir();
    })
    .catch(() => {}); // sem foto, os gomos ficam em ciano

  return {
    pedir,
    redimensionar,
    destruir() {
      morto = true;
      cancelAnimationFrame(agendado);
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteTexture(textura);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    },
  };
}
