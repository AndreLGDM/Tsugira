# Uso: python scripts/fontes/zero-sem-corte.py <entrada.woff2> <saida.woff2> [...] (requer fontTools e brotli).
# Troca os dois miolos do zero cortado da Atkinson Hyperlegible por um miolo único, vindo do "O" da mesma fonte.
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
def contornos(gs, nome):
    p=RecordingPen(); gs[nome].draw(p); cs=[]; atual=[]
    for op,args in p.value:
        atual.append((op,args))
        if op in ("closePath","endPath"): cs.append(atual); atual=[]
    return cs
def pontos(c): return [pt for _,args in c for pt in args]
def bbox(pts):
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]; return min(xs),min(ys),max(xs),max(ys)
for entrada, saida in zip(sys.argv[1::2], sys.argv[2::2]):
    t=TTFont(entrada); gs=t.getGlyphSet()
    zc=contornos(gs,"zero"); oc=contornos(gs,"O")
    assert len(zc)==3 and len(oc)==2
    x0,y0,x1,y1=bbox(pontos(zc[1])+pontos(zc[2]))
    oin=min(oc,key=lambda c:bbox(pontos(c))[2]-bbox(pontos(c))[0])
    a0,b0,a1,b1=bbox(pontos(oin))
    sx=(x1-x0)/(a1-a0); sy=(y1-y0)/(b1-b0)
    pen=TTGlyphPen(gs)
    for op,args in zc[0]: getattr(pen,op)(*args)
    tp=TransformPen(pen,(sx,0,0,sy,x0-a0*sx,y0-b0*sy))
    for op,args in oin: getattr(tp,op)(*args)
    t["glyf"]["zero"]=pen.glyph()
    t.save(saida); print(saida,"ok")
