"""Generate test pattern images for CHROMA projection mapping - optimized version."""
import struct, zlib, math, os

OUTPUT_DIR = "/c/Users/danle/Desktop/projector-mapper/chroma-app/public/test-images"
os.makedirs(OUTPUT_DIR, exist_ok=True)

def create_png(width, height, get_pixel):
    """Create a minimal PNG calling get_pixel(x,y) -> (r,g,b,a) for each coordinate."""
    raw = b""
    prev_scanline = None
    
    for y in range(height):
        scanline = b""
        for x in range(width):
            r, g, b, a = get_pixel(x, y)
            scanline += bytes([r, g, b, a])
        
        # Apply Paeth filter for better compression
        filtered = b"\x04"
        if prev_scanline:
            for i in range(len(scanline)):
                a_val = scanline[i-4] if i >= 4 else 0
                b_val = prev_scanline[i]
                c_val = prev_scanline[i-4] if i >= 4 else 0
                p = a_val + b_val - c_val
                pa = abs(p - a_val)
                pb = abs(p - b_val)
                pc = abs(p - c_val)
                pr = a_val if pa <= pb and pa <= pc else (b_val if pb <= pc else c_val)
                filtered += bytes([(scanline[i] - pr) & 0xFF])
        else:
            filtered += scanline
        
        raw += filtered
        prev_scanline = scanline
    
    def chunk(chunk_type, data):
        c = chunk_type + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)
    
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    compressed = zlib.compress(raw, 9)
    
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", ihdr)
    png += chunk(b"IDAT", compressed)
    png += chunk(b"IEND", b"")
    return png

def clamp(v):
    return max(0, min(255, int(v)))

def save_png(filename, width, height, get_pixel):
    png_data = create_png(width, height, get_pixel)
    with open(filename, "wb") as f:
        f.write(png_data)
    print(f"  Created: {filename} ({width}x{height}, {len(png_data)} bytes)")

# ==============
W, H = 1920, 1080

# 1. SMPTE Color Bars
print("1. SMPTE Color Bars...")
stripes_rgb = [
    (192, 192, 192),  # white
    (192, 192, 0),    # yellow
    (0, 192, 192),    # cyan
    (0, 192, 0),      # green
    (192, 0, 192),    # magenta
    (192, 0, 0),      # red
    (0, 0, 192),      # blue
]

def color_bars_pixel(x, y):
    if y < int(H * 0.75):
        si = min(int(x / W * len(stripes_rgb)), len(stripes_rgb) - 1)
        r, g, b = stripes_rgb[si]
        if (x % 40 < 1) or (y % 40 < 1):
            return (clamp(r + 40), clamp(g + 40), clamp(b + 40), 255)
        return (r, g, b, 255)
    elif y < int(H * 0.79):
        return (255, 255, 255, 255)
    else:
        return (0, 0, 0, 255)

save_png(os.path.join(OUTPUT_DIR, "color-bars.png"), W, H, color_bars_pixel)
print("  OK")

# 2. Grid Pattern
print("2. Grid Pattern...")
cx, cy = W // 2, H // 2

def grid_pixel(x, y):
    if abs(x - cx) < 4 or abs(y - cy) < 4:
        return (255, 255, 255, 255)
    if (x - cx)**2 + (y - cy)**2 < 100:
        return (255, 50, 50, 255)
    if (x % 480 < 3) or (y % 480 < 3):
        return (129, 140, 248, 255)
    if (x % 80 < 2) or (y % 80 < 2):
        return (99, 102, 241, 200)
    if (x % 40 < 1) or (y % 40 < 1):
        return (30, 30, 50, 255)
    for hx, hy in [(60, 60), (W-60, 60), (W-60, H-60), (60, H-60)]:
        if abs(x - hx) < 21 and abs(y - hy) < 21:
            if abs(x - hx) < 2 or abs(y - hy) < 2:
                return (255, 255, 255, 255)
    return (10, 10, 14, 255)

save_png(os.path.join(OUTPUT_DIR, "grid.png"), W, H, grid_pixel)
print("  OK")

# 3. CHROMA Identity
print("3. CHROMA Identity...")

def identity_pixel(x, y):
    t = y / H
    r = clamp(8 + t * 12)
    g = clamp(8 + t * 10)
    b = clamp(14 + t * 20)
    if x < 4 or x >= W - 4 or y < 4 or y >= H - 4:
        return (99, 102, 241, 255)
    if x < 8 or x >= W - 8 or y < 8 or y >= H - 8:
        return (30, 30, 50, 255)
    for cx2, cy2 in [(8, 8), (W-8, 8), (W-8, H-8), (8, H-8)]:
        if abs(x - cx2) + abs(y - cy2) < 60:
            return (99, 102, 241, 255)
    return (r, g, b, 255)

save_png(os.path.join(OUTPUT_DIR, "chroma-identity.png"), W, H, identity_pixel)
print("  OK")

# 4. Test Card
print("4. Test Card...")
circles = [
    (W//4, H//3, 120, (99, 102, 241)),
    (W//2, H//3, 100, (34, 197, 94)),
    (3*W//4, H//3, 110, (239, 68, 68)),
    (W//3, 2*H//3, 90, (245, 158, 11)),
    (2*W//3, 2*H//3, 95, (168, 85, 247)),
]

def test_card_pixel(x, y):
    r, g, b = 20, 20, 30
    for cx2, cy2, rad, (cr, cg, cb) in circles:
        dx, dy = x - cx2, y - cy2
        dist = math.sqrt(dx*dx + dy*dy)
        if dist < rad:
            alpha = 1.0 if dist < rad - 2 else max(0, 1.0 - (dist - (rad-2)) / 3)
            r = clamp(r + cr * alpha)
            g = clamp(g + cg * alpha)
            b = clamp(b + cb * alpha)
    for rx, ry, rw, rh in [(W//2 - 200, 50, 400, 80), (W//2 - 300, H-160, 600, 80)]:
        if rx <= x < rx + rw and ry <= y < ry + rh:
            if x == rx or x == rx+rw-1 or y == ry or y == ry+rh-1:
                return (99, 102, 241, 255)
            return (40, 40, 60, 255)
    return (r, g, b, 255)

save_png(os.path.join(OUTPUT_DIR, "test-card.png"), W, H, test_card_pixel)
print("  OK")

# 5. Focus/alignment pattern
print("5. Focus Pattern...")
cx2, cy2 = W//2, H//2

def focus_pixel(x, y):
    d = math.sqrt((x-cx2)**2 + (y-cy2)**2)
    if int(d) % 40 < 2:
        return (255, 255, 255, 255)
    if abs(x - cx2) < 3 or abs(y - cy2) < 3:
        return (255, 255, 255, 255)
    for hx, hy in [(100, 100), (W-100, 100), (100, H-100), (W-100, H-100)]:
        if abs(x - hx) < 2 and abs(y - hy) < 31:
            return (255, 255, 255, 255)
        if abs(y - hy) < 2 and abs(x - hx) < 31:
            return (255, 255, 255, 255)
    for qx, qy in [(W//4, H//4), (3*W//4, H//4), (W//4, 3*H//4), (3*W//4, 3*H//4)]:
        if abs(x - qx) < 2 and abs(y - qy) < 16:
            return (99, 102, 241, 255)
        if abs(y - qy) < 2 and abs(x - qx) < 16:
            return (99, 102, 241, 255)
    return (20, 20, 30, 255)

save_png(os.path.join(OUTPUT_DIR, "focus-pattern.png"), W, H, focus_pixel)
print("  OK")

print("\nAll 5 test images generated successfully!")
