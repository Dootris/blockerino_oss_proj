import random
from PIL import Image

N = 64
SCALE = 4


def put(grid, x, y, c):
    grid[y % N][x % N] = c


def base(rng, colors, weights):
    return [[rng.choices(colors, weights)[0] for _ in range(N)] for _ in range(N)]


def blob(grid, rng, cx, cy, r, c):
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r + rng.randint(-1, 1):
                put(grid, cx + dx, cy + dy, c)


def stone(grid, rng, cx, cy, w, h, body, light, dark):
    for dy in range(h):
        for dx in range(w):
            corner = (dx in (0, w - 1)) and (dy in (0, h - 1))
            if corner:
                continue
            c = body
            if dy == 0 or dx == 0:
                c = light
            if dy == h - 1 or dx == w - 1:
                c = dark
            put(grid, cx + dx, cy + dy, c)


def crack(grid, rng, x, y, length, c):
    for _ in range(length):
        put(grid, x, y, c)
        x += rng.choice([-1, 0, 1])
        y += 1


def dirt(rng):
    g = base(rng, [(92, 60, 36), (84, 54, 32), (100, 66, 40)], [5, 3, 2])
    for _ in range(18):
        blob(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(1, 3), (74, 47, 28))
    for _ in range(14):
        stone(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(2, 4), rng.randint(2, 3), (120, 104, 88), (146, 130, 112), (86, 74, 62))
    for _ in range(6):
        crack(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(4, 9), (60, 38, 22))
    return g


def rock(rng):
    g = base(rng, [(82, 82, 90), (74, 74, 82), (90, 90, 98)], [5, 3, 2])
    for _ in range(10):
        stone(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(5, 9), rng.randint(4, 7), (100, 100, 108), (122, 122, 130), (62, 62, 70))
    for _ in range(10):
        crack(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(5, 12), (48, 48, 56))
    for _ in range(8):
        put(g, rng.randrange(N), rng.randrange(N), (196, 160, 60))
    return g


def cave(rng):
    g = base(rng, [(34, 38, 62), (30, 33, 56), (40, 44, 70)], [5, 3, 2])
    for _ in range(9):
        blob(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(3, 6), (18, 20, 36))
    for _ in range(8):
        stone(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(3, 6), rng.randint(3, 5), (52, 58, 90), (70, 78, 116), (26, 28, 48))
    for _ in range(12):
        x, y = rng.randrange(N), rng.randrange(N)
        put(g, x, y, (120, 200, 210))
        put(g, x + 1, y, (60, 120, 140))
        put(g, x, y + 1, (60, 120, 140))
    return g


def lava(rng):
    g = base(rng, [(56, 26, 20), (48, 22, 18), (64, 30, 22)], [5, 3, 2])
    for _ in range(8):
        stone(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(4, 8), rng.randint(3, 6), (72, 36, 28), (92, 46, 34), (34, 16, 12))
    for _ in range(7):
        x, y = rng.randrange(N), rng.randrange(N)
        for _ in range(rng.randint(10, 22)):
            put(g, x, y, (240, 110, 30))
            put(g, x + 1, y, (200, 60, 20))
            if rng.random() < 0.3:
                put(g, x, y, (255, 200, 80))
            x += rng.choice([-1, 0, 1])
            y += 1
    for _ in range(5):
        blob(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(1, 2), (255, 170, 50))
    return g


def crystal(rng):
    g = base(rng, [(44, 26, 62), (38, 22, 56), (52, 30, 72)], [5, 3, 2])
    for _ in range(8):
        stone(g, rng, rng.randrange(N), rng.randrange(N), rng.randint(4, 7), rng.randint(3, 5), (62, 38, 86), (80, 52, 108), (28, 16, 40))
    palettes = [((120, 230, 240), (60, 160, 200), (220, 255, 255)), ((240, 120, 220), (170, 60, 170), (255, 210, 250))]
    for _ in range(9):
        x, y = rng.randrange(N), rng.randrange(N)
        body, shade, shine = rng.choice(palettes)
        for k in range(rng.randint(2, 3)):
            h = rng.randint(4, 8)
            ox = x + k * 3
            for dy in range(h):
                half = 0 if dy >= h - 2 else 1
                for dx in range(-half, half + 1):
                    put(g, ox + dx, y - dy, shade if dx > 0 else body)
            put(g, ox - 1, y - 2, shine)
    return g


def save(grid, path):
    img = Image.new("RGB", (N, N))
    for y in range(N):
        for x in range(N):
            img.putpixel((x, y), grid[y][x])
    img.resize((N * SCALE, N * SCALE), Image.NEAREST).save(path)


makers = [dirt, rock, cave, lava, crystal]
for i, make in enumerate(makers):
    save(make(random.Random(i + 7)), f"assets/images/stages/stage{i + 1}.png")
