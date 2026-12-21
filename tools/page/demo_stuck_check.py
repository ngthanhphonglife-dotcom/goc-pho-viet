import json,collections,sys
trk=json.load(open("/tmp/castq_street/trk.json")); tr=collections.defaultdict(list)
for f in trk:
    for i,x,a,n in f["p"]: tr[(i,n)].append((f["t"],x,a))
st={}
for k,L in tr.items():
    for a in range(len(L)):
        t0,x0,a0=L[a]
        for b in range(a+1,len(L)):
            if L[b][0]-t0>=1200:
                if a0=="walk" and L[b][2]=="walk" and abs(L[b][1]-x0)<3: st.setdefault(k,[]).append(round(t0/1000,1))
                break
print({k:(v[0],v[-1],len(v)) for k,v in st.items()}); sys.exit(1 if st else 0)
