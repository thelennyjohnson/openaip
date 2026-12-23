"""Flat, professional duotone icon set (48x48). Writes public/assets/icons/i-*.svg.
Primary = blue-violet gradient, secondary = translucent blue, so each icon works on light and dark backgrounds.
Drop a PNG with the same file name next to the SVG and scripts/home.py uses it instead."""
import math
from pathlib import Path

OUT = Path("public/assets/icons"); OUT.mkdir(parents=True, exist_ok=True)
DEFS = '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2F66FF"/><stop offset="1" stop-color="#7B5CFF"/></linearGradient></defs>'

def circ(cx, cy, r): return f"M{cx-r} {cy}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0z"
def p(d): return f'<path fill="url(#g)" fill-rule="evenodd" d="{d}"/>'
def s(d): return f'<path fill="#2F66FF" fill-opacity=".28" fill-rule="evenodd" d="{d}"/>'
def dot(cx, cy, r): return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#g)"/>'

def jig(x, y, z, edges):
    pts = [(x, y), (x+z, y), (x+z, y+z), (x, y+z)]; out = [(0, -1), (1, 0), (0, 1), (-1, 0)]; d = f"M{x} {y}"
    for i, e in enumerate(edges):
        (ax, ay), (bx, by) = pts[i], pts[(i+1) % 4]; nx, ny = out[i]
        q = lambda u, v: f"{ax+(bx-ax)*u+nx*z*v*e:.1f} {ay+(by-ay)*u+ny*z*v*e:.1f}"
        if e: d += f"L{q(.37,0)}C{q(.45,0)} {q(.43,.06)} {q(.39,.11)}C{q(.32,.22)} {q(.40,.27)} {q(.5,.27)}C{q(.6,.27)} {q(.68,.22)} {q(.61,.11)}C{q(.57,.06)} {q(.55,0)} {q(.63,0)}"
        d += f"L{bx} {by}"
    return d + "Z"

def star(cx, cy, ro, ri):
    pts = []
    for k in range(10):
        a = math.radians(-90 + k*36); r = ro if k % 2 == 0 else ri
        pts.append(f"{cx+r*math.cos(a):.2f} {cy+r*math.sin(a):.2f}")
    return "M" + "L".join(pts) + "Z"

ICONS = {
 # sector tabs
 "creators": p("M24 5C13 5 5 13 5 23c0 10 8 20 19 20 3.5 0 5-2 5-4.5 0-2-1.5-3.5-1.5-5.5 0-2.5 2-4 4.5-4H37c4.5 0 6-3 6-6.5C43 12 35 5 24 5z"+circ(14,23,2.8)+circ(19,13.5,2.8)+circ(29,12,2.8)+circ(36,18,2.8)),
 "researchers": s("M18 5h12v3h-1.5v10.5l10.5 17.5a4.5 4.5 0 0 1-3.9 6.8H12.9A4.5 4.5 0 0 1 9 36l10.5-17.5V8H18z")+p("M13.8 28H34.2L39 36a4.5 4.5 0 0 1-3.9 6.8H12.9A4.5 4.5 0 0 1 9 36z")+dot(24,13,1.8)+dot(23.5,22.5,1.5)+dot(26.5,18,1.2),
 "businesses": s("M7 19H41V42H7z")+p("M7 6H41L45 17"+"a5.25 5.25 0 0 1-10.5 0"*4+"Z")+p("M20 28h8v14h-8zM11 27h6v7h-6zM31 27h6v7h-6z"),
 "publishers": p("M7 9a2 2 0 0 1 2-2h26a2 2 0 0 1 2 2v34H11a4 4 0 0 1-4-4zM12 12h20v7H12zM12 24h20v2.5H12zM12 29.5h20v2.5H12zM12 35h12v2.5H12z")+s("M37 16h4a3 3 0 0 1 3 3v20a4 4 0 0 1-4 4h-3z"),
 # flow
 "creator": p(circ(24,15,8))+p("M7 42c0-9.5 7-15.5 17-15.5S41 32.5 41 42z")+s("M39 4l1.6 4.4L45 10l-4.4 1.6L39 16l-1.6-4.4L33 10l4.4-1.6z"),
 "website": p("M6 9a3 3 0 0 1 3-3h30a3 3 0 0 1 3 3v7H6z"+circ(11,11,1.5)+circ(16,11,1.5)+circ(21,11,1.5))+s("M6 16h36v22a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z")+p("M11 21h14v3H11zM11 27h26v2.5H11zM11 32.5h20v2.5H11z"),
 "agent": p("M10 14h28a5 5 0 0 1 5 5v15a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z"+circ(17,25,3.2)+circ(31,25,3.2)+"M18.5 32h11v2.2h-11z")+p("M22.8 7h2.4v7h-2.4z")+dot(24,5.5,3)+s("M1.5 22.5A1.5 1.5 0 0 1 3 21h2v10H3a1.5 1.5 0 0 1-1.5-1.5zM46.5 22.5A1.5 1.5 0 0 0 45 21h-2v10h2a1.5 1.5 0 0 0 1.5-1.5z"),
 "receipt": p("M10 4H38V43L33.3 40L28.7 43L24 40L19.3 43L14.7 40L10 43Z"+"M15 21.5L17.5 19L21 22.5L30.5 13L33 15.5L21 27.5Z"+"M15 31H33V33.2H15Z"+"M15 35.5H26V37.7H15Z"),
 "pay": s("M7 10H41A3 3 0 0 1 44 13V35A3 3 0 0 1 41 38H7A3 3 0 0 1 4 35V13A3 3 0 0 1 7 10Z")+p("M4 17H44V23H4Z")+p("M9 29h10a1.5 1.5 0 0 1 1.5 1.5v1A1.5 1.5 0 0 1 19 33H9z"),
 "wallet": s("M9 11L33.5 4.5a2 2 0 0 1 2.5 2V11z")+p("M5 14a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM29 22.5h12.5v11H29a5.5 5.5 0 0 1 0-11z")+dot(33,28,2.2),
 # cards
 "discover": s(circ(21,21,10))+p(circ(21,21,13)+circ(21,21,8.5))+'<path d="M31.5 31.5L42 42" stroke="url(#g)" stroke-width="5.5" stroke-linecap="round" fill="none"/>',
 "credit": s("M15.5 29.5L11 43.5l7-3.5 4.5 4 .8-12.2zM32.5 29.5L37 43.5l-7-3.5-4.5 4-.8-12.2z")+p(circ(24,19,14)+star(24,19,7.5,3.2)),
 "code": p("M17 14L7 24l10 10 3-3-7-7 7-7zM31 14l10 10-10 10-3-3 7-7-7-7z")+p("M27.3 8.5l3.2.9-9.8 31.1-3.2-.9z"),
 "control": '<rect x="6" y="10" width="36" height="4" rx="2" fill="#2F66FF" fill-opacity=".28"/><rect x="6" y="22" width="36" height="4" rx="2" fill="#2F66FF" fill-opacity=".28"/><rect x="6" y="34" width="36" height="4" rx="2" fill="#2F66FF" fill-opacity=".28"/>'+dot(32,12,5.5)+dot(16,24,5.5)+dot(28,36,5.5),
 "interop": f'<path fill="url(#g)" d="{jig(3,13,22,[0,1,0,0])}"/><path fill="#2F66FF" fill-opacity=".28" d="{jig(25,13,22,[0,0,0,-1])}"/>',
 "direct": p("M5 17a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM31 17a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z")+s("M19 22h4.5v-4.5L29.5 24l-6 6.5V26H19z"),
 "server": p("M9 5h30a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"+circ(12.5,12,1.8)+"M20 11h14v2H20z")+s("M9 18.5h30a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z"+circ(12.5,25.5,1.8)+"M20 24.5h14v2H20z")+p("M9 32h30a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z"+circ(12.5,38,1.8)+"M20 37h14v2H20z"),
 "key": p(circ(15,24,10)+circ(15,24,4.2))+p("M24 21.5h19a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2H24z")+p("M34 26.5h4v6h-4zM40.5 26.5h4v4.5h-4z"),
}

for name, body in ICONS.items():
    (OUT / f"i-{name}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96">{DEFS}{body}</svg>')
