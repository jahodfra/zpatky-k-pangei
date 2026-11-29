import re,json,urllib.request,urllib.parse,concurrent.futures as cf,os
pids=set()
for p in ['dl/coast.gpml','dl/z_ContinentalPolygons/ContinentalPolygons/shapes_continents.gpml']:
    for f in open(p).read().split('<gml:featureMember>')[1:]:
        m=re.search(r'reconstructionPlateId>.*?<gpml:value>(\d+)</gpml:value>',f,re.S)
        if m: pids.add(int(m[1]))
pids=sorted(pids);print(len(pids))
B='https://gws.gplates.org/'
T=','.join(str(t) for t in range(0,205,5))
def get(u):
    for k in range(4):
        try:return json.load(urllib.request.urlopen(B+u,timeout=90))
        except Exception as e: err=e
    raise err
def rot(ch): return get('rotation/get_quaternions?model=MERDITH2021&times=%s&pids=%s'%(T,','.join(map(str,ch))))
out={}
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(rot,[pids[i:i+30] for i in range(0,len(pids),30)]):
        for t,d in r.items(): out.setdefault(str(int(float(t))),{}).update(d)
    json.dump(out,open('rot.json','w'))
    def pb(t): return t,get('topology/plate_boundaries/?model=MERDITH2021&time=%d'%t)
    json.dump({t:r for t,r in ex.map(pb,range(0,205,10))},open('pb.json','w'))
print({t:len(d) for t,d in out.items()})
