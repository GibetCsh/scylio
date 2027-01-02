# Référence des plongées successives : DecoTengu calcule chaque plongée en entier. Ses tissus passent l'intervalle à l'air
# en surface (79,02 % d'azote, comme sa saturation de départ), puis servent de départ à la plongée suivante.
import json,sys,decotengu
from decotengu.engine import GasMix
from decotengu.model import ZH_L16C_GF
class C(ZH_L16C_GF):
    N2_A=(1.1696,)+ZH_L16C_GF.N2_A[1:]; N2_HALF_LIFE=(5.0,)+ZH_L16C_GF.N2_HALF_LIFE[1:]
    HE_A=(1.6189,)+ZH_L16C_GF.HE_A[1:]; HE_HALF_LIFE=(1.88,)+ZH_L16C_GF.HE_HALF_LIFE[1:]
    N2_B=(0.5578,)+ZH_L16C_GF.N2_B[1:]; HE_B=(0.4770,)+ZH_L16C_GF.HE_B[1:]
AIR=GasMix(0,20.98,79.02,0)
out=[]
for c in json.load(open(sys.argv[1] if len(sys.argv)>1 else 'cases_successives.json')):
    tissues=None; res=None
    try:
        for p in c['dives']:
            e=decotengu.create(); e.model=C(); e.model.gf_low=c['gf'][0]/100; e.model.gf_high=c['gf'][1]/100
            e.add_gas(0,*p['bottom'])
            for o2,he,sw in p['deco']: e.add_gas(sw,o2,he)
            g=e._gas_list[0]; s=e._step_start(e.surface_pressure,g)
            if tissues: s=s._replace(data=s.data._replace(tissues=e.model.load(e.surface_pressure,p['gap'],AIR,0,tissues).tissues))
            td=p['depth']/e.descent_rate
            s=e._step_next(e._step_next_descent(s,td,g),p['time']-td,g)
            del e.deco_table[:]
            for x in e._dive_ascent(s,list(e._gas_list)): last=x
            tissues=last.data
            res={'name':c['name'],'stops':[(round(k.depth),int(k.time)) for k in e.deco_table],'rt':round(last.time,1)}
    except ZeroDivisionError: res={'name':c['name'],'skip':1} # DecoTengu ne sait pas partir d'un premier palier à 3 m ou moins
    out.append(res)
print(json.dumps(out))
