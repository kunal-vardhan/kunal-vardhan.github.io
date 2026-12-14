# Convert a display instance of the bundled DM Sans font for Three.
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.varLib.instancer import instantiateVariableFont
import json
font=instantiateVariableFont(TTFont('studio/sans.woff2'),{'wght':570,'opsz':40})
glyphs=font.getGlyphSet()
class Outline(BasePen):
 def __init__(self):
  super().__init__(glyphs)
  self.pts=[]
 def p(self,c,*args):
  self.pts.extend([c]+[str(round(x)) for pt in args for x in pt])
 def _moveTo(self,pt):self.p('m',pt)
 def _lineTo(self,pt):self.p('l',pt)
 def _qCurveToOne(self,a,b):self.p('q',b,a)
 def _curveToOne(self,a,b,c):self.p('b',c,a,b)
out={}
for c,g in font.getBestCmap().items():
 if c>126 and c!=8217:continue
 pen=Outline()
 glyphs[g].draw(pen)
 out[chr(c)]={'ha':round(glyphs[g].width),'o':' '.join(pen.pts)}
h=font['hhea']
json.dump({'glyphs':out,'familyName':'Studio display outlines','resolution':font['head'].unitsPerEm,'boundingBox':{'yMax':h.ascent,'yMin':h.descent},'underlineThickness':50},open('studio/type.json','w'),separators=(',',':'))
