#!/usr/bin/env python3
"""
Generate placeholder PWA icons for Ale Abella Nails.
Run: python3 generate_icons.py
Then replace with your real logo using a tool like:
  https://www.pwabuilder.com/imageGenerator
  https://realfavicongenerator.net
"""
import os, struct, zlib

SIZES = [72, 96, 128, 144, 152, 192, 384, 512]
OUT   = os.path.join(os.path.dirname(__file__), "public", "icons")
os.makedirs(OUT, exist_ok=True)

# Brand colors
BG_COLOR  = (42, 31, 22)       # #2a1f16 — dark brown
ACC_COLOR = (201, 169, 110)     # #c9a96e — gold

def make_png(size):
    """Create a minimal valid PNG: solid BG with a centred gold circle."""
    w = h = size
    pixels = []
    cx = cy = size // 2
    r  = int(size * 0.38)

    for y in range(h):
        row = []
        for x in range(w):
            dist = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if dist <= r:
                row.extend(ACC_COLOR)
            else:
                row.extend(BG_COLOR)
        pixels.append(bytes(row))

    def png_chunk(tag, data):
        crc = zlib.crc32(tag + data) & 0xffffffff
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    # IHDR
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    # IDAT (deflate each scanline with filter byte 0)
    raw = b"".join(b"\x00" + row for row in pixels)
    idat = zlib.compress(raw, 9)

    return (
        b"\x89PNG\r\n\x1a\n"
        + png_chunk(b"IHDR", ihdr)
        + png_chunk(b"IDAT", idat)
        + png_chunk(b"IEND", b"")
    )

for size in SIZES:
    path = os.path.join(OUT, f"icon-{size}x{size}.png")
    with open(path, "wb") as f:
        f.write(make_png(size))
    print(f"  ✓ icon-{size}x{size}.png")

# Also create icon-32x32 for favicon
path32 = os.path.join(OUT, "icon-32x32.png")
with open(path32, "wb") as f:
    f.write(make_png(32))
print("  ✓ icon-32x32.png")

print(f"\nAll icons written to: {OUT}")
print("\nNOTE: These are placeholder icons (dark brown + gold circle).")
print("Replace them with your real logo before going live.")
print("Recommended tool: https://www.pwabuilder.com/imageGenerator")
