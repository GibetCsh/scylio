# Référence du GF de sortie : DecoTengu calcule la plongée, puis on cherche par dichotomie, avec son propre calcul de plafond,
# le plus petit GF qui autorise la surface avec les tissus de la fin de la plongée.
import json,sys,decotengu
from decotengu.model import ZH_L16C_GF
class C(ZH_L16C_GF):
    N2_A=(1.1696,)+ZH_L16C_GF.N2_A[1:]; N2_HALF_LIFE=(5.0,)+ZH_L16C_GF.N2_HALF_LIFE[1:]
    HE_A=(1.6189,)+ZH_L16C_GF.HE_A[1:]; HE_HALF_LIFE=(1.88,)+ZH_L16C_GF.HE_HALF_LIFE[1:]
    N2_B=(0.5578,)+ZH_L16C_GF.N2_B[1:]; HE_B=(0.4770,)+ZH_L16C_GF.HE_B[1:]
out=[]
for c in json.load(open(sys.argv[1] if len(sys.argv)>1 else 'cases.json')):
    try:
        e=decotengu.create(); e.model=C(); e.model.gf_low=c['gf'][0]/100; e.model.gf_high=c['gf'][1]/100
        e.add_gas(0,*c['bottom'])
        for o2,he,sw in c['deco']: e.add_gas(sw,o2,he)
        for last in e.calculate(c['depth'],c['time']): pass
        lo,hi=0.0,2.0
        for _ in range(40):
            m=(lo+hi)/2
            if max(e.model.gf_limit(m,last.data))<=e.surface_pressure: hi=m
            else: lo=m
        out.append({'name':c['name'],'stops':[(round(k.depth),int(k.time)) for k in e.deco_table],'gf':round(hi*100,3)})
    except ZeroDivisionError: out.append({'name':c['name'],'skip':1}) # DecoTengu ne sait pas partir d'un premier palier à 3 m ou moins
print(json.dumps(out))
