# -*- coding: utf-8 -*-
"""Generuje spolszczone mapy biblijne (JPG) do public/pomoce/mapy/.

Uruchomienie (z katalogu repozytorium):  python tools/buduj_mapy.py
Dane brzegów: Natural Earth (domena publiczna) przez world-atlas, tools/mapy_dane/land-50m.json.
Czcionka: EB Garamond (SIL OFL), tools/mapy_dane/EBG-*.ttf.
Wymaga: matplotlib, numpy, scipy.
"""
import json, math, os, sys
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Polygon, Rectangle, FancyBboxPatch
import matplotlib.patheffects as pe
from scipy.ndimage import gaussian_filter

HERE = os.path.dirname(os.path.abspath(__file__))
DANE = os.path.join(HERE, "mapy_dane")
OUT = os.path.join(HERE, "..", "public", "pomoce", "mapy")
if len(sys.argv) > 1 and sys.argv[1] == "--podglad":
    OUT = os.path.join(HERE, "podglad")
os.makedirs(OUT, exist_ok=True)

for n in ("R", "I", "B"):
    fm.fontManager.addfont(os.path.join(DANE, f"EBG-{n}.ttf"))
FAM = "EB Garamond"
plt.rcParams["font.family"] = FAM

# ---------- kolory ----------
PAPER = "#f1e6c8"
SEA1, SEA2 = "#a9cde0", "#86b5cf"
LAND = "#e6d6a6"
LAND_GREEN = "#c9cf94"
LAND_DRY = "#e3cf98"
COAST = "#7c9fb3"
INK = "#3a2a1a"
ROUTE = "#a23a17"
ROUTE2 = "#2b5d86"
RIVER = "#5b97b8"

# ---------- dane brzegów ----------
def load_land():
    topo = json.load(open(os.path.join(DANE, "land-50m.json"), encoding="utf8"))
    sc, tr = topo["transform"]["scale"], topo["transform"]["translate"]
    arcs = []
    for a in topo["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in a:
            x += dx; y += dy
            pts.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
        arcs.append(pts)

    def ring(idx):
        pts = []
        for i in idx:
            seg = arcs[i] if i >= 0 else arcs[~i][::-1]
            pts.extend(seg if not pts else seg[1:])
        return np.array(pts)

    rings = []
    obj = topo["objects"]["land"]
    geoms = obj["geometries"] if obj["type"] == "GeometryCollection" else [obj]
    for g in geoms:
        polys = g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]
        for poly in polys:
            rings.append([ring(r) for r in poly])  # [zewnętrzny, dziury...]
    return rings

LAND_RINGS = load_land()

def my(lat):
    lat = np.clip(lat, -80, 80)
    return np.degrees(np.log(np.tan(np.pi / 4 + np.radians(lat) / 2)))

def P(lon, lat):
    return lon, float(my(lat))

def inv_my(y):
    return np.degrees(2 * np.arctan(np.exp(np.radians(y))) - np.pi / 2)


# ---------- rysowanie podkładu ----------
def draw_base(ax, ext, seed=3, fine=True):
    """ext = (lon0, lon1, lat0, lat1)"""
    lon0, lon1, lat0, lat1 = ext
    x0, x1, y0, y1 = lon0, lon1, float(my(lat0)), float(my(lat1))
    ax.set_xlim(x0, x1); ax.set_ylim(y0, y1)
    ax.set_aspect("equal"); ax.axis("off")
    # morze: gradient
    g = np.linspace(0, 1, 256)[:, None] * np.ones((1, 4))
    from matplotlib.colors import LinearSegmentedColormap
    cm = LinearSegmentedColormap.from_list("sea", [SEA1, SEA2])
    ax.imshow(g, extent=(x0, x1, y0, y1), origin="upper", cmap=cm, aspect="auto", zorder=0, interpolation="bilinear")
    # ląd
    pad = 3
    polys = []
    for rg in LAND_RINGS:
        o = rg[0]
        if o[:, 0].max() < lon0 - pad or o[:, 0].min() > lon1 + pad or o[:, 1].max() < lat0 - pad or o[:, 1].min() > lat1 + pad:
            continue
        polys.append(rg)
    # poświata przy brzegu
    for rg in polys:
        o = rg[0]; xy = np.c_[o[:, 0], my(o[:, 1])]
        for w, a in ((14, .10), (8, .14), (4, .2)):
            ax.plot(xy[:, 0], xy[:, 1], color="#d9ecf5", lw=w * (ax.figure.get_figwidth() / 16), alpha=a, zorder=1, solid_joinstyle="round")
    # tekstura ziemi: pole „zieleni” + szum, przycięte do lądu
    W, H = 900, int(900 * (y1 - y0) / (x1 - x0))
    rng = np.random.default_rng(seed)
    n1 = gaussian_filter(rng.standard_normal((H, W)), 28); n1 /= np.abs(n1).max()
    n2 = gaussian_filter(rng.standard_normal((H, W)), 6); n2 /= np.abs(n2).max()
    xs = np.linspace(x0, x1, W)[None, :] * np.ones((H, 1))
    ys = inv_my(np.linspace(y1, y0, H))[:, None] * np.ones((1, W))
    green = np.zeros((H, W))
    for (cx, cy, rx, ry, a) in GREEN_SPOTS:
        green += a * np.exp(-(((xs - cx) / rx) ** 2 + ((ys - cy) / ry) ** 2))
    green = np.clip(green + 0.10 * n1, 0, 1)
    from matplotlib.colors import to_rgb
    cd, cg = np.array(to_rgb(LAND_DRY)), np.array(to_rgb(LAND_GREEN))
    img = cd[None, None, :] * (1 - green[..., None]) + cg[None, None, :] * green[..., None]
    img = img * (1 + 0.035 * n2[..., None] + 0.03 * n1[..., None])
    img = np.clip(img, 0, 1)
    im = ax.imshow(img, extent=(x0, x1, y0, y1), origin="upper", aspect="auto", zorder=2, interpolation="bilinear")
    # maska lądu
    from matplotlib.path import Path
    from matplotlib.patches import PathPatch
    verts, codes = [], []
    for rg in polys:
        for r in rg:
            xy = np.c_[r[:, 0], my(r[:, 1])]
            verts.extend(xy.tolist()); codes.extend([Path.MOVETO] + [Path.LINETO] * (len(xy) - 2) + [Path.CLOSEPOLY])
    if verts:
        mp = Path(np.array(verts), codes)
        patch = PathPatch(mp, facecolor="none", edgecolor="none", transform=ax.transData)
        ax.add_patch(patch)
        im.set_clip_path(patch)
        ax.add_patch(PathPatch(mp, facecolor="none", edgecolor=COAST, lw=0.9 * ax.figure.get_figwidth() / 16, zorder=3))


GREEN_SPOTS = []  # ustawiane per mapa: (lon, lat, rx, ry, siła)

def river(ax, pts, lw=1.6, color=RIVER, z=4):
    pts = np.array(pts, float)
    xy = np.c_[pts[:, 0], my(pts[:, 1])]
    xy = catmull(xy, 12)
    s = ax.figure.get_figwidth() / 16
    ax.plot(xy[:, 0], xy[:, 1], color="#e9f3f7", lw=(lw + 1.6) * s, zorder=z, solid_capstyle="round", alpha=.7)
    ax.plot(xy[:, 0], xy[:, 1], color=color, lw=lw * s, zorder=z + .1, solid_capstyle="round")

def lake(ax, pts, color="#8fbdd6"):
    xy = np.c_[[p[0] for p in pts], [float(my(p[1])) for p in pts]]
    xy = catmull(xy, 8, closed=True)
    ax.add_patch(Polygon(xy, closed=True, facecolor=color, edgecolor=COAST, lw=.8, zorder=4))

def catmull(xy, n=10, closed=False):
    xy = np.asarray(xy, float)
    if len(xy) < 3:
        return xy
    if closed:
        p = np.vstack([xy[-1], xy, xy[:2]])
    else:
        p = np.vstack([2 * xy[0] - xy[1], xy, 2 * xy[-1] - xy[-2]])
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(p[-2])
    return np.array(out)


def mountains(ax, pts, size=1.0, color="#8a6d4b"):
    s = ax.figure.get_figwidth() / 16
    for lon, lat in pts:
        ax.plot([lon], [my(lat)], marker="^", ms=7 * size * s, mfc="#b79a6b", mec="#6f573a", mew=.7 * s, zorder=5, ls="none")


def halo(w=3, c=PAPER):
    return [pe.withStroke(linewidth=w, foreground=c, alpha=.85)]


def label(ax, text, lon, lat, kind="city", dx=0, dy=0, ha="left", size=None, rot=0, spacing=False):
    s = ax.figure.get_figwidth() / 16
    x, y = lon, float(my(lat))
    if kind == "city":
        ax.plot([x], [y], marker="o", ms=4.6 * s, mfc="#2b2118", mec="#f6efd8", mew=.8 * s, zorder=7, ls="none")
        ax.annotate(text, (x, y), xytext=(dx, dy), textcoords="offset points", ha=ha, va="center",
                    fontsize=(size or 12.5) * s, color=INK, zorder=8, path_effects=halo(3.2 * s))
    elif kind == "star":
        ax.plot([x], [y], marker="*", ms=9 * s, mfc="#2b2118", mec="#f6efd8", mew=.6 * s, zorder=7, ls="none")
        ax.annotate(text, (x, y), xytext=(dx, dy), textcoords="offset points", ha=ha, va="center",
                    fontsize=(size or 12.5) * s, color=INK, zorder=8, path_effects=halo(3.2 * s))
    elif kind == "place":  # miejsce bez kropki (np. region mniejszy)
        ax.annotate(text, (x, y), xytext=(dx, dy), textcoords="offset points", ha=ha, va="center",
                    fontsize=(size or 12) * s, color=INK, style="italic", zorder=8, path_effects=halo(3 * s))
    elif kind == "region":
        t = "  ".join(text) if spacing else text
        ax.text(x, y, t, ha="center", va="center", fontsize=(size or 17) * s, color="#5a4631", alpha=.82,
                fontweight="bold", rotation=rot, zorder=6, path_effects=halo(3 * s, "#efe3c0"))
    elif kind == "sea":
        ax.text(x, y, text, ha="center", va="center", fontsize=(size or 19) * s, color="#2c5f86", style="italic",
                rotation=rot, zorder=6, alpha=.9)
    elif kind == "river":
        ax.text(x, y, text, ha=ha, va="center", fontsize=(size or 11.5) * s, color="#2f6a8e", style="italic",
                rotation=rot, zorder=6, path_effects=halo(2.6 * s, "#efe6c9"))
    elif kind == "mount":
        ax.annotate(text, (x, y), xytext=(dx, dy), textcoords="offset points", ha=ha, va="center",
                    fontsize=(size or 11.5) * s, color="#5b4328", style="italic", zorder=8, path_effects=halo(3 * s))


def route(ax, pts, color=ROUTE, lw=3.4, dashed=False, arrows=True, z=6, smooth=True, arrow_every=1, arrow_pos=0.5):
    """pts = [(lon,lat),...] -> trasa z grotami kierunku."""
    s = ax.figure.get_figwidth() / 16
    xy = np.c_[[p[0] for p in pts], [float(my(p[1])) for p in pts]]
    line = catmull(xy, 14) if (smooth and len(xy) > 2) else xy
    ls = (0, (2.2, 1.6)) if dashed else "-"
    ax.plot(line[:, 0], line[:, 1], color="#f7efd6", lw=(lw + 2.4) * s, zorder=z, solid_capstyle="round", alpha=.85)
    ax.plot(line[:, 0], line[:, 1], color=color, lw=lw * s, zorder=z + .1, ls=ls, solid_capstyle="round")
    if arrows:
        d = np.r_[0, np.cumsum(np.hypot(np.diff(line[:, 0]), np.diff(line[:, 1])))]
        total = d[-1]
        k = int(arrow_every)
        for frac in ([arrow_pos] if k == 1 else np.linspace(.15, .85, k)):
            t = total * frac
            i = min(np.searchsorted(d, t), len(d) - 1)
            i0 = max(i - 1, 0)
            ax.annotate("", xy=(line[i, 0], line[i, 1]), xytext=(line[i0, 0], line[i0, 1]),
                        arrowprops=dict(arrowstyle="-|>,head_width=0.34,head_length=0.7", color=color, lw=0, shrinkA=0, shrinkB=0,
                                        mutation_scale=22 * s, fc=color, ec="#f7efd6"), zorder=z + .3)


def num_badge(ax, lon, lat, n, color=ROUTE, dx=0, dy=0):
    s = ax.figure.get_figwidth() / 16
    ax.annotate(str(n), (lon, float(my(lat))), xytext=(dx, dy), textcoords="offset points", ha="center", va="center",
                fontsize=11 * s, fontweight="bold", color="white", zorder=9,
                bbox=dict(boxstyle="circle,pad=0.22", fc=color, ec="#f7efd6", lw=1.2 * s))


# ---------- ramka, tytuł, kompas, skala, legenda ----------
def frame(fig):
    fig.patch.set_facecolor(PAPER)
    ax = fig.add_axes([0, 0, 1, 1], zorder=20); ax.axis("off"); ax.set_xlim(0, 1); ax.set_ylim(0, 1)
    ax.add_patch(Rectangle((0.004, 0.006), 0.992, 0.988, fill=False, ec="#5b4328", lw=2.6 * fig.get_figwidth() / 16))
    ax.add_patch(Rectangle((0.0105, 0.0135), 0.979, 0.973, fill=False, ec="#5b4328", lw=.9 * fig.get_figwidth() / 16))
    return ax


def cartouche(fig, x, y, w, h, title, sub, fs=30):
    """x,y = lewy dolny róg w ułamkach figury"""
    s = fig.get_figwidth() / 16
    ax = fig.add_axes([0, 0, 1, 1], zorder=21); ax.axis("off"); ax.set_xlim(0, 1); ax.set_ylim(0, 1)
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=0.006", fc="#f7eed2", ec="#5b4328", lw=2.4 * s, zorder=1))
    ax.add_patch(FancyBboxPatch((x + .005, y + .008), w - .01, h - .016, boxstyle="round,pad=0,rounding_size=0.004", fc="none", ec="#8a6d4b", lw=1.0 * s, zorder=2))
    ax.text(x + w / 2, y + h * .62, title, ha="center", va="center", fontsize=fs * s, fontweight="bold", color=INK, zorder=3)
    ax.text(x + w / 2, y + h * .24, sub, ha="center", va="center", fontsize=(fs * .47) * s, color="#4a3a28", zorder=3)


def compass(fig, cx, cy, r):
    """cx,cy w ułamkach; r - promień w ułamku wysokości."""
    s = fig.get_figwidth() / 16
    ax = fig.add_axes([0, 0, 1, 1], zorder=21); ax.axis("off")
    ax.set_xlim(0, fig.get_figwidth()); ax.set_ylim(0, fig.get_figheight()); ax.set_aspect("auto")
    X, Y, R = cx * fig.get_figwidth(), cy * fig.get_figheight(), r * fig.get_figheight()
    ax.add_patch(plt.Circle((X, Y), R * 1.02, fc="#f7eed2", ec="#5b4328", lw=1.6 * s, alpha=.95))
    ax.add_patch(plt.Circle((X, Y), R * .86, fc="none", ec="#8a6d4b", lw=.8 * s))
    for ang, ln, dark in [(0, .96, 1), (90, .96, 1), (180, .96, 1), (270, .96, 1), (45, .62, 0), (135, .62, 0), (225, .62, 0), (315, .62, 0)]:
        a = math.radians(ang)
        tip = (X + R * ln * math.sin(a), Y + R * ln * math.cos(a))
        w = R * (.13 if dark else .09)
        l = (X + w * math.cos(a), Y - w * math.sin(a)); rr = (X - w * math.cos(a), Y + w * math.sin(a))
        ax.add_patch(Polygon([tip, l, (X, Y)], fc="#3a2a1a" if dark else "#8a6d4b", ec="#2b2118", lw=.5 * s))
        ax.add_patch(Polygon([tip, rr, (X, Y)], fc="#f1e6c8", ec="#2b2118", lw=.5 * s))
    ax.text(X, Y + R * 1.2, "N", ha="center", va="bottom", fontsize=15 * s, fontweight="bold", color=INK)
    ax.text(X, Y - R * 1.2, "S", ha="center", va="top", fontsize=12 * s, color=INK)
    ax.text(X + R * 1.2, Y, "E", ha="left", va="center", fontsize=12 * s, color=INK)
    ax.text(X - R * 1.2, Y, "W", ha="right", va="center", fontsize=12 * s, color=INK)


def scalebar(fig, ax_map, ext, x_frac, y_frac, km_list=(0, 100, 200, 300)):
    s = fig.get_figwidth() / 16
    lon0, lon1, lat0, lat1 = ext
    latc = (lat0 + lat1) / 2
    km_per_deg = 111.32 * math.cos(math.radians(latc))
    ax = fig.add_axes([0, 0, 1, 1], zorder=21); ax.axis("off"); ax.set_xlim(0, 1); ax.set_ylim(0, 1)
    bbox = ax_map.get_position()
    width_deg = lon1 - lon0
    frac_per_km = (bbox.width / width_deg) / km_per_deg
    for i in range(len(km_list) - 1):
        xa = x_frac + km_list[i] * frac_per_km; xb = x_frac + km_list[i + 1] * frac_per_km
        ax.add_patch(Rectangle((xa, y_frac), xb - xa, .008, fc=("#3a2a1a" if i % 2 == 0 else "#f7eed2"), ec="#3a2a1a", lw=.9 * s))
    for k in km_list:
        ax.text(x_frac + k * frac_per_km, y_frac + .016, f"{k}", ha="center", va="bottom", fontsize=10.5 * s, color=INK,
                path_effects=halo(2.5 * s))
    ax.text(x_frac + km_list[-1] * frac_per_km + .008, y_frac + .004, "km", ha="left", va="center", fontsize=10.5 * s, color=INK, path_effects=halo(2.5 * s))


def legend(fig, x, y, w, items, title="LEGENDA"):
    s = fig.get_figwidth() / 16
    ax = fig.add_axes([0, 0, 1, 1], zorder=21); ax.axis("off"); ax.set_xlim(0, 1); ax.set_ylim(0, 1)
    rowh = .033
    h = .05 + rowh * len(items)
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=0.005", fc="#f7eed2", ec="#5b4328", lw=1.8 * s))
    ax.text(x + w / 2, y + h - .026, title, ha="center", va="center", fontsize=13 * s, fontweight="bold", color=INK)
    for i, (kind, txt, col) in enumerate(items):
        yy = y + h - .062 - i * rowh
        x0 = x + .012
        if kind == "route":
            ax.plot([x0, x0 + .03], [yy, yy], color=col, lw=3.2 * s, solid_capstyle="round")
        elif kind == "dash":
            ax.plot([x0, x0 + .03], [yy, yy], color=col, lw=3.2 * s, ls=(0, (2.2, 1.6)))
        elif kind == "dot":
            ax.plot([x0 + .015], [yy], marker="o", ms=5 * s, mfc="#2b2118", mec="#f6efd8", ls="none")
        elif kind == "star":
            ax.plot([x0 + .015], [yy], marker="*", ms=9 * s, mfc="#2b2118", mec="#f6efd8", ls="none")
        elif kind == "mount":
            ax.plot([x0 + .015], [yy], marker="^", ms=7 * s, mfc="#b79a6b", mec="#6f573a", ls="none")
        elif kind == "river":
            ax.plot([x0, x0 + .03], [yy, yy], color=RIVER, lw=2 * s)
        elif kind == "num":
            ax.text(x0 + .015, yy, txt[0], ha="center", va="center", fontsize=9 * s, color="white", fontweight="bold",
                    bbox=dict(boxstyle="circle,pad=0.2", fc=ROUTE, ec="#f7efd6"))
            txt = txt[1:]
        ax.text(x0 + .042, yy, txt, ha="left", va="center", fontsize=12 * s, color=INK)
    return h


def new_map(ext, size=(16, 9), seed=1):
    fig = plt.figure(figsize=size, dpi=100)
    fig.patch.set_facecolor(PAPER)
    m = 0.022
    ax = fig.add_axes([m * 9 / 16 * 1.0, m, 1 - 2 * m * 9 / 16, 1 - 2 * m])
    # dopasuj zakres, żeby mapa wypełniła ramkę
    lon0, lon1, lat0, lat1 = ext
    bb = ax.get_position()
    aspect = (bb.width * size[0]) / (bb.height * size[1])
    cy0, cy1 = float(my(lat0)), float(my(lat1))
    cx0, cx1 = lon0, lon1
    need_h = (cx1 - cx0) / aspect
    if need_h < (cy1 - cy0):          # zakres szerokości geogr. jest ograniczający -> poszerz długość
        need_w = (cy1 - cy0) * aspect
        cxc = (cx0 + cx1) / 2
        cx0, cx1 = cxc - need_w / 2, cxc + need_w / 2
        need_h = cy1 - cy0
    cyc = (cy0 + cy1) / 2
    cy0, cy1 = cyc - need_h / 2, cyc + need_h / 2
    ext2 = (cx0, cx1, float(inv_my(cy0)), float(inv_my(cy1)))
    draw_base(ax, ext2, seed=seed)
    return fig, ax, ext2


def save(fig, name):
    path = os.path.join(OUT, name)
    fig.savefig(path, dpi=100, facecolor=fig.get_facecolor(), pil_kwargs={"quality": 88, "optimize": True})
    plt.close(fig)
    print("zapisano", path, os.path.getsize(path) // 1024, "KB")


# =====================================================================
#  MAPA 1: Wędrówka Abrahama
# =====================================================================
def mapa_abraham():
    global GREEN_SPOTS
    GREEN_SPOTS = [
        (31.3, 30.8, 1.2, 0.7, .85), (31.0, 28.5, .35, 1.8, .6), (32.7, 26.0, .3, 1.2, .5),     # Nil, delta
        (38.5, 35.5, 2.2, 1.0, .6), (41.5, 35.3, 2.4, .9, .55), (44.0, 33.0, 2.3, 1.1, .7),    # Półksiężyc Żyznośc
        (45.8, 31.2, 1.7, .8, .65), (36.0, 32.8, 1.2, 1.5, .55), (36.5, 36.8, 2.0, .8, .5),
    ]
    EXT = (28.0, 51.0, 27.0, 37.5)
    fig, ax, ext = new_map(EXT, seed=11)
    fr = frame(fig)
    # rzeki
    river(ax, [(38.5, 38.7), (38.4, 37.3), (38.1, 36.5), (38.5, 35.85), (39.4, 35.5), (40.15, 35.3), (41.0, 34.5), (42.1, 34.2), (42.85, 33.65), (43.8, 33.1), (44.35, 32.3), (45.0, 31.6), (46.1, 31.0), (47.1, 30.85), (47.45, 30.95)], 2.2)
    river(ax, [(41.2, 37.95), (42.4, 37.3), (43.1, 36.35), (43.5, 35.5), (44.0, 34.4), (44.4, 33.3), (45.1, 32.6), (46.0, 32.1), (47.0, 31.3), (47.45, 30.95)], 1.9)
    river(ax, [(47.45, 30.95), (48.0, 30.5), (48.5, 30.0)], 2.2)
    river(ax, [(32.6, 25.6), (32.7, 26.3), (31.9, 27.0), (31.2, 27.2), (30.75, 28.1), (31.1, 29.05), (31.2, 30.15)], 2.3)
    river(ax, [(31.2, 30.15), (30.7, 30.8), (30.35, 31.45)], 1.5)
    river(ax, [(31.2, 30.15), (31.6, 30.8), (31.85, 31.45)], 1.5)
    # morze Martwe i Genezaret (skala mała, lecz widoczne)
    lake(ax, [(35.42, 31.75), (35.5, 31.8), (35.56, 31.5), (35.5, 31.15), (35.42, 31.0), (35.38, 31.3)])
    lake(ax, [(35.54, 32.88), (35.64, 32.85), (35.62, 32.7), (35.52, 32.73)])
    river(ax, [(35.57, 32.7), (35.55, 32.3), (35.52, 31.95), (35.5, 31.78)], 1.3)

    # góry
    mountains(ax, [(33.95, 28.5), (34.1, 28.65), (33.8, 28.4)], 1.1)
    mountains(ax, [(35.7, 34.1), (35.95, 34.3), (36.1, 34.6)], 1.0)
    mountains(ax, [(36.28, 33.4)], .0)
    mountains(ax, [(44.3, 39.7)], 1.2)
    mountains(ax, [(37.0, 37.3), (38.2, 37.5), (39.5, 37.9), (40.8, 38.2)], .9)
    mountains(ax, [(46.8, 35.5), (47.6, 34.6), (48.5, 33.6), (49.3, 32.7)], 1.0)

    # morza i krainy
    label(ax, "Morze Śródziemne", 31.5, 33.6, "sea", rot=0, size=22)
    label(ax, "Morze Czerwone", 35.2, 26.4, "sea", rot=-48, size=14)
    label(ax, "Zatoka Perska", 50.3, 29.6, "sea", rot=-55, size=14)
    label(ax, "Morze Kaspijskie", 50.4, 36.9, "sea", rot=-70, size=12)
    label(ax, "Morze Czarne", 33.0, 38.6, "sea", size=1)
    label(ax, "MEZOPOTAMIA", 42.6, 35.7, "region", rot=0, size=20, spacing=True)
    label(ax, "SZINEAR", 45.0, 32.6, "region", rot=-28, size=13)
    label(ax, "ARAM", 38.3, 35.35, "region", size=16, spacing=True)
    label(ax, "EGIPT", 29.0, 29.3, "region", size=15, spacing=True)
    label(ax, "ARABIA", 45.2, 28.0, "region", size=20, spacing=True)
    label(ax, "KANAAN", 35.15, 32.1, "region", size=0.1)
    label(ax, "PUSTYNIA SYRYJSKA", 39.3, 33.3, "region", size=13, rot=-6)

    # trasa: Ur → Charan
    t1 = [(46.1, 30.96), (45.4, 31.5), (44.4, 32.4), (43.2, 33.7), (42.0, 34.3), (40.9, 34.65), (39.9, 35.6), (39.03, 36.87)]
    route(ax, t1, lw=3.4)
    # Charan → Kanaan (Sychem)
    t2 = [(39.03, 36.87), (37.6, 36.5), (37.16, 36.2), (36.75, 35.15), (36.3, 33.5), (35.8, 32.9), (35.28, 32.2)]
    route(ax, t2, lw=3.4)
    # Kanaan → Egipt (przez Negeb)
    t3 = [(35.28, 32.2), (35.2, 31.9), (34.8, 31.3), (33.9, 30.95), (32.6, 30.7), (31.9, 30.9), (31.25, 30.1)]
    route(ax, t3, lw=3.4)
    # Egipt → Negeb → Betel / Hebron
    t4 = [(31.25, 30.1), (32.2, 30.25), (33.5, 30.45), (34.6, 31.05), (35.15, 31.8)]
    route(ax, t4, lw=3.0, dashed=True, color=ROUTE)

    # miejsca
    label(ax, "Ur Chaldejskie", 46.1, 30.96, "star", dx=9, dy=-4, size=13.5)
    label(ax, "Charan", 39.03, 36.87, "star", dx=9, dy=8, size=13.5)
    label(ax, "Damaszek", 36.3, 33.5, "city", dx=-8, dy=0, ha="right", size=12)
    label(ax, "Egipt (Memfis)", 31.25, 30.0, "city", dx=-9, dy=-1, ha="right", size=12)
    label(ax, "Zoan", 31.9, 30.97, "city", dx=0, dy=10, ha="center", size=11.5)
    label(ax, "Babilon", 44.4, 32.5, "city", dx=7, dy=-4, ha="left", size=11.5)
    label(ax, "Mari", 40.9, 34.55, "city", dx=0, dy=-12, ha="center", size=11.5)
    label(ax, "Hamat", 36.75, 35.13, "city", dx=-8, dy=0, ha="right", size=11)
    label(ax, "Aleppo (Chalab)", 37.16, 36.2, "city", dx=9, dy=-9, ha="left", size=11)
    label(ax, "Kanaan", 35.28, 32.2, "city", size=.1)
    label(ax, "Eufrat", 41.5, 34.1, "river", rot=-15, size=12)
    label(ax, "Tygrys", 44.3, 35.0, "river", rot=-68, size=12)
    label(ax, "Nil", 31.6, 28.4, "river", ha="left", size=12)
    # numerki etapów
    for n, (lo, la, dx, dy) in enumerate([(43.3, 33.6, -14, 10), (36.9, 35.0, 14, 0), (33.1, 30.85, 0, 13), (33.2, 30.1, 0, -13)], 1):
        num_badge(ax, lo, la, n, dx=dx, dy=dy)

    # --- wstawka: Kanaan (szczegół) ---
    insx, insy, insw = 0.465, 0.055, 0.2
    inset_ext = (33.55, 36.2, 30.55, 33.55)
    iax = fig.add_axes([insx, insy, insw, insw * 0.5625 / 0.40], zorder=10)
    # wysokość wstawki w ułamku figury: dobierz tak, by proporcje zakresu zostały zachowane
    iw_in = insw * fig.get_figwidth()
    span_x = inset_ext[1] - inset_ext[0]
    span_y = float(my(inset_ext[3]) - my(inset_ext[2]))
    ih_in = iw_in * span_y / span_x
    iax.set_position([insx, insy, insw, ih_in / fig.get_figheight()])
    GREEN_SPOTS = [(35.0, 32.4, .7, 1.0, .75), (34.6, 31.4, .5, .6, .5), (35.6, 32.9, .5, .5, .6)]
    draw_base(iax, inset_ext, seed=5)
    for sp in iax.spines.values():
        sp.set_visible(True); sp.set_edgecolor("#5b4328"); sp.set_linewidth(2.2)
    iax.axis("on"); iax.set_xticks([]); iax.set_yticks([])
    for sp in iax.spines.values():
        sp.set_edgecolor("#5b4328"); sp.set_linewidth(2.4)
    lake(iax, [(35.42, 31.78), (35.5, 31.82), (35.58, 31.55), (35.52, 31.2), (35.45, 31.05), (35.4, 31.3)])
    lake(iax, [(35.53, 32.88), (35.65, 32.86), (35.63, 32.69), (35.52, 32.72)])
    river(iax, [(35.57, 32.69), (35.56, 32.35), (35.53, 32.0), (35.5, 31.8)], 1.8)
    label(iax, "Morze Martwe", 35.62, 31.35, "sea", size=11, rot=-80)
    label(iax, "Jezioro Genezaret", 35.65, 33.0, "sea", size=9.5)
    label(iax, "Morze Śródziemne", 34.0, 32.4, "sea", size=13, rot=-72)
    label(iax, "Jordan", 35.7, 32.35, "river", rot=-88, size=10, ha="left")
    # trasa wstawki: Sychem – Betel – Hebron – Beer-Szeba – Gerar, wypad do Dan
    pts_in = {
        "Dan": (35.65, 33.24), "Sychem": (35.28, 32.21), "Betel": (35.22, 31.94), "Moria (Jerozolima)": (35.23, 31.78),
        "Hebron (Mamre)": (35.1, 31.53), "Beer-Szeba": (34.8, 31.25), "Gerar": (34.4, 31.35), "Sodoma": (35.45, 31.05),
    }
    route(iax, [pts_in["Sychem"], pts_in["Betel"], pts_in["Hebron (Mamre)"]], lw=3.0, arrows=False)
    route(iax, [pts_in["Hebron (Mamre)"], (35.2, 32.3), (35.45, 32.9), pts_in["Dan"]], lw=2.6, dashed=True, arrows=True)
    route(iax, [pts_in["Hebron (Mamre)"], (34.95, 31.4), pts_in["Beer-Szeba"], (34.55, 31.3), pts_in["Gerar"]], lw=2.6, dashed=True, arrows=False)
    route(iax, [pts_in["Beer-Szeba"], (35.0, 31.5), pts_in["Moria (Jerozolima)"]], lw=2.6, dashed=True, arrows=True)
    label(iax, "Dan", *pts_in["Dan"], "city", dx=8, dy=0, size=10.5)
    label(iax, "Sychem", *pts_in["Sychem"], "star", dx=-8, dy=0, ha="right", size=11)
    label(iax, "Betel", *pts_in["Betel"], "star", dx=-8, dy=3, ha="right", size=11)
    label(iax, "Moria", *pts_in["Moria (Jerozolima)"], "city", dx=9, dy=2, size=10)
    label(iax, "Hebron (Mamre)", *pts_in["Hebron (Mamre)"], "star", dx=-8, dy=-2, ha="right", size=11)
    label(iax, "Beer-Szeba", *pts_in["Beer-Szeba"], "star", dx=-8, dy=-6, ha="right", size=11)
    label(iax, "Gerar", *pts_in["Gerar"], "city", dx=-8, dy=-6, ha="right", size=10.5)
    label(iax, "Sodoma i Gomora", *pts_in["Sodoma"], "place", dx=6, dy=-8, size=9.5)
    label(iax, "KANAAN", 34.7, 32.8, "region", size=15, spacing=True)
    label(iax, "NEGEB", 34.55, 30.85, "region", size=12, spacing=True)
    iax.text(0.5, 0.965, "KANAAN – szczegół", transform=iax.transAxes, ha="center", va="top", fontsize=13 * 1.0,
             fontweight="bold", color=INK, path_effects=halo(3.4), zorder=30)

    cartouche(fig, 0.032, 0.80, 0.31, 0.165, "WĘDRÓWKA ABRAHAMA", "Z Ur do Kanaanu i Egiptu • ok. 2000–1800 r. p.n.e.", fs=23)
    compass(fig, 0.088, 0.15, 0.075)
    scalebar(fig, ax, ext, 0.17, 0.065, (0, 200, 400, 600))
    h = legend(fig, 0.82, 0.05, 0.16, [("route", "Droga Abrahama", ROUTE), ("dash", "Dalsze wędrówki", ROUTE),
                                       ("star", "Miejsca pobytu", None), ("dot", "Inne miasta", None), ("mount", "Góry", None), ("river", "Rzeki", None)])
    save(fig, "wedrowka-abrahama.jpg")



# =====================================================================
#  MAPY: podróże misyjne św. Pawła
# =====================================================================
C = {  # (lon, lat)
    "Antiochia": (36.16, 36.20), "Seleucja": (35.93, 36.12), "Salamina": (33.9, 35.18), "Pafos": (32.42, 34.76),
    "Perge": (30.85, 36.96), "Attalia": (30.7, 36.89), "AntPiz": (31.19, 38.30), "Ikonium": (32.49, 37.87),
    "Listra": (32.45, 37.58), "Derbe": (33.37, 37.35), "Tars": (34.89, 36.92), "Troas": (26.17, 39.76),
    "Samotraka": (25.5, 40.5), "Neapolis": (24.4, 40.94), "Filippi": (24.29, 41.1), "Amfipolis": (23.84, 40.8),
    "Tesaloniki": (22.94, 40.64), "Berea": (22.2, 40.52), "Ateny": (23.73, 37.98), "Korynt": (22.93, 37.91),
    "Efez": (27.34, 37.94), "Cezarea": (34.89, 32.5), "Jerozolima": (35.23, 31.78), "Tyr": (35.2, 33.27),
    "Ptolemais": (35.08, 32.93), "Patara": (29.32, 36.26), "Rodos": (28.23, 36.44), "Milet": (27.28, 37.53),
    "Kos": (27.29, 36.89), "Mitylena": (26.56, 39.1), "Assos": (26.34, 39.49), "Chios": (26.14, 38.37),
    "Samos": (26.97, 37.75), "Damaszek": (36.3, 33.5), "Sydon": (35.37, 33.56), "Mira": (29.98, 36.26),
    "Knidos": (27.37, 36.68), "Salmone": (26.3, 35.2), "DobrePrzystanie": (24.8, 34.93), "Kauda": (24.07, 34.85),
    "Malta": (14.4, 35.9), "Syrakuzy": (15.29, 37.07), "Regium": (15.65, 38.11), "Puteoli": (14.12, 40.82),
    "Rzym": (12.5, 41.9), "Tarsos": (34.89, 36.92),
}

def cities(ax, spec, size=12.5):
    """spec: {klucz: (nazwa, dx, dy, ha, kind)}"""
    for k, (name, dx, dy, ha, kind) in spec.items():
        lon, lat = C[k]
        label(ax, name, lon, lat, kind, dx=dx, dy=dy, ha=ha, size=size)


def mapa_pawel1():
    global GREEN_SPOTS
    GREEN_SPOTS = [(34.0, 36.9, 1.4, .5, .6), (31.5, 38.0, 2.0, .6, .5), (36.3, 35.8, .8, .9, .55), (30.8, 36.9, 1.0, .4, .6)]
    EXT = (28.2, 38.4, 33.6, 39.0)
    fig, ax, ext = new_map(EXT, seed=21)
    frame(fig)
    mountains(ax, [(31.0, 37.45), (31.7, 37.2), (32.4, 36.9), (33.2, 37.05), (34.0, 37.3), (34.8, 37.55), (35.5, 37.6)], 1.2)
    mountains(ax, [(35.85, 34.3), (36.0, 34.6)], 1.0)
    river(ax, [(36.45, 34.7), (36.6, 35.3), (36.35, 36.0), (36.16, 36.2), (36.0, 36.04), (35.94, 36.05)], 1.5)
    label(ax, "Morze Śródziemne", 31.0, 33.4, "sea", size=24)
    label(ax, "CYPR", 33.0, 35.2, "region", size=13, spacing=True)
    label(ax, "CYLICJA", 36.0, 38.1, "region", size=14, spacing=True)
    label(ax, "LIKAONIA", 33.0, 38.6, "region", size=14, spacing=True)
    label(ax, "PIZYDIA", 29.9, 38.2, "region", size=12, spacing=True, rot=12)
    label(ax, "PAMFILIA", 32.4, 36.75, "region", size=11, spacing=True)
    label(ax, "SYRIA", 36.6, 34.4, "region", size=14, spacing=True, rot=-80)
    label(ax, "GALACJA", 33.2, 39.35, "region", size=15, spacing=True)
    label(ax, "Góry Taurus", 32.2, 37.0, "mount", ha="center", size=11.5)
    out = [C["Antiochia"], C["Seleucja"], (34.9, 35.5), C["Salamina"], (33.0, 34.9), C["Pafos"], (31.5, 35.9), C["Perge"],
           (30.9, 37.8), C["AntPiz"], (31.9, 38.1), C["Ikonium"], C["Listra"], C["Derbe"]]
    route(ax, out, lw=3.4, arrow_every=4)
    back = [C["Derbe"], (32.9, 37.4), (32.5, 37.65), (32.4, 37.95), (31.3, 38.2), (30.95, 37.8), C["Perge"], C["Attalia"], (31.6, 35.9), (33.8, 35.9), (35.2, 36.1), C["Antiochia"]]
    route(ax, back, color=ROUTE2, lw=3.0, dashed=True, arrow_every=3)
    cities(ax, {
        "Antiochia": ("Antiochia Syryjska", 10, 8, "left", "star"), "Seleucja": ("Seleucja", 10, -8, "left", "city"),
        "Salamina": ("Salamina", 0, 12, "center", "city"), "Pafos": ("Pafos", -8, -9, "right", "city"),
        "Perge": ("Perge", 9, 8, "left", "city"), "Attalia": ("Attalia", -9, -6, "right", "city"),
        "AntPiz": ("Antiochia Pizydyjska", -9, 6, "right", "city"), "Ikonium": ("Ikonium", 10, 6, "left", "city"),
        "Listra": ("Listra", 0, -12, "center", "city"), "Derbe": ("Derbe", 10, -4, "left", "city"),
        "Tars": ("Tars", 9, -2, "left", "place"),
    }, size=13)
    ax.plot([C["Tars"][0]], [my(C["Tars"][1])], marker="o", ms=4 * 1.0, mfc="#2b2118", mec="#f6efd8", zorder=7)
    cartouche(fig, 0.03, 0.025, 0.37, 0.145, "PIERWSZA PODRÓŻ MISYJNA", "Barnaba i Paweł • ok. 45–49 r. n.e. (Dz 13,1 – 14,28)", fs=24)
    compass(fig, 0.93, 0.835, 0.07)
    scalebar(fig, ax, ext, 0.45, 0.07, (0, 100, 200, 300))
    legend(fig, 0.79, 0.05, 0.195, [("route", "Droga w tamtą stronę", ROUTE), ("dash", "Droga powrotna", ROUTE2),
                                    ("star", "Antiochia – punkt wyjścia", None), ("dot", "Miasta", None), ("mount", "Góry", None)])
    save(fig, "podroz-pawla-1.jpg")


def mapa_pawel2():
    global GREEN_SPOTS
    GREEN_SPOTS = [(24.0, 40.4, 2.0, 1.0, .6), (23.5, 38.3, 1.5, .7, .6), (28.5, 38.5, 3.0, 1.0, .5), (34.0, 36.9, 1.4, .5, .6), (36.3, 35.5, .8, 1.2, .55)]
    EXT = (21.0, 38.0, 30.6, 41.9)
    fig, ax, ext = new_map(EXT, seed=22)
    frame(fig)
    mountains(ax, [(31.5, 37.2), (33.0, 37.1), (34.5, 37.5), (35.8, 37.6)], 1.2)
    mountains(ax, [(22.35, 40.1)], 1.2)
    label(ax, "Morze Śródziemne", 27.0, 33.3, "sea", size=24)
    label(ax, "Morze Egejskie", 25.2, 38.8, "sea", size=14, rot=-35)
    label(ax, "Morze Czarne", 31.5, 41.7, "sea", size=20)
    label(ax, "MACEDONIA", 21.2, 41.55, "region", size=13, spacing=True)
    label(ax, "ACHAJA", 21.5, 38.6, "region", size=14, spacing=True)
    label(ax, "AZJA", 29.0, 38.8, "region", size=16, spacing=True)
    label(ax, "FRYGIA", 30.3, 39.7, "region", size=14, spacing=True)
    label(ax, "GALACJA", 33.5, 39.8, "region", size=15, spacing=True)
    label(ax, "LIKAONIA", 33.2, 38.45, "region", size=11, spacing=True)
    label(ax, "CYLICJA", 36.2, 38.05, "region", size=11, spacing=True)
    label(ax, "SYRIA", 36.8, 34.5, "region", size=14, spacing=True, rot=-80)
    label(ax, "KRETA", 25.0, 35.1, "region", size=11, spacing=True)
    label(ax, "CYPR", 33.2, 35.1, "region", size=11, spacing=True)
    land = [C["Antiochia"], (35.5, 36.7), C["Tars"], (34.5, 37.3), C["Derbe"], C["Listra"], C["Ikonium"], (31.3, 38.3), (30.0, 39.4), (28.0, 39.7), C["Troas"]]
    route(ax, land, lw=3.4, arrow_every=5)
    mac = [C["Troas"], C["Samotraka"], C["Neapolis"], C["Filippi"], C["Amfipolis"], (23.35, 40.65), C["Tesaloniki"], C["Berea"]]
    route(ax, mac, lw=3.4, arrow_every=1, arrow_pos=.35)
    gr = [C["Berea"], (22.7, 39.4), (23.4, 38.6), C["Ateny"], C["Korynt"]]
    route(ax, gr, lw=3.4, arrow_every=1)
    ret = [C["Korynt"], (24.0, 37.4), (26.0, 37.55), C["Efez"], (27.0, 37.5), (28.8, 36.2), (31.5, 35.0), (33.8, 34.0), (34.7, 33.0), C["Cezarea"]]
    route(ax, ret, color=ROUTE2, lw=3.0, dashed=True, arrow_every=3)
    ret2 = [C["Cezarea"], C["Jerozolima"], (35.55, 33.3), (35.95, 34.8), C["Antiochia"]]
    route(ax, ret2, color=ROUTE2, lw=3.0, dashed=True, arrow_every=1)
    cities(ax, {
        "Antiochia": ("Antiochia", 8, 10, "left", "star"), "Tars": ("Tars", 8, -9, "left", "city"),
        "Derbe": ("Derbe", 8, -9, "left", "city"), "Listra": ("Listra", -9, -8, "right", "city"), "Ikonium": ("Ikonium", -9, 9, "right", "city"),
        "Troas": ("Troada", -9, 7, "right", "city"), "Samotraka": ("Samotraka", -9, 5, "right", "place"), "Neapolis": ("Neapolis", 10, -3, "left", "city"),
        "Filippi": ("Filippi", -9, 7, "right", "city"), "Amfipolis": ("Amfipolis", 6, -11, "left", "city"),
        "Tesaloniki": ("Tesaloniki", 5, 12, "left", "city"), "Berea": ("Berea", -8, -4, "right", "city"),
        "Ateny": ("Ateny", 9, -10, "left", "star"), "Korynt": ("Korynt", -8, -10, "right", "star"), "Efez": ("Efez", -9, -3, "right", "star"),
        "Cezarea": ("Cezarea", 9, -5, "left", "city"), "Jerozolima": ("Jerozolima", 9, -2, "left", "city"),
    }, size=13)
    cartouche(fig, 0.03, 0.025, 0.37, 0.145, "DRUGA PODRÓŻ MISYJNA", "Paweł i Sylas • ok. 49–52 r. n.e. (Dz 15,36 – 18,22)", fs=24)
    compass(fig, 0.93, 0.82, 0.07)
    scalebar(fig, ax, ext, 0.43, 0.07, (0, 200, 400, 600))
    legend(fig, 0.79, 0.05, 0.195, [("route", "Droga w tamtą stronę", ROUTE), ("dash", "Droga powrotna", ROUTE2),
                                    ("star", "Ważniejsze ośrodki", None), ("dot", "Miasta", None), ("mount", "Góry", None)])
    save(fig, "podroz-pawla-2.jpg")


def mapa_pawel3():
    global GREEN_SPOTS
    GREEN_SPOTS = [(24.0, 40.4, 2.0, 1.0, .6), (23.5, 38.3, 1.5, .7, .6), (28.5, 38.5, 3.0, 1.0, .5), (34.0, 36.9, 1.4, .5, .6), (36.3, 35.5, .8, 1.2, .55), (35.2, 32.8, .6, 1.2, .5)]
    EXT = (21.0, 38.0, 30.6, 41.9)
    fig, ax, ext = new_map(EXT, seed=23)
    frame(fig)
    mountains(ax, [(31.5, 37.2), (33.0, 37.1), (34.5, 37.5), (35.8, 37.6)], 1.2)
    label(ax, "Morze Śródziemne", 27.0, 33.3, "sea", size=24)
    label(ax, "Morze Egejskie", 25.0, 38.9, "sea", size=13, rot=-35)
    label(ax, "Morze Czarne", 31.5, 41.7, "sea", size=20)
    label(ax, "MACEDONIA", 21.2, 41.55, "region", size=13, spacing=True)
    label(ax, "ACHAJA", 21.5, 38.6, "region", size=14, spacing=True)
    label(ax, "AZJA", 29.0, 38.9, "region", size=16, spacing=True)
    label(ax, "FRYGIA", 30.3, 39.7, "region", size=14, spacing=True)
    label(ax, "GALACJA", 33.5, 39.8, "region", size=15, spacing=True)
    label(ax, "SYRIA", 36.9, 34.5, "region", size=14, spacing=True, rot=-80)
    label(ax, "KRETA", 25.0, 35.1, "region", size=11, spacing=True)
    label(ax, "CYPR", 33.2, 35.1, "region", size=11, spacing=True)
    r1 = [C["Antiochia"], (35.5, 36.7), C["Tars"], (34.5, 37.3), C["Derbe"], C["Listra"], C["Ikonium"], (30.8, 38.1), (29.4, 38.1), C["Efez"]]
    route(ax, r1, lw=3.4, arrow_every=4)
    r2 = [C["Efez"], (26.75, 38.5), (26.55, 39.1), (26.15, 39.65), C["Troas"], C["Samotraka"], C["Neapolis"], C["Filippi"], C["Amfipolis"], C["Tesaloniki"], C["Berea"], (22.7, 39.4), (23.4, 38.6), C["Ateny"], C["Korynt"]]
    route(ax, r2, lw=3.4, arrow_every=1, arrow_pos=.5)
    r3 = [C["Korynt"], (22.7, 39.5), C["Berea"], C["Tesaloniki"], C["Filippi"], C["Neapolis"], C["Troas"], C["Assos"], C["Mitylena"], (26.0, 38.8), C["Chios"], C["Samos"], C["Milet"], C["Kos"], C["Rodos"], C["Patara"], (32.5, 35.4), (34.4, 34.0), C["Tyr"], C["Ptolemais"], C["Cezarea"], C["Jerozolima"]]
    route(ax, r3, color=ROUTE2, lw=3.0, arrow_every=1, arrow_pos=.3)
    cities(ax, {
        "Antiochia": ("Antiochia", 8, 10, "left", "star"), "Tars": ("Tars", 8, -9, "left", "city"),
        "Derbe": ("Derbe", 8, -9, "left", "city"), "Listra": ("Listra", -9, -8, "right", "city"), "Ikonium": ("Ikonium", -9, 9, "right", "city"),
        "Efez": ("Efez (ok. 3 lata)", 10, 11, "left", "star"), "Troas": ("Troada", -9, 7, "right", "city"),
        "Neapolis": ("Neapolis", 10, -3, "left", "city"), "Filippi": ("Filippi", -9, 6, "right", "city"),
        "Tesaloniki": ("Tesaloniki", 5, 12, "left", "city"), "Berea": ("Berea", -8, -4, "right", "city"),
        "Ateny": ("Ateny", 9, -10, "left", "city"), "Korynt": ("Korynt", -8, -10, "right", "star"),
        "Assos": ("Assos", -8, 3, "right", "city"), "Mitylena": ("Mitylena", 9, 4, "left", "city"),
        "Chios": ("Chios", -8, 0, "right", "city"),
        "Milet": ("Milet", -8, 2, "right", "star"), "Kos": ("Kos", -8, -4, "right", "city"),
        "Rodos": ("Rodos", -7, -7, "right", "city"), "Patara": ("Patara", 0, -13, "center", "city"),
        "Tyr": ("Tyr", 9, 2, "left", "city"), "Ptolemais": ("Ptolemais", 9, 3, "left", "city"),
        "Cezarea": ("Cezarea", 9, -5, "left", "city"), "Jerozolima": ("Jerozolima", 9, -3, "left", "star"),
    }, size=12.5)
    cartouche(fig, 0.03, 0.025, 0.37, 0.145, "TRZECIA PODRÓŻ MISYJNA", "Paweł • ok. 53–58 r. n.e. (Dz 18,23 – 21,17)", fs=24)
    compass(fig, 0.93, 0.82, 0.07)
    scalebar(fig, ax, ext, 0.43, 0.07, (0, 200, 400, 600))
    legend(fig, 0.79, 0.05, 0.195, [("route", "Do Koryntu", ROUTE), ("route", "Droga powrotna", ROUTE2),
                                    ("star", "Ważniejsze ośrodki", None), ("dot", "Miasta", None), ("mount", "Góry", None)])
    save(fig, "podroz-pawla-3.jpg")


def mapa_pawel4():
    global GREEN_SPOTS
    GREEN_SPOTS = [(13.0, 42.0, 2.0, 2.0, .6), (14.5, 37.2, 1.0, .6, .5), (23.5, 38.3, 1.5, .7, .6), (28.5, 38.5, 3.0, 1.0, .5), (35.2, 32.8, .6, 1.2, .5), (34.0, 36.9, 1.4, .5, .6)]
    EXT = (9.0, 38.0, 31.0, 43.2)
    fig, ax, ext = new_map(EXT, seed=24)
    frame(fig)
    mountains(ax, [(31.5, 37.2), (33.0, 37.1), (34.5, 37.5)], 1.1)
    label(ax, "Morze Śródziemne", 25.0, 32.5, "sea", size=26)
    label(ax, "Morze Tyrreńskie", 13.6, 39.7, "sea", size=13, rot=-30)
    label(ax, "Morze Jońskie", 18.5, 38.3, "sea", size=15)
    label(ax, "Morze Adriatyckie", 17.8, 41.8, "sea", size=13, rot=-38)
    label(ax, "Morze Egejskie", 25.0, 38.5, "sea", size=12, rot=-35)
    label(ax, "ITALIA", 16.6, 40.55, "region", size=13, spacing=True, rot=-50)
    label(ax, "SYCYLIA", 14.1, 37.55, "region", size=11, spacing=True)
    label(ax, "KRETA", 25.0, 35.5, "region", size=10, spacing=True)
    label(ax, "CYPR", 33.2, 35.4, "region", size=10, spacing=True)
    label(ax, "ACHAJA", 21.6, 38.4, "region", size=12, spacing=True)
    label(ax, "MACEDONIA", 22.0, 41.2, "region", size=12, spacing=True)
    label(ax, "AZJA", 29.5, 38.8, "region", size=14, spacing=True)
    label(ax, "AFRYKA", 18.0, 31.0, "region", size=18, spacing=True)
    sea1 = [C["Cezarea"], (35.15, 33.1), C["Sydon"], (34.2, 34.6), (33.2, 35.65), (31.6, 36.3), C["Mira"]]
    route(ax, sea1, lw=3.4, arrow_every=2)
    sea2 = [C["Mira"], (28.6, 36.5), C["Knidos"], (26.5, 36.0), C["Salmone"], (25.5, 34.8), C["DobrePrzystanie"], C["Kauda"]]
    route(ax, sea2, lw=3.4, arrow_every=1, arrow_pos=.55)
    storm = [C["Kauda"], (21.5, 34.7), (18.5, 35.0), (16.2, 35.6), C["Malta"]]
    route(ax, storm, color="#6a3a8c", lw=3.4, arrow_every=1, arrow_pos=.5, dashed=True)
    sea3 = [C["Malta"], (15.0, 36.5), C["Syrakuzy"], (15.9, 37.6), C["Regium"], (15.7, 39.2), (14.8, 40.2), C["Puteoli"]]
    route(ax, sea3, lw=3.4, arrow_every=1, arrow_pos=.5)
    land = [C["Puteoli"], (13.4, 41.3), C["Rzym"]]
    route(ax, land, lw=3.4, arrow_every=1, smooth=False)
    cities(ax, {
        "Cezarea": ("Cezarea", 9, -6, "left", "star"), "Sydon": ("Sydon", 9, 4, "left", "city"), "Mira": ("Mira", 0, -13, "center", "city"),
        "Knidos": ("Knidos", 0, 12, "center", "city"), "Salmone": ("Salmone", 0, -13, "center", "place"),
        "DobrePrzystanie": ("Dobre Przystanie", 0, -14, "center", "city"), "Kauda": ("Kauda", 0, 12, "center", "city"),
        "Malta": ("Malta", -8, -8, "right", "star"), "Syrakuzy": ("Syrakuzy", 9, -5, "left", "city"),
        "Regium": ("Regium", 9, 2, "left", "city"), "Puteoli": ("Puteoli", 9, -5, "left", "city"), "Rzym": ("Rzym", -9, 6, "right", "star"),
    }, size=12.5)
    ax.text(18.3, float(my(33.9)), "burza przez 14 dni (Dz 27,14–27)", ha="center", va="center", fontsize=11.5, style="italic", color="#6a3a8c", zorder=8, path_effects=halo(3))
    cartouche(fig, 0.03, 0.025, 0.37, 0.145, "PODRÓŻ PAWŁA DO RZYMU", "Cezarea – Malta – Rzym • ok. 59–61 r. n.e. (Dz 27,1 – 28,16)", fs=24)
    compass(fig, 0.93, 0.82, 0.07)
    scalebar(fig, ax, ext, 0.52, 0.07, (0, 300, 600, 900))
    legend(fig, 0.79, 0.50, 0.195, [("route", "Droga Pawła", ROUTE), ("dash", "Żegluga w czasie burzy", "#6a3a8c"),
                                    ("star", "Ważniejsze ośrodki", None), ("dot", "Miasta i porty", None)])
    save(fig, "podroz-pawla-rzym.jpg")


if __name__ == "__main__":
    what = [a for a in sys.argv[1:] if not a.startswith("--")] or ["abraham", "pawel1", "pawel2", "pawel3", "pawel4"]
    for w in what:
        globals()["mapa_" + w]()
