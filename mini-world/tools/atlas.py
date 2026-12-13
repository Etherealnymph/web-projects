"""Rebuild the optional offline cartography from public vector and terrain data.
Python 3 + mapbox-vector-tile, pyshp, shapely, Pillow, numpy, requests.
Use --fetch to fill an empty cache. Keep the corresponding attribution with the data.
"""
import argparse,sys,json,math,concurrent.futures
from pathlib import Path
parser=argparse.ArgumentParser()
parser.add_argument('cache',type=Path)
parser.add_argument('--fetch',action='store_true')
parser.add_argument('--only',default='')
args=parser.parse_args()
d=args.cache
d.mkdir(exist_ok=True,parents=True)
sys.path.insert(0,str(d/'deps'))
import requests, numpy as np, shapefile
from shapely.geometry import box,shape
from shapely.affinity import affine_transform
from shapely import clip_by_rect
import mapbox_vector_tile as vt
from PIL import Image
from base64 import b64encode
output=Path(__file__).resolve().parents[1]/'js'
def xy(lon,lat,z):
 return int((lon+180)/360*2**z),int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*2**z)
def fetch(kv):
 k,url=kv
 try:
  if (d/k).is_file():return
  r=requests.get(url,timeout=25,headers={'User-Agent':'MiniWorldMapBuilder/1.0 (local educational game)'})
  if r.ok:(d/k).write_bytes(r.content)
  print(k,r.status_code,len(r.content),flush=True)
 except Exception as e:print(k,str(e)[:160])
def request(urls):
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(fetch,urls.items()))

AREAS={
  'uestc':(103.9294,30.75342,1100,900),
  'zh1z':(113.52273,22.2829,460,460),
  'forbidden':(116.3909,39.91635,560,700),
  'beijing':(116.394,39.912,2300,3900),
  'washington':(-77.0353,38.8895,2750,1900),
  'tokyo':(139.7564,35.671,2260,2780)
}
def coverage(lon,lat,ew,ns,z):
 dl=ew/(111195*math.cos(math.radians(lat)))
 dy=ns/111195
 a,b=xy(lon-dl,lat+dy,z)
 c,e=xy(lon+dl,lat-dy,z)
 return [(z,x,y)for x in range(a,c+1)for y in range(b,e+1)]
def alltiles():
 out=set()
 for name,r in AREAS.items():
  out.update(coverage(*r,14))
  if name in ('beijing','tokyo','washington'):out.update(coverage(*r[:2],16400,16400,11))
 return sorted(out,reverse=True)

RELIEF={'earth':(0,0,179.99,85,3),'taiwan':(120.98,23.65,2.38,2.37,8),'japan':(137.48,35.74,13.4,10.85,6)}
def demkeys():
 out=set()
 for lon,lat,a,b,level in RELIEF.values():
  i,k=xy(lon-a,lat+b,level);j,l=xy(lon+a,lat-b,level)
  out.update((level,x,y)for x in range(i,j+1)for y in range(k,l+1))
 return sorted(out,reverse=True)
if args.fetch:
 request({'gis.json':'https://tiles.openfreemap.org/planet',
          'land.zip':'https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_land.zip',
          'road.json':'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_roads.geojson'})
 template=json.loads((d/'gis.json').read_text(encoding='utf8'))['tiles'][0]
 request({f'{z}-{x}-{y}.pbf':template.format(z=z,x=x,y=y) for z,x,y in alltiles()})
 request({f'h{z}-{x}-{y}.png':f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png' for z,x,y in demkeys()})

def pieces(g):
 if g.is_empty:return
 if g.geom_type in ('LineString','Polygon'):yield g
 elif hasattr(g,'geoms'):
  for sub in g.geoms:yield from pieces(sub)
def coords(points):
 result=[]
 for x,y in points.coords:
  point=[round(x*2)/2,round(y*2)/2]
  if result[-2:]!=point:result+=point
 if result[:2]==result[-2:]:result=result[:-2]
 return [int(v)if v.is_integer()else v for v in result]
def add(a,k,p,tolerance,minarea=8):
 if p.is_empty:return
 poly=p.geom_type=='Polygon'
 if (poly and p.area<minarea)or(not poly and p.length<1):return
 p=p.simplify(tolerance)
 if poly:
  out=coords(p.exterior)
  if len(out)<6:return
  holes=[coords(h)for h in p.interiors if h.length>10]
  a.append([k,out,*[h for h in holes if len(h)>=6]])
 else:
  out=coords(p)
  if len(out)>=4:a.append([k,out])

def category(layer,attrs,z):
 c=attrs.get('class')
 if layer=='building':
  if z!=14 or attrs.get('render_min_height',0)>0:return
  return max(3,min(295,round(attrs.get('render_height',0) or 8)))
 if layer=='landuse':
  if c in ['track','pitch','stadium','playground']:return 'pitch'
  if c in ['park','cemetery','garden','grass']:return 'park'
  if c in ['school','university','college','hospital']:return 'quad'
 if layer=='landcover':
  if c in ['wood','grass','farmland','park']:return 'park'
 if layer=='water' and c!='swimming_pool':return 'water'
 if layer=='waterway' and c in ['river','canal']:return 'stream'
 if layer!='transportation' or attrs.get('brunnel')=='tunnel':return
 if c in ['motorway','trunk','primary']:return 'avenue'
 if c in ['secondary','tertiary']:return 'street'
 if c in ['rail','light_rail','transit']:return 'rail'
 if z==14:
  if c in ['minor','service','residential','unclassified']:return 'lane'
  if c in ['path','track','pedestrian']:return 'path'

# Interactive sections occupy a portion of a larger campus building. Clip that
# portion plus an approach to the south, preserving side wings and courtyards.
SCHOOLS={
 'uestc':[['主教学楼',-435,515,48,22,24],['图书馆',-298,82,44,22,20],
          ['品学楼',184,-53,44,20,16],['立人楼',65,268,36,18,16]],
 'zh1z':[['主教学楼',54,-10,46,16,16],['教学区西楼',-99,9,26,14,12],
         ['教学区南楼',24,59,42,16,16]]
}
def school_yards(rows):
 from shapely.ops import unary_union
 parts=[]
 for label,x,z,w,d,h in rows:
  parts.extend([box(x-w/2-3,z-d/2-3,x+w/2+4,z+d/2+14),
                box(x-8,z,x+9,z+ (49 if label=='主教学楼' and x>0 else 70))])
 return unary_union(parts)
def section(name,r):
 schools=SCHOOLS.get(name)
 yards=school_yards(schools) if schools else None
 lon,lat,ew,ns=r
 scale=math.cos(math.radians(lat))*111195
 center=box(-ew,-ns,ew,ns)
 urban=name in ('beijing','washington','tokyo')
 rows=[]
 for z in ([11,14] if urban else [14]):
  clip=box(-16384,-16384,16384,16384).difference(center) if z==11 else center
  n=2**z
  for _,x,y in coverage(lon,lat,*([16400,16400]if z==11 else [ew,ns]),z):
   raw=(d/f'{z}-{x}-{y}.pbf').read_bytes()
   layers=vt.decode(raw,default_options={'y_coord_down':True})
   left=(x/n*360-180-lon)*scale
   width=360/n*scale
   def north(k):return (lat-math.degrees(math.atan(math.sinh(math.pi*(1-2*k/n)))))*111195
   top=north(y)
   depth=north(y+1)-top
   cut=clip.intersection(box(left,top,left+width,top+depth))
   for key in ['landuse','landcover','water','waterway','transportation','building']:
    for f in layers.get(key,{}).get('features',[]):
     kind=category(key,f['properties'],z)
     if not kind:continue
     p=shape(f['geometry'])
     if p.is_empty:continue
     for q in pieces(clip_by_rect(p,0,0,4096,4096)):
      ispoly=q.geom_type=='Polygon'
      if ispoly and key in ['transportation','waterway']:continue
      if not ispoly and key not in ['transportation','waterway']:continue
      q=affine_transform(q,[width/4096,0,0,depth/4096,left,top])
      if not q.is_valid:q=q.buffer(0)
      if cut.disjoint(q):continue
      if key=='building':
       if q.area < (80 if urban else 15):continue
       # Exclude open slab fragments. Footprints include their courtyards.
       if q.area>75000:continue
       if yards is not None and q.intersects(yards):q=q.difference(yards)
      for g in pieces(q if cut.contains(q)else cut.intersection(q)):
       if ispoly!=(g.geom_type=='Polygon'):continue
       tol=5 if z==11 else (.9 if urban else .55)
       add(rows,kind,g,tol)
 print(name,len(rows),sum(isinstance(r[0],int)for r in rows),flush=True)
 return dict(center=[lon,lat],limit=[ew,ns],schools=schools,features=rows)
def write(name,data,source):
 txt=json.dumps(data,ensure_ascii=False,separators=(',',':'))
 (output/f'atlas-{name}.js').write_text('/* '+source+' | tools/atlas.py | DATA_SOURCES.md */\nwindow.MW.atlas'+name.capitalize()+'='+txt+';\n',encoding='utf8')
if args.only in ('','streets'):
 write('streets',{k:section(k,r)for k,r in AREAS.items()},'Map data (c) OpenStreetMap contributors, ODbL 1.0, OpenMapTiles / OpenFreeMap')

def grid(name):
 lon,lat,ew,ns,z=RELIEF[name]
 n=2**z
 w,h=(1025,513)if name=='earth' else (513,513)
 if name=='earth':ew,ns=180,90
 lonv=np.linspace(lon-ew,lon+ew,w)
 latv=np.linspace(lat+ns,lat-ns,h).clip(-85,85)
 xx=((lonv+180)/360*n*256).astype(int).clip(0,n*256-1)
 yy=((1-np.arcsinh(np.tan(np.radians(latv)))/np.pi)*.5*n*256).astype(int).clip(0,n*256-1)
 raw=np.zeros((h,w),dtype='<i2')
 for x in set(xx//256):
  for y in set(yy//256):
   ii=np.where(xx//256==x)[0];jj=np.where(yy//256==y)[0]
   tile=np.asarray(Image.open(d/f'h{z}-{x}-{y}.png'))
   pts=tile[np.ix_(yy[jj]%256,xx[ii]%256)].astype('i')
   raw[np.ix_(jj,ii)]=pts[:,:,0]*256+pts[:,:,1]-32768
 return dict(width=w,height=h,levels=b64encode(raw.tobytes()).decode())
def regions():
 from shapely.ops import unary_union
 land=[]
 for obj in shapefile.Reader(str(d/'land.zip')).shapes():
  land.extend(pieces(shape(obj.__geo_interface__)))
 routes=json.loads((d/'road.json').read_text(encoding='utf8'))['features']
 maps={}
 for name,(lon,lat,ew,ns,z) in RELIEF.items():
  m=grid(name)
  maps[name]=m
  if name=='earth':
   rings=[]
   for p in land:
    if p.area<.002:continue
    poly=p.simplify(.018)
    rings.append([round(u*1000) for pt in poly.exterior.coords for u in pt])
   m['rings']=rings
   continue
  scale=100 if name=='taiwan'else 450
  sx=111195*math.cos(math.radians(lat))/scale
  sy=111195/scale
  clip=box(lon-ew,lat-ns,lon+ew,lat+ns)
  def local(g):return affine_transform(g,[sx,0,0,-sy,-lon*sx,lat*sy])
  rows=[]
  for p in pieces(unary_union([p.intersection(clip) for p in land if p.intersects(clip)])):
   add(rows,'land',local(p),1.3)
  for f in routes:
   a=f['properties']
   if a['continent']!='Asia' or 'Ferry' in a['type']:continue
   p=shape(f['geometry'])
   if not p.intersects(clip):continue
   for line in pieces(p.intersection(clip)):
    add(rows,'lane' if a['expressway'] else 'path',local(line),2.3)
  m.update(center=[lon,lat],scale=scale,limit=[round(ew*sx),round(ns*sy)],features=rows)
  print(name,len(rows))
 write('relief',maps,'Natural Earth and Mapzen Terrarium / USGS / NOAA')
if args.only in ('','relief'):regions()
