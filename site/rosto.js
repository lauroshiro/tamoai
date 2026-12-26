/* confere o rosto que a página manda: só passa um PNG de verdade, de 128 por 128, até 40 KB.
   Lê bloco por bloco, confere a soma de cada um, recusa blocos de texto e abre a imagem para ver se os pontos estão todos lá. */
export const LADO = 128, PESO = 40960;
const MARCA = [137, 80, 78, 71, 13, 10, 26, 10], PODE = new Set(['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND', 'sRGB', 'gAMA', 'cHRM', 'pHYs', 'sBIT']), CANAIS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
const TABELA = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n; }), soma = b => { let c = -1; for (const x of b) c = TABELA[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
export async function pngDeRosto(b) {
  if (!(b instanceof Uint8Array) || b.length < 57 || b.length > PESO || MARCA.some((x, i) => b[i] !== x)) return false;
  const v = new DataView(b.buffer, b.byteOffset, b.length), pontos = []; let i = 8, canais = 0, tipo = 0, paleta = false, fim = false;
  while (i + 12 <= b.length && !fim) {
    const n = v.getUint32(i), nome = String.fromCharCode(...b.subarray(i + 4, i + 8)); if (i + 12 + n > b.length || !PODE.has(nome) || (i === 8) !== (nome === 'IHDR') || soma(b.subarray(i + 4, i + 8 + n)) !== v.getUint32(i + 8 + n)) return false; const d = b.subarray(i + 8, i + 8 + n);
    if (nome === 'IHDR') { if (n !== 13 || v.getUint32(16) !== LADO || v.getUint32(20) !== LADO || d[8] !== 8 || d[10] || d[11] || d[12]) return false; tipo = d[9]; canais = CANAIS[tipo]; if (!canais) return false; } // 8 bits por cor, sem entrelaçar
    else if (nome === 'PLTE') { if (!n || n % 3 || n > 768) return false; paleta = true; } else if (nome === 'IDAT') pontos.push(d); else if (nome === 'IEND') { if (n) return false; fim = true; }
    i += 12 + n;
  }
  if (!fim || i !== b.length || !pontos.length || tipo === 3 && !paleta) return false;
  const linha = 1 + LADO * canais, cabe = linha * LADO, r = new Blob(pontos).stream().pipeThrough(new DecompressionStream('deflate')).getReader(); let q = 0;
  try { for (;;) { const { done, value } = await r.read(); if (done) break; for (let k = (linha - q % linha) % linha; k < value.length; k += linha) if (value[k] > 4) throw 0; q += value.length; if (q > cabe) throw 0; } } catch { r.cancel().catch(() => {}); return false; }
  return q === cabe;
}
