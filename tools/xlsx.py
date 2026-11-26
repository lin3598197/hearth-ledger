import zipfile, re, sys
import xml.etree.ElementTree as ET

NS='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'

def load(path):
    z=zipfile.ZipFile(path)
    shared=[]
    if 'xl/sharedStrings.xml' in z.namelist():
        r=ET.fromstring(z.read('xl/sharedStrings.xml'))
        for si in r.findall(NS+'si'):
            shared.append(''.join(t.text or '' for t in si.iter(NS+'t')))
    wb=ET.fromstring(z.read('xl/workbook.xml'))
    rels=ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
    rid2t={r.get('Id'):r.get('Target') for r in rels}
    sheets=[]
    for s in wb.find(NS+'sheets'):
        rid=s.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')
        t=rid2t[rid]
        if not t.startswith('xl/'): t='xl/'+t.lstrip('/')
        sheets.append((s.get('name'), t))
    return z, shared, sheets

def colidx(ref):
    m=re.match(r'([A-Z]+)(\d+)', ref)
    letters, row = m.group(1), int(m.group(2))
    n=0
    for ch in letters: n=n*26+(ord(ch)-64)
    return n-1, row

def rows(z, shared, target):
    root=ET.fromstring(z.read(target))
    for row in root.iter(NS+'row'):
        cells={}
        for c in row.findall(NS+'c'):
            ref=c.get('r'); t=c.get('t')
            if not ref: continue
            ci,_=colidx(ref)
            v=c.find(NS+'v')
            isel=c.find(NS+'is')
            val=None
            if t=='s' and v is not None: val=shared[int(v.text)]
            elif t=='inlineStr' and isel is not None: val=''.join(x.text or '' for x in isel.iter(NS+'t'))
            elif v is not None: val=v.text
            if val is not None: cells[ci]=val
        if cells:
            mx=max(cells)
            yield [cells.get(i,'') for i in range(mx+1)]

if __name__=='__main__':
    path=sys.argv[1]
    z,shared,sheets=load(path)
    want=sys.argv[2] if len(sys.argv)>2 else None
    if not want:
        for i,(n,t) in enumerate(sheets,1): print(i,n,t)
    else:
        for name,t in sheets:
            if want.lower() in name.lower():
                print('### SHEET',name)
                for r in rows(z,shared,t):
                    print(' | '.join(x if not isinstance(x,float) else str(x) for x in r))
