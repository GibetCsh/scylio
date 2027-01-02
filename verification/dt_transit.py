# Référence avec gaz de transit : DecoTengu le respire de la surface à sa profondeur de passage, puis prend le mélange fond.
# « retake » : aucun gaz de déco ne prend le relais plus bas, le transit est donc repris à la même profondeur à la remontée.
import json,sys,decotengu
from decotengu.model import ZH_L16C_GF
class C(ZH_L16C_GF):
    N2_A=(1.1696,)+ZH_L16C_GF.N2_A[1:]; N2_HALF_LIFE=(5.0,)+ZH_L16C_GF.N2_HALF_LIFE[1:]
    HE_A=(1.6189,)+ZH_L16C_GF.HE_A[1:]; HE_HALF_LIFE=(1.88,)+ZH_L16C_GF.HE_HALF_LIFE[1:]
    N2_B=(0.5578,)+ZH_L16C_GF.N2_B[1:]; HE_B=(0.4770,)+ZH_L16C_GF.HE_B[1:]
out=[]
for c in json.load(open(sys.argv[1] if len(sys.argv)>1 else 'cases_transit.json')):
    e=decotengu.create(); e.model=C(); e.model.gf_low=c['gf'][0]/100; e.model.gf_high=c['gf'][1]/100
    o2,he,sw=c['travel']
    e.add_gas(0,o2,he,travel=True); e.add_gas(sw,*c['bottom'])
    for o,h,s in c['deco']: e.add_gas(s,o,h)
    if c.get('retake'): e.add_gas(sw,o2,he)
    try: steps=list(e.calculate(c['depth'],c['time']))
    except ZeroDivisionError: out.append({'name':c['name'],'skip':1}); continue # DecoTengu ne sait pas partir d'un premier palier à 3 m ou moins
    out.append({'name':c['name'],'stops':[(round(s.depth),int(s.time)) for s in e.deco_table],'rt':round(steps[-1].time,1)})
print(json.dumps(out))
