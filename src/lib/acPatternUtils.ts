/**
 * Animal Crossing Pattern Utilities
 *
 * Functions for parsing and rendering Animal Crossing: New Leaf (.acnl)
 * and New Horizons (.acnh) pattern files.
 */

export interface ACPattern {
  title: string;
  creator: string;
  town: string;
  game: 'acnl' | 'acnh';
  palette: string[]; // 15 RGB colors as hex strings
  pixels: number[][]; // 32x32 grid of color indices (0-14)
  rawBytes: Uint8Array;
}

/**
 * Decode UTF-16LE string from byte array
 */
function decodeUtf16LE(bytes: Uint8Array, offset: number, maxLength: number): string {
  const chars: number[] = [];

  for (let i = 0; i < maxLength * 2; i += 2) {
    const charCode = bytes[offset + i] | (bytes[offset + i + 1] << 8);
    if (charCode === 0) break;
    chars.push(charCode);
  }

  return String.fromCharCode(...chars);
}

// Global ACNL color table - these are the actual RGB colors used in the game
const ACNL_COLORS = [
  //Pinks (0x00 - 0x08)
  "#FFEEFF", "#FF99AA", "#EE5599", "#FF66AA", "#FF0066", "#BB4477", "#CC0055", "#990033", "#552233",
  "","","","","","",//0x09-0x0E unused
  "#FFFFFF", //0x0F: Grey 1
  //Reds (0x10 - 0x18)
  "#FFBBCC", "#FF7777", "#DD3210", "#FF5544", "#FF0000", "#CC6666", "#BB4444", "#BB0000", "#882222",
  "","","","","","",
  "#EEEEEE", //0x1F: Grey 2
  //Oranges (0x20 - 0x28)
  "#DDCDBB", "#FFCD66", "#DD6622", "#FFAA22", "#FF6600", "#BB8855", "#DD4400", "#BB4400", "#663210",
  "","","","","","",
  "#DDDDDD", //0x2F: Grey 3
  //Pastels (0x30 - 0x38)
  "#FFEEDD", "#FFDDCC", "#FFCDAA", "#FFBB88", "#FFAA88", "#DD8866", "#BB6644", "#995533", "#884422",
  "","","","","","",
  "#CCCDCC", //0x3F: Grey 4
  //Purple (0x40 - 0x48)
  "#FFCDFF", "#EE88FF", "#CC66DD", "#BB88CC", "#CC00FF", "#996699", "#8800AA", "#550077", "#330044",
  "","","","","","",
  "#BBBBBB", //0x4F: Grey 5
  //Pink (0x50 - 0x58)
  "#FFBBFF", "#FF99FF", "#DD22BB", "#FF55EE", "#FF00CC", "#885577", "#BB0099", "#880066", "#550044",
  "","","","","","",
  "#AAAAAA", //0x5F: Grey 6
  //Brown (0x60 - 0x68)
  "#DDBB99", "#CCAA77", "#774433", "#AA7744", "#993200", "#773222", "#552200", "#331000", "#221000",
  "","","","","","",
  "#999999", //0x6F: Grey 7
  //Yellow (0x70 - 0x78)
  "#FFFFCC", "#FFFF77", "#DDDD22", "#FFFF00", "#FFDD00", "#CCAA00", "#999900", "#887700", "#555500",
  "","","","","","",
  "#888888", //0x7F: Grey 8
  //Blue (0x80 - 0x88)
  "#DDBBFF", "#BB99EE", "#6632CC", "#9955FF", "#6600FF", "#554488", "#440099", "#220066", "#221033",
  "","","","","","",
  "#777777", //0x8F: Grey 9
  //Blue (0x90 - 0x98)
  "#BBBBFF", "#8899FF", "#3332AA", "#3355EE", "#0000FF", "#333288", "#0000AA", "#101066", "#000022",
  "","","","","","",
  "#666666", //0x9F: Grey 10
  //Green (0xA0 - 0xA8)
  "#99EEBB", "#66CD77", "#226610", "#44AA33", "#008833", "#557755", "#225500", "#103222", "#002210",
  "","","","","","",
  "#555555", //0xAF: Grey 11
  //Yellow-Green (0xB0 - 0xB8)
  "#DDFFBB", "#CCFF88", "#88AA55", "#AADD88", "#88FF00", "#AABB99", "#66BB00", "#559900", "#336600",
  "","","","","","",
  "#444444", //0xBF: Grey 12
  //Blue (0xC0 - 0xC8)
  "#BBDDFF", "#77CDFF", "#335599", "#6699FF", "#1077FF", "#4477AA", "#224477", "#002277", "#001044",
  "","","","","","",
  "#333233", //0xCF: Grey 13
  //Cyan (0xD0 - 0xD8)
  "#AAFFFF", "#55FFFF", "#0088BB", "#55BBCC", "#00CDFF", "#4499AA", "#006688", "#004455", "#002233",
  "","","","","","",
  "#222222", //0xDF: Grey 14
  //Cyan (0xE0 - 0xE8)
  "#CCFFEE", "#AAEEDD", "#33CDAA", "#55EEBB", "#00FFCC", "#77AAAA", "#00AA99", "#008877", "#004433",
  "","","","","","",
  "#000000", //0xEF: Grey 15
  //Green (0xF0 - 0xF8)
  "#AAFFAA", "#77FF77", "#66DD44", "#00FF00", "#22DD22", "#55BB55", "#00BB00", "#008800", "#224422",
  "","","","","","",
  "", //0xFF unused
];

/**
 * Parse ACNL color palette (15 color indices)
 * Each byte at 0x58-0x66 is an index into the global ACNL color table
 */
function parseACNLPalette(bytes: Uint8Array): string[] {
  const palette: string[] = [];
  const paletteStart = 0x58; // Palette starts at byte 88

  for (let i = 0; i < 15; i++) {
    const colorIndex = bytes[paletteStart + i];
    const color = ACNL_COLORS[colorIndex] || '#000000';
    palette.push(color);
  }

  return palette;
}

/**
 * Parse ACNL pixel data (32x32 grid, 4 bits per pixel)
 */
function parseACNLPixels(bytes: Uint8Array): number[][] {
  const pixels: number[][] = [];
  const pixelStart = 0x6C; // Pixel data starts at byte 108

  for (let y = 0; y < 32; y++) {
    const row: number[] = [];
    for (let x = 0; x < 32; x++) {
      const byteIndex = pixelStart + (y * 16) + Math.floor(x / 2);
      const byte = bytes[byteIndex];

      // Each byte contains 2 pixels (4 bits each)
      // Low nibble = first pixel (even x), High nibble = second pixel (odd x)
      const colorIndex = (x % 2 === 0) ? (byte & 0x0F) : ((byte >> 4) & 0x0F);
      row.push(colorIndex);
    }
    pixels.push(row);
  }

  return pixels;
}

/**
 * Parse an Animal Crossing pattern file
 */
export function parseACPattern(bytes: Uint8Array, game: 'acnl' | 'acnh' = 'acnl'): ACPattern {
  if (game === 'acnh') {
    throw new Error('ACNH format not yet fully implemented');
  }

  // Validate file size
  if (bytes.length !== 620) {
    throw new Error(`Invalid ACNL file size: ${bytes.length} bytes (expected 620)`);
  }

  // Parse metadata
  const title = decodeUtf16LE(bytes, 0x00, 20).trim();
  const creator = decodeUtf16LE(bytes, 0x2A, 9).trim();
  const town = decodeUtf16LE(bytes, 0x42, 9).trim();

  // Parse colors and pixels
  const palette = parseACNLPalette(bytes);
  const pixels = parseACNLPixels(bytes);

  return {
    title,
    creator,
    town,
    game,
    palette,
    pixels,
    rawBytes: bytes,
  };
}

/**
 * Encode pattern back to binary format
 */
export function encodeACPattern(pattern: ACPattern): Uint8Array {
  // For now, just return the raw bytes if available
  if (pattern.rawBytes) {
    return pattern.rawBytes;
  }

  throw new Error('Pattern encoding not yet fully implemented');
}

/**
 * Convert pattern to base64 for Nostr event
 */
export function patternToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Convert base64 from Nostr event to pattern bytes
 */
export function base64ToPattern(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

/**
 * Render pattern to HTML canvas
 */
export function renderPattern(
  canvas: HTMLCanvasElement,
  pattern: ACPattern,
  scale: number = 8
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // Set canvas size
  canvas.width = 32 * scale;
  canvas.height = 32 * scale;

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw each pixel
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const colorIndex = pattern.pixels[y][x];
      const color = pattern.palette[colorIndex] || '#000000';

      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
}

/**
 * Download pattern as .acnl file
 */
export function downloadPattern(pattern: ACPattern, filename?: string): void {
  const bytes = encodeACPattern(pattern);
  const blob = new Blob([bytes], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `${pattern.title.replace(/[^a-z0-9]/gi, '_')}.acnl`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Read pattern file from File input
 */
export async function readPatternFile(file: File): Promise<ACPattern> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const bytes = new Uint8Array(arrayBuffer);

        // Determine game type from file extension
        const game = file.name.toLowerCase().endsWith('.acnh') ? 'acnh' : 'acnl';

        const pattern = parseACPattern(bytes, game);
        resolve(pattern);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsArrayBuffer(file);
  });
}
