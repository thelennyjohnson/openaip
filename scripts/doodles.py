# Original hand-drawn line illustrations -> public/assets/illustrations/*.svg (transparent)
from pathlib import Path
OUT=Path('public/assets/illustrations'); B='#0847F7'; N='#06102B'; S='#DFE7FD'
def P(d,f='none',c=N,w=3.2): return f'<path d="{d}" fill="{f}" stroke="{c}" stroke-width="{w}"/>'
def C(x,y,r,f='none',c=N,w=3.2): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{c}" stroke-width="{w}"/>'
def R(x,y,w,h,f='none',c=N,rx=6): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" stroke="{c}" stroke-width="3.2"/>'
def G(x,y,body,s=1): return f'<g transform="translate({x} {y}) scale({s})">{body}</g>'
def face(x,y,hair,r=26):  # head with closed smiling eyes
    return C(x,y,r,'#fff')+P(f"M{x-12} {y-2}q4 -5 9 0M{x+5} {y-2}q4 -5 9 0M{x-8} {y+10}q9 8 18 0")+P(hair,N,N,2)
def spark(x,y): return P(f"M{x} {y-12}v24M{x-12} {y}h24M{x-7} {y-7}l14 14M{x+7} {y-7}l-14 14",c=B,w=2.4)
def note(x,y): return C(x,y,8,B,B)+P(f"M{x+8} {y}v-34q14 4 16 16",c=B)
def save(name,body,vb="0 0 600 460"):
    OUT.mkdir(parents=True,exist_ok=True)
    (OUT/f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="none" stroke-linecap="round" stroke-linejoin="round"><filter id="h" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter><g filter="url(#h)">{body}</g></svg>')
ground=lambda w=0: P(f"M24 424q140 -8 280 0t{272+w} -2",c=B)

# Creators: guitarist, painter at easel, sculptor
save('creators', ground(140)
 # guitarist
 +P("M72 230q38 -24 76 0l10 100h-96z",S)+P("M80 330l-10 92h-18M138 330l18 90h20")+face(110,180,"M84 172q4 -34 34 -28q24 4 20 30q-12 -18 -28 -16q-14 2 -26 14z")
 +P("M112 280c-22 -16 -52 4 -40 28c-18 30 20 56 48 34c28 12 52 -22 30 -40c10 -28 -24 -40 -38 -22z",'#fff')+C(114,312,13,S)+P("M136 290l72 -58l14 14l-68 62",'#fff')+P("M206 232l18 -18l18 16l-20 18")+P("M76 242q-30 34 6 68l24 6M146 242q36 4 22 30l-6 8")
 # painter
 +R(330,130,130,150,'#fff')+P("M352 250q20 -60 46 -30t40 -42",c=B,w=6)+C(428,162,13,S,B)+P("M346 280l-24 142M446 280l26 142M396 282v120M322 282h148")
 +P("M254 238q28 -20 56 0l8 96h-72z",B)+P("M262 334l-6 88h-16M304 334l10 88h18")+face(282,190,"M256 186q-6 -36 30 -36q34 0 24 38q-6 -22 -26 -18q-18 2 -28 16z")+P("M248 156q28 -28 66 -4q-30 10 -66 4z",B,N)
 +P("M308 248q30 6 42 -26M350 222l24 -30")+C(375,190,5,B,B)+P("M258 248q-34 20 -20 52")+P("M214 298c6 -26 58 -18 52 4c-4 16 -22 4 -24 20c-4 14 -32 0 -28 -24z",S)
 # sculptor's bust on plinth, with sculptor
 +R(486,318,64,104,S)+P("M492 318q2 -30 26 -34q-22 -8 -20 -32q4 -30 32 -24q22 8 12 36q-4 12 -16 18q28 6 24 36z",'#fff')+P("M526 262q10 2 4 12")
 
 # sculptor with chisel and mallet
 +face(640,216,"M614 210q-4 -36 30 -36q34 2 26 40q-10 -22 -28 -18q-10 12 -28 14z")+P("M612 262q28 -20 56 0l8 90h-72z",S)+P("M620 352l-8 70h-16M660 352l12 70h18")
 +P("M616 274q-30 16 -48 -8M666 274q34 4 26 -34")+P("M568 266l-18 -18")+R(674,216,40,24,B,N)+P("M692 240v6")
 +spark(690,120)+note(196,150)+note(238,96)+spark(60,120),"0 0 740 460")

# Researchers: microscope, telescope, tubes, diagram, globe, researcher
save('researchers', ground()
 +P("M46 422v-18h130v18M70 404q-30 -70 30 -130",w=12,c=N)+P("M96 200l44 -26l40 72l-42 26z",S)+P("M90 186l38 -22M160 262l14 26M84 340h92M118 340v-20")+C(96,300,12,'#fff')
 +P("M330 120l150 -62l18 42l-150 64z",S)+P("M480 58l26 -10l20 46l-28 8M348 164l-30 12l-8 -20l26 -10")+P("M414 134l-44 130M414 134l38 130M414 134v132")
 +face(264,244,"M238 236q-2 -34 30 -34q36 2 24 46q-4 -30 -24 -28q-14 14 -30 16z")+C(252,242,9)+C(278,242,9)+P("M261 242h8")
 +P("M222 290q42 -26 84 0l14 132h-112z",'#fff')+P("M264 276v146M236 310q-40 20 -62 -8M292 310q34 26 62 2")+C(362,306,20,'none',B)+P("M376 320l20 24",c=B,w=6)
 +P("M430 330h130M438 330v-8M448 312v82q14 20 28 0v-82M496 312v82q14 20 28 0v-82M430 422h130M436 396h118")+P("M448 360h28v34q-14 20 -28 0z",B)+P("M496 340h28v54q-14 20 -28 0z",S)+C(468,290,5,'none',B)+C(512,270,9,'none',B)
 +C(540,190,34,'#fff')+P("M506 190h68M540 156q-32 34 0 68q32 -34 0 -68",c=B)
 +P("M60 90l34 22l36 -20M94 112v40",c=B)+C(60,90,11,S,B)+C(130,92,11,B,B)+C(94,156,11,'#fff',B)+spark(216,110))

# Businesses: storefront, bags, box, phone, person receiving parcel
save('businesses', ground()
 +R(52,190,214,232,'#fff',rx=2)+P("M36 190l24 -70h198l24 70z",S)+''.join(P(f"M{36+i*41} 190q20 34 41 0",B if i%2==0 else '#fff') for i in range(6))
 +R(78,260,92,82,S)+P("M124 260v82M78 300h92")+R(194,268,50,154)+C(232,348,4,N)+R(104,136,110,30,'#fff')+P("M122 152q8 -10 16 0t16 0t16 0t16 0",c=B)
 +P("M278 422l8 -82h62l8 82z",B)+P("M300 340q0 -30 17 -30t17 30")+P("M338 422l6 -56h44l6 56z",'#fff')+P("M354 366q0 -20 12 -20t12 20")
 +R(330,86,108,192,'#fff',rx=18)+P("M366 102h36")+R(346,122,76,62,S)+P("M366 176l8 -34h20l8 34zM374 142q10 -18 20 0",'#fff')+P("M348 200h60M348 216h40")+R(348,234,72,24,B,B)
 +face(500,214,"M474 208q-2 -38 34 -34q30 6 22 40l12 28q-24 4 -22 -28q-4 -18 -18 -18q-12 16 -28 12z")+P("M470 262q30 -22 60 0l12 88h-84z",S)+P("M478 350l-6 72h-16M524 350l10 72h18")
 +R(416,286,66,52,'#fff',rx=3)+P("M449 286v52M416 300h66",c=B)+P("M476 268q-26 4 -26 30M528 270q4 50 -46 56")+spark(300,150)+spark(560,130))

# Publishers: open book, newspaper, laptop, writer, magazines, globe
save('publishers', ground()
 +P("M40 150q60 -30 112 6q52 -36 112 -6v130q-60 -24 -112 8q-52 -32 -112 -8z",'#fff')+P("M152 156v132")+P("M62 178q36 -10 68 6M62 204q36 -10 68 6M62 230q36 -10 68 6M174 184q34 -16 68 -6M174 210q34 -16 68 -6",c=B)
 +R(318,70,150,170,'#fff',rx=3)+P("M336 94h112",w=9)+R(336,116,52,50,S)+P("M402 120h46M402 138h46M402 156h46M336 188h112M336 206h112M336 222h70",c=B,w=2.6)
 +face(196,318,"M170 310q0 -36 34 -34q28 4 22 38q-12 -22 -26 -18q-10 12 -30 14z")+P("M160 370q36 -26 72 0l8 52h-90z",B)+P("M232 374q28 30 62 22")
 +R(286,300,132,90,'#fff')+R(298,312,108,66,S)+P("M310 328h66M310 344h84M310 360h50")+P("M270 394h164l-8 14h-148z",'#fff')+P("M80 408h380")
 +R(462,386,104,22,B)+R(470,364,96,22,'#fff')+R(458,342,100,22,S)
 +C(528,170,40,'#fff')+P("M488 170h80M528 130q-36 40 0 80q36 -40 0 -80M496 146q32 14 64 0M496 194q32 -14 64 0",c=B)+P("M486 220q-70 50 -40 62M280 130q20 -40 34 -20",c=B,w=2.4)+spark(280,230)+spark(568,80))

# Steps: light line art for the navy band
def light(body): return body.replace(N,'#FFFFFF').replace(S,'#1C2C63').replace('#fff','#0D1A40').replace(B,'#7FA2FF')
vb="0 0 240 160"
save('step-connect',light(R(30,30,110,100,'#fff')+P("M30 54h110")+C(42,42,3,N)+C(54,42,3,N)+P("M48 76h70M48 94h50M48 112h62",c=B)+P("M140 92q30 0 34 -20")+P("M166 48h34l-4 26h-26z",S)+P("M174 48v-18M192 48v-18")+spark(212,104)),vb)
save('step-ready',light(R(44,30,86,104,'#fff')+R(70,20,86,104,'#fff')+P("M86 44h50M86 62h54M86 80h34",c=B)+C(164,108,28,B)+P("M151 108l9 10l18 -20",c='#fff',w=5)+spark(206,44)),vb)
save('step-impact',light(P("M24 134h150M40 134v-34h20v34M76 134v-56h20v56M112 134v-82h20v82",S)+P("M38 76q50 -14 96 -52M120 22l16 0l-4 16",c=B)+C(170,80,30,'none')+P("M192 102l24 28",w=7)+spark(208,36)),vb)
print('ok')
