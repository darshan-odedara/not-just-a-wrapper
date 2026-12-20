"""Build the brand assets in public/brand/ from hand-drawn letterforms.

The wordmark is lettered, not typeset: a monoline built from the same rounded-square
bowl as the box mark, with Pip (the signal dot) as the dot of the j.
Run: python scripts/build-brand.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public" / "brand"
INK = {"light": "#15140f", "dark": "#f4f2ec"}
PIP = "#f7c325"
HUE = "#456dff"
W = 9  # stroke weight
B, X, A, D = 60, 24, 8, 80  # baseline, x-height, ascender, descender (y grows down)
R = 11  # bowl corner radius


def bowl(x0, w=28):
    x1 = x0 + w
    return (f"M{x0 + R} {X}H{x1 - R}Q{x1} {X} {x1} {X + R}V{B - R}Q{x1} {B} {x1 - R} {B}"
            f"H{x0 + R}Q{x0} {B} {x0} {B - R}V{X + R}Q{x0} {X} {x0 + R} {X}Z")


# each glyph: (width of its centre line, path builder taking x)
GLYPHS = {
    "n": (26, lambda x: f"M{x} {B}V{X + R}Q{x} {X} {x + R} {X}H{x + 15}Q{x + 26} {X} {x + 26} {X + R}V{B}"),
    "o": (28, lambda x: bowl(x)),
    "t": (19, lambda x: f"M{x + 6} {A + 4}V{B - R}Q{x + 6} {B} {x + 17} {B}H{x + 19}M{x} {X}H{x + 17}"),
    "j": (10, lambda x: f"M{x + 10} {X}V{D - 10}Q{x + 10} {D} {x} {D}H{x - 4}"),
    "u": (26, lambda x: f"M{x} {X}V{B - R}Q{x} {B} {x + R} {B}H{x + 15}Q{x + 26} {B} {x + 26} {B - R}V{X}M{x + 26} {X}V{B}"),
    "s": (24, lambda x: f"M{x + 24} {X + 6}Q{x + 22} {X} {x + 13} {X}H{x + 10}Q{x} {X} {x} {X + 9}Q{x} {(X + B) // 2} {x + 11} {(X + B) // 2}H{x + 13}Q{x + 24} {(X + B) // 2} {x + 24} {B - 9}Q{x + 24} {B} {x + 13} {B}H{x + 10}Q{x + 2} {B} {x} {B - 5}"),
    "a": (28, lambda x: bowl(x) + f"M{x + 28} {X}V{B}"),
    "w": (44, lambda x: f"M{x} {X}V{B - R}Q{x} {B} {x + 11} {B}Q{x + 22} {B} {x + 22} {B - R}V{X + 10}M{x + 22} {B - R}Q{x + 22} {B} {x + 33} {B}Q{x + 44} {B} {x + 44} {B - R}V{X}"),
    "r": (18, lambda x: f"M{x} {B}V{X}M{x} {X + R}Q{x} {X} {x + R} {X}H{x + 18}"),
    "p": (28, lambda x: bowl(x) + f"M{x} {X}V{D}"),
    "e": (28, lambda x: f"M{x + 1} {(X + B) // 2}H{x + 28}V{X + R}Q{x + 28} {X} {x + 17} {X}H{x + R}Q{x} {X} {x} {X + R}V{B - R}Q{x} {B} {x + R} {B}H{x + 25}"),
}
GAP = 16  # centre-line gap between letters (visual gap = GAP - W)
SPACE = 30
KERN = {("r", "a"): -5, ("r", "p"): -4, ("t", " "): -4, ("w", "r"): -2, ("j", "u"): 2}


def letter(text):
    """Return (paths, pip_centre, width, height) for the lettered text."""
    x, paths, pip, prev = 0, [], None, None
    for ch in text:
        if ch == " ":
            x += SPACE + KERN.get((prev, " "), 0)
            prev = " "
            continue
        if prev and prev != " ":
            x += GAP + KERN.get((prev, ch), 0)
        w, fn = GLYPHS[ch]
        paths.append(fn(x))
        if ch == "j":
            pip = (x + 10, A + 3)
        x += w
        prev = ch
    return paths, pip, x


def wordmark_svg(theme, text="not just a wrapper", title="Not Just A Wrapper"):
    paths, pip, width = letter(text)
    pad = W
    vb = f"{-pad} {A - 4 - pad} {width + 2 * pad + 4} {D - A + 4 + 2 * pad}"
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}">'
        f"<title>{title}</title>"
        f'<path d="{"".join(paths)}" fill="none" stroke="{INK[theme]}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<circle cx="{pip[0]}" cy="{pip[1]}" r="8.5" fill="{PIP}"/>'
        "</svg>"
    ), width


def mark_paths(theme, s=1.0, ox=0.0, oy=0.0, sw=5.4):
    """The unfolded box: six faces of a net, the inside face in the brand hue."""
    faces = [(16, 1.6), (1.6, 16), (30.4, 16), (44.8, 16), (16, 30.4)]
    out = "".join(
        f'<rect x="{ox + fx * s:.2f}" y="{oy + fy * s:.2f}" width="{14 * s:.2f}" height="{14 * s:.2f}" rx="{3 * s:.2f}" fill="none" stroke="{INK[theme]}" stroke-width="{sw * s:.2f}" stroke-linejoin="round"/>'
        for fx, fy in faces
    )
    out += f'<rect x="{ox + 16 * s:.2f}" y="{oy + 16 * s:.2f}" width="{14 * s:.2f}" height="{14 * s:.2f}" rx="{3 * s:.2f}" fill="{HUE}" stroke="{HUE}" stroke-width="{sw * s:.2f}" stroke-linejoin="round"/>'
    return out


def mark_svg(theme):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 67 52" role="img" aria-label="Not Just A Wrapper">'
        f"<title>Not Just A Wrapper</title>{mark_paths(theme)}</svg>"
    )


def lockup_svg(theme):
    paths, pip, width = letter("not just a wrapper")
    s = (D - A + 2) * 1.35 / 46  # the mark stands taller than the word so it reads as the symbol
    my = (A + D) / 2 - 23 * s  # centred on the lettering
    mw = 61 * s
    gap = 28
    tx = mw + gap
    pad = W
    top = my - 4
    vb = f"{-pad} {top:.1f} {tx + width + 2 * pad + 4:.1f} {46 * s + 8:.1f}"
    shifted = "".join(paths)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="Not Just A Wrapper">'
        f"<title>Not Just A Wrapper</title>"
        f"{mark_paths(theme, s, 0, my, sw=4.2)}"
        f'<g transform="translate({tx:.2f} 0)"><path d="{shifted}" fill="none" stroke="{INK[theme]}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<circle cx="{pip[0]}" cy="{pip[1]}" r="8.5" fill="{PIP}"/></g>'
        "</svg>"
    )


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for theme in INK:
        suffix = "" if theme == "light" else "-dark"
        (OUT / f"wordmark{suffix}.svg").write_text(wordmark_svg(theme)[0] + "\n", encoding="utf-8")
        (OUT / f"mark{suffix}.svg").write_text(mark_svg(theme) + "\n", encoding="utf-8")
        (OUT / f"lockup{suffix}.svg").write_text(lockup_svg(theme) + "\n", encoding="utf-8")
    print("wrote", sorted(p.name for p in OUT.glob("*.svg")))


if __name__ == "__main__":
    main()
