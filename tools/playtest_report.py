import json,sys,collections,statistics as S
d=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'results.json'))
modes=[]
[modes.append(m['mode']) for m in d if m['mode'] not in modes]
print(f"{'mode':9}{'n':>4}{'win%':>6}{'2-0':>5}{'2-1':>5}{'1-2':>5}{'0-2':>5}{'t/o':>5}{'real s':>8}{'game s':>8}{'still%':>8}  points you / rival by zone")
for mo in modes:
    ms=[m for m in d if m['mode']==mo]
    sc=collections.Counter((m['wonYou'],m['wonRival']) for m in ms if not m['timeout'])
    z=collections.Counter()
    for m in ms:
        for p in m['pts']:
            z[(p['who'],'dq' if p['dq'] else p['zone'])]+=1
    you=' '.join(f"{k[1]}:{v}" for k,v in sorted(z.items()) if k[0]=='you')
    riv=' '.join(f"{k[1]}:{v}" for k,v in sorted(z.items()) if k[0]=='rival')
    print(f"{mo:9}{len(ms):>4}{100*sum(m['winner']=='you' for m in ms)/len(ms):>6.0f}{sc[(2,0)]:>5}{sc[(2,1)]:>5}{sc[(1,2)]:>5}{sc[(0,2)]:>5}{sum(m['timeout'] for m in ms):>5}{S.median(m['sim'] for m in ms):>8.0f}{S.median(m['game'] for m in ms):>8.1f}{100*S.mean(m['stillFrac'] for m in ms):>8.0f}  {you or '-'} / {riv or '-'}")
an=collections.Counter(a for m in d for a in m['anomalies'])
how=collections.Counter((m['mode'],r['how']) for m in d for r in m.get('rounds',[]))
print('rounds decided by:',{f'{k[0]}/{k[1]}':v for k,v in sorted(how.items())})
print('anomalies:',dict(an) or 'none','| total',len(d),'| timeouts',sum(m['timeout'] for m in d))
