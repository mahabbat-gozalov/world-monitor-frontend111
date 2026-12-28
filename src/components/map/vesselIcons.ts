import type { Map as MapLibreMap } from 'maplibre-gl';
import { VESSEL_CATEGORIES, type VesselCategory } from '../../types/vessels';

const SIZE = 96;
const CX = SIZE / 2;
const CY = SIZE / 2;

export function getVesselIconId(category?: string | null): string {
  const upper = (category ?? 'UNKNOWN').toUpperCase();
  const valid = (VESSEL_CATEGORIES as readonly string[]).includes(upper)
    ? upper
    : 'UNKNOWN';
  return `vessel-ship-${valid.toLowerCase()}`;
}

export function getVesselIconKey(category?: string | null): VesselCategory {
  const upper = (category ?? 'UNKNOWN').toUpperCase();
  return (VESSEL_CATEGORIES as readonly string[]).includes(upper)
    ? (upper as VesselCategory)
    : 'UNKNOWN';
}

const VESSEL_ICON_INK: Record<VesselCategory, string> = {
  CARGO: '#16a34a',
  TANKER: '#dc2626',
  PASSENGER: '#2563eb',
  FISHING: '#d97706',
  OTHER: '#9333ea',
  UNKNOWN: '#475569',
};

function createShipBadgeCanvas(category: VesselCategory): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, SIZE, SIZE);

  const shipColor = VESSEL_ICON_INK[category];
  const badgeRadius = 40;

  // 1. White circular badge background with subtle outer drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 4;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(CX, CY, badgeRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Category-colored side-profile ship clipped safely inside the white circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(CX, CY, 36.5, 0, Math.PI * 2);
  ctx.clip();

  // 2a. Funnel / smokestack (top-right of cabin)
  ctx.fillStyle = shipColor;
  ctx.beginPath();
  ctx.moveTo(52, 35);
  ctx.lineTo(56.5, 26.5);
  ctx.lineTo(64, 26.5);
  ctx.lineTo(64, 35);
  ctx.closePath();
  ctx.fill();

  // 2b. Upper cabin / bridge deck
  ctx.fillStyle = shipColor;
  ctx.beginPath();
  ctx.moveTo(46, 34);
  ctx.lineTo(71, 34);
  ctx.lineTo(71, 45.2);
  ctx.lineTo(42.5, 45.2);
  ctx.closePath();
  ctx.fill();

  // Crisp white window cutouts separated by thin colored vertical mullions
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(46.5, 37.5, 20, 4.5);
  ctx.fillStyle = shipColor;
  ctx.fillRect(50.8, 37.5, 1.5, 4.5);
  ctx.fillRect(55.8, 37.5, 1.5, 4.5);
  ctx.fillRect(60.8, 37.5, 1.5, 4.5);

  // 2c. Ship hull (separated from cabin by thin white deck gap between y=45.2 and y=47)
  ctx.fillStyle = shipColor;
  ctx.beginPath();
  ctx.moveTo(21, 47);
  ctx.lineTo(71, 47);
  ctx.lineTo(71, 63);
  ctx.lineTo(28, 63);
  ctx.closePath();
  ctx.fill();

  // 4 crisp white square porthole cutouts
  ctx.fillStyle = '#ffffff';
  for (const wx of [41, 48.5, 56, 63.5]) {
    ctx.fillRect(wx, 50.5, 4.2, 4.2);
  }

  // 2d. Thin colored wave line beneath the hull
  const waveLeft = 22;
  const waveRight = 71;
  const waveCount = 5;
  const waveWidth = (waveRight - waveLeft) / waveCount;
  ctx.strokeStyle = shipColor;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(waveLeft, 67.6);
  for (let i = 0; i < waveCount; i += 1) {
    const startX = waveLeft + i * waveWidth;
    const midX = startX + waveWidth / 2;
    const endX = startX + waveWidth;
    ctx.quadraticCurveTo(midX, 64.4, endX, 67.6);
  }
  ctx.stroke();

  ctx.restore();

  // 3. Thin black outer circular border
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(CX, CY, badgeRadius, 0, Math.PI * 2);
  ctx.stroke();

  return ctx.getImageData(0, 0, SIZE, SIZE);
}

export interface VesselIconAtlas {
  iconAtlas: string;
  iconMapping: Record<
    string,
    {
      x: number;
      y: number;
      width: number;
      height: number;
      anchorX: number;
      anchorY: number;
      mask: boolean;
    }
  >;
}

export function createVesselIconAtlas(): VesselIconAtlas {
  const atlas = document.createElement('canvas');
  atlas.width = SIZE * VESSEL_CATEGORIES.length;
  atlas.height = SIZE;
  const ctx = atlas.getContext('2d')!;
  ctx.clearRect(0, 0, atlas.width, atlas.height);

  const iconMapping: VesselIconAtlas['iconMapping'] = {};
  VESSEL_CATEGORIES.forEach((category, idx) => {
    const x = idx * SIZE;
    ctx.putImageData(createShipBadgeCanvas(category), x, 0);
    iconMapping[category] = {
      x,
      y: 0,
      width: SIZE,
      height: SIZE,
      anchorX: CX,
      anchorY: CY,
      mask: false,
    };
  });

  return { iconAtlas: atlas.toDataURL('image/png'), iconMapping };
}

export function registerVesselIcons(map: MapLibreMap): void {
  for (const category of VESSEL_CATEGORIES) {
    const id = getVesselIconId(category);
    if (!map.hasImage(id)) {
      map.addImage(id, createShipBadgeCanvas(category), { pixelRatio: 2 });
    }
  }
}
