#!/usr/bin/env python3
"""Génère les quelques icônes PNG 96x96 manquantes (même style trait arrondi que les autres).
Usage : python3 scripts/generate_icons.py   (nécessite Pillow + scipy)"""
import os
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "icons")
S, K = 96, 4          # taille finale, facteur de sur-échantillonnage
COL = (94, 73, 129, 255)
W = 7 * K             # épaisseur du trait

def canvas():
    img = Image.new("RGBA", (S * K, S * K), (0, 0, 0, 0))
    return img, ImageDraw.Draw(img)

def line(d, pts):
    d.line([(x * K, y * K) for x, y in pts], fill=COL, width=W, joint="curve")
    for x, y in (pts[0], pts[-1]):
        r = W / 2
        d.ellipse((x * K - r, y * K - r, x * K + r, y * K + r), fill=COL)

def save(img, name):
    img.resize((S, S), Image.LANCZOS).save(os.path.join(OUT, name + ".png"))

def eye(slash=False):
    img, d = canvas()
    # contour d'œil : deux arcs
    d.arc((8 * K, -6 * K, 88 * K, 74 * K), 20, 160, fill=COL, width=W)   # paupière haute
    d.arc((8 * K, 22 * K, 88 * K, 102 * K), 200, 340, fill=COL, width=W)  # paupière basse
    d.ellipse((36 * K, 36 * K, 60 * K, 60 * K), outline=COL, width=W)
    if slash:
        line(d, [(16, 16), (80, 80)])
    return img

def share():
    img, d = canvas()
    line(d, [(48, 62), (48, 12)]); line(d, [(30, 28), (48, 10), (66, 28)])
    line(d, [(30, 40), (22, 40), (22, 84), (74, 84), (74, 40), (66, 40)])
    return img

def chevron(direction):
    img, d = canvas()
    pts = {"down": [(24, 36), (48, 60), (72, 36)], "up": [(24, 60), (48, 36), (72, 60)]}[direction]
    line(d, pts)
    return img

def users():
    img, d = canvas()
    d.ellipse((26 * K, 12 * K, 62 * K, 48 * K), outline=COL, width=W)
    d.arc((10 * K, 52 * K, 78 * K, 124 * K), 190, 350, fill=COL, width=W)
    d.arc((52 * K, 18 * K, 80 * K, 46 * K), 270, 90, fill=COL, width=W)
    d.arc((60 * K, 54 * K, 92 * K, 100 * K), 280, 355, fill=COL, width=W)
    return img

def filled(name_src, name_dst):
    src = Image.open(os.path.join(OUT, name_src + ".png")).convert("RGBA")
    a = np.array(src)[:, :, 3] > 40
    solid = ndimage.binary_fill_holes(a)
    out = np.zeros((S, S, 4), dtype=np.uint8)
    out[solid] = COL
    out[:, :, 3] = np.where(solid, np.maximum(np.array(src)[:, :, 3], 255), 0)
    Image.fromarray(out).save(os.path.join(OUT, name_dst + ".png"))

def bowl():
    img, d = canvas()
    d.arc((10 * K, 14 * K, 86 * K, 90 * K), 0, 180, fill=COL, width=W)
    line(d, [(10, 52), (86, 52)])
    line(d, [(36, 84), (60, 84)])
    for x in (34, 48, 62):
        d.arc((x * K - 6 * K, 14 * K, x * K + 6 * K, 40 * K), 270, 90, fill=COL, width=W // 2 + 2)
    return img

def cup():
    img, d = canvas()
    d.polygon([(26 * K, 24 * K), (70 * K, 24 * K), (63 * K, 84 * K), (33 * K, 84 * K)], outline=COL, width=W)
    line(d, [(22, 24), (74, 24)]); line(d, [(58, 24), (66, 6)])
    return img

def cupcake():
    img, d = canvas()
    d.polygon([(22 * K, 52 * K), (74 * K, 52 * K), (64 * K, 86 * K), (32 * K, 86 * K)], outline=COL, width=W)
    d.arc((16 * K, 22 * K, 80 * K, 70 * K), 180, 360, fill=COL, width=W)
    line(d, [(16, 46), (80, 46)])
    d.ellipse((42 * K, 8 * K, 54 * K, 20 * K), outline=COL, width=W // 2 + 2)
    return img

def coins():
    img, d = canvas()
    d.ellipse((14 * K, 14 * K, 62 * K, 62 * K), outline=COL, width=W)
    d.ellipse((38 * K, 36 * K, 86 * K, 84 * K), outline=COL, width=W)
    line(d, [(38, 28), (38, 48)])
    return img

def leaf():
    img, d = canvas()
    d.polygon([(18 * K, 74 * K), (22 * K, 30 * K), (60 * K, 12 * K), (84 * K, 14 * K), (82 * K, 46 * K), (50 * K, 80 * K)], outline=COL, width=W)
    line(d, [(18, 82), (56, 44)])
    return img

if __name__ == "__main__":
    save(bowl(), "bowl"); save(cup(), "cup"); save(cupcake(), "cupcake"); save(coins(), "coins"); save(leaf(), "leaf")
    save(eye(), "eye"); save(eye(True), "eye-off"); save(share(), "share")
    save(chevron("down"), "chevron-down"); save(chevron("up"), "chevron-up"); save(users(), "users")
    filled("heart", "heart-filled"); filled("star", "star-filled")
    print("ok")
