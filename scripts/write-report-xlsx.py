"""Targeted XLSX fallback for Windows where Artifact Tool's WASM engine aborts.
Only stdlib; source/submitted reports are never written. Native formulas, styles,
drawings, validations and all unrelated XML remain unchanged. Excel must recalc
formula caches on open; this is explicitly recorded, not claimed as verified.
"""
import json
import os
from pathlib import Path
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape

NS={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
RID='{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'
SHEETS={'W01':'Loi_Moi_Trip','W02':'Lich_Trinh','W03':'Quy_Nhom','W04':'Quy_Nhom','W05':'Quy_Nhom'}

ANSI_ESCAPE=re.compile(r'\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|(?:\x1b\[|\x9b)[0-?]*[ -/]*[@-~]|\x1b[@-_]')

def normalize_text(text):
    """Plain terminal text representable in XML 1.0, for writing AND read-back."""
    text=ANSI_ESCAPE.sub('',text).replace('\r\n','\n').replace('\r','\n')
    return ''.join(ch if (ch in '\n\t' or 0x20<=ord(ch)<=0xD7FF
                         or 0xE000<=ord(ch)<=0xFFFD or 0x10000<=ord(ch)<=0x10FFFF)
                   else ' ' for ch in text)

def sheet_paths(z):
    rels={r.attrib['Id']:r.attrib['Target'] for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    return {s.attrib['name']:(rels[s.attrib[RID]].lstrip('/') if rels[s.attrib[RID]].startswith('/') else 'xl/'+rels[s.attrib[RID]]) for s in ET.fromstring(z.read('xl/workbook.xml')).find('s:sheets',NS)}

def shared_strings(z):
    if 'xl/sharedStrings.xml' not in z.namelist(): return []
    return [''.join(t.text or '' for t in item.findall('.//s:t',NS)) for item in ET.fromstring(z.read('xl/sharedStrings.xml'))]

def cells(raw):
    return {c.attrib['r']:c for c in ET.fromstring(raw).findall('.//s:sheetData/s:row/s:c',NS)}

def value(cell,strings):
    v=cell.find('s:v',NS)
    kind=cell.attrib.get('t')
    if kind=='s': return strings[int(v.text)]
    if kind=='inlineStr': return ''.join(t.text or '' for t in cell.findall('.//s:t',NS))
    if v is None or v.text is None: return None
    if kind in ('str','e'): return v.text
    return float(v.text)

def cell_pattern(address):
    # A self-closing opening tag must NEVER take the paired-tag branch.
    # Otherwise G12/> consumes its neighbours through the next </c>.
    return rf'<(?:\w+:)?c\b[^>]*\br="{re.escape(address)}"[^>]*?(?:/>|(?<!/)>.*?</(?:\w+:)?c>)'

def replace_cell(raw,address,desired):
    pattern=cell_pattern(address)
    found=re.findall(pattern,raw,re.DOTALL)
    if len(found)!=1: raise ValueError('Missing/ambiguous target cell: '+address)
    opening=re.match(r'<(?:\w+:)?c\b[^>]*',found[0]).group(0).rstrip('/')
    prefix=re.match(r'<(\w+:)?c\b',found[0]).group(1) or ''
    opening=re.sub(r'\s+t="[^"]*"','',opening)
    if isinstance(desired,str):
        desired=normalize_text(desired)
        # Escape literal text before encoding Unicode, including literal "&#x...;".
        xml_text=escape(desired).encode('ascii','xmlcharrefreplace').decode('ascii')
        replacement=opening+' t="inlineStr"><'+prefix+'is><'+prefix+'t xml:space="preserve">'+xml_text+'</'+prefix+'t></'+prefix+'is></'+prefix+'c>'
    elif desired is None: replacement=opening+'/>'
    else: replacement=opening+'><'+prefix+'v>'+str(desired)+'</'+prefix+'v></'+prefix+'c>'
    return raw.replace(found[0],replacement,1)

def main(source,plan,target):
    with open(plan,encoding='utf-8') as f: records=json.load(f)
    if Path(source).resolve()==Path(target).resolve(): raise ValueError('Cannot overwrite source')
    if Path(target).exists(): raise FileExistsError(target)
    staged=target+'.unverified'
    with zipfile.ZipFile(source) as original:
        original_bytes={info.filename:original.read(info.filename) for info in original.infolist()}
        paths=sheet_paths(original)
        strings=shared_strings(original)
        changes={}
        for r in records:
            if r['caseId'] not in SHEETS or r['round'] not in (1,2,3): raise ValueError('Invalid selection')
            name=SHEETS[r['caseId']]
            existing=cells(original.read(paths[name]))
            headers=[int(a[1:]) for a,c in existing.items() if re.fullmatch(r'A\d+',a) and value(c,strings)=='Test Case ID']
            if len(headers)!=1: raise ValueError('Missing/duplicate header in '+name)
            matches=[a[1:] for a,c in existing.items() if re.fullmatch(r'A\d+',a) and value(c,strings)==r['caseId']]
            if len(matches)!=1: raise ValueError('Missing/duplicate Test Case ID: '+r['caseId'])
            cols=[('F','G','H'),('I','J','K'),('L','M','N')][r['round']-1]
            if value(existing[cols[0]+str(headers[0])],strings)!='Round '+str(r['round']): raise ValueError('Round header mismatch')
            for col,v in zip(cols,[r['status'],r['date'],r['narrative']]):
                address=col+matches[0]
                key=(name,address)
                if key in changes: raise ValueError('Duplicate update')
                if address not in existing or existing[address].find('s:f',NS) is not None: raise ValueError('Missing/formula target')
                changes[key]=normalize_text(v) if isinstance(v,str) else v
        replacements={}
        for (name,address),v in changes.items():
            path=paths[name]
            raw=replacements.get(path,original.read(path)).decode('utf-8')
            replacements[path]=replace_cell(raw,address,v).encode('utf-8')
        workbook=original.read('xl/workbook.xml').decode('utf-8')
        calc='<calcPr calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/>'
        workbook=re.sub(r'<calcPr\b[^>]*/>',calc,workbook) if '<calcPr' in workbook else workbook.replace('</workbook>',calc+'</workbook>')
        replacements['xl/workbook.xml']=workbook.encode('utf-8')
        with open(staged,'xb') as handle:
            with zipfile.ZipFile(handle,'w',zipfile.ZIP_DEFLATED) as out:
                for info in original.infolist(): out.writestr(info,replacements.get(info.filename,original_bytes[info.filename]))
        with zipfile.ZipFile(staged) as verified:
            assert original.namelist()==verified.namelist()
            for path in original.namelist():
                if path not in replacements: assert original_bytes[path]==verified.read(path),path
            for name,path in paths.items():
                before,after=cells(original_bytes[path]),cells(verified.read(path))
                assert before.keys()==after.keys()
                for address,c in before.items():
                    if (name,address) in changes:
                        got=value(after[address],strings); want=changes[(name,address)]
                        if got!=want and not (isinstance(got,(int,float)) and isinstance(want,(int,float)) and abs(got-want)<1e-9):
                            raise AssertionError((name,address,repr(got),repr(want)))
                        assert c.attrib.get('s')==after[address].attrib.get('s')
                    else: assert ET.tostring(c)==ET.tostring(after[address]),(name,address)
                # Verify every byte outside selected cells, including row heights/objects.
                a,b=original_bytes[path].decode('utf-8'),verified.read(path).decode('utf-8')
                for (sheet,address) in changes:
                    if sheet==name:
                        pattern=cell_pattern(address)
                        a=re.sub(pattern,'<selected/>',a,flags=re.DOTALL)
                        b=re.sub(pattern,'<selected/>',b,flags=re.DOTALL)
                assert a==b,name
        # Windows rename refuses existing destinations. No replacement publication.
        if os.name=='nt': os.rename(staged,target)
        else:
            os.link(staged,target)
            os.unlink(staged)
    with open(Path(target).parent/'verification.json','x',encoding='utf-8') as f:
        json.dump({'readBack':True,'packagePreserved':True,'formulasPreserved':True,
            'rendered':False,'recalculation':'Required on opening in Excel; not verified in native engine',
            'changedCells':[s+'!'+a for s,a in changes]},f,ensure_ascii=False,indent=2)
    print('Verified values, formulas, styles and untouched package parts. Excel recalculation pending.')

if __name__=='__main__': main(*sys.argv[1:])
