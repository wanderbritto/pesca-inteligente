// Mapa de fundo para o radar.
// O radar da RainViewer é um PNG transparente: sem uma camada geográfica
// embaixo, sobra chuva flutuando sobre o vazio.
//
// Alinhamento: o radar vem centrado na coordenada, enquanto os tiles do
// OpenStreetMap são alinhados por grade. Calculamos a posição em pixels do
// ponto e posicionamos o radar por cima, sem depender de biblioteca de mapa.

/** Precisa ser igual ao zoom usado em rainViewer.ts. */
export const ZOOM = 7;

/** Lado de um tile, em pixels. Padrão do OpenStreetMap. */
export const TAMANHO_TILE = 256;

/** Quantos tiles para cada lado além do central. 1 = grade 3x3. */
const RAIO = 1;

export interface Tile {
  chave: string;
  url: string;
  /** Posição no mosaico, em pixels. */
  esquerda: number;
  topo: number;
}

export interface MapaBase {
  /** Lado total do mosaico, em pixels (768 com grade 3x3). */
  lado: number;
  tiles: Tile[];
  /** Deslocamento do radar dentro do mosaico, em pixels. */
  radarEsquerda: number;
  radarTopo: number;
}

function paraRadiano(graus: number): number {
  return (graus * Math.PI) / 180;
}

/** Converte coordenada em posição de pixel no mundo, no zoom dado. */
function pixelDoPonto(lat: number, lon: number, zoom: number) {
  const escala = TAMANHO_TILE * Math.pow(2, zoom);

  const x = ((lon + 180) / 360) * escala;
  const latRad = paraRadiano(lat);
  const y =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
    escala;

  return { x, y };
}

export function calcularMapaBase(lat: number, lon: number): MapaBase {
  const pixel = pixelDoPonto(lat, lon, ZOOM);

  const centroX = Math.floor(pixel.x / TAMANHO_TILE);
  const centroY = Math.floor(pixel.y / TAMANHO_TILE);

  const limite = Math.pow(2, ZOOM);
  const tiles: Tile[] = [];

  for (let dy = -RAIO; dy <= RAIO; dy += 1) {
    for (let dx = -RAIO; dx <= RAIO; dx += 1) {
      const tx = centroX + dx;
      const ty = centroY + dy;

      // Fora do mundo: acontece perto dos polos e do antimeridiano.
      if (tx < 0 || ty < 0 || tx >= limite || ty >= limite) continue;

      tiles.push({
        chave: `${tx}-${ty}`,
        url: `https://tile.openstreetmap.org/${ZOOM}/${tx}/${ty}.png`,
        esquerda: (dx + RAIO) * TAMANHO_TILE,
        topo: (dy + RAIO) * TAMANHO_TILE,
      });
    }
  }

  const lado = (RAIO * 2 + 1) * TAMANHO_TILE;

  // O radar tem TAMANHO_TILE de lado e vem centrado no ponto: recuamos
  // meio tile para o centro da imagem cair sobre a coordenada.
  const radarEsquerda =
    pixel.x - (centroX - RAIO) * TAMANHO_TILE - TAMANHO_TILE / 2;
  const radarTopo =
    pixel.y - (centroY - RAIO) * TAMANHO_TILE - TAMANHO_TILE / 2;

  return { lado, tiles, radarEsquerda, radarTopo };
}