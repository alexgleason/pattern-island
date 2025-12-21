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

/**
 * Parse ACNL color palette (15 colors, 3 bytes each RGB)
 */
function parseACNLPalette(bytes: Uint8Array): string[] {
  const palette: string[] = [];
  const paletteStart = 0x58; // Palette starts at byte 88
  
  for (let i = 0; i < 15; i++) {
    const offset = paletteStart + (i * 3);
    const r = bytes[offset];
    const g = bytes[offset + 1];
    const b = bytes[offset + 2];
    
    // Convert to hex color
    const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    palette.push(hex);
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
