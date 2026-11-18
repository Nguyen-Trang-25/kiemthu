import runpy
import unittest
import json
import tempfile
import zipfile
from pathlib import Path

writer = runpy.run_path(str(Path(__file__).with_name('write-report-xlsx.py')))

class CellReplacementTest(unittest.TestCase):
    def test_terminal_text_roundtrip(self):
        raw='<worksheet xmlns="'+writer['NS']['s']+'"><sheetData><row r="12"><c r="H12"/></row></sheetData></worksheet>'
        original='\x1b[31mLỗi đăng nhập\x1b[0m\r\n\t<expected> & &#x41; 😀\x00\ud800\uffff'
        expected='Lỗi đăng nhập\n\t<expected> & &#x41; 😀   '
        result=writer['replace_cell'](raw,'H12',original)
        self.assertEqual(writer['value'](writer['cells'](result)['H12'],[]),expected)
        self.assertEqual(writer['normalize_text'](expected),expected)

    def test_hyperlink_terminal_escape(self):
        self.assertEqual(writer['normalize_text']('\x1b]8;;https://example.com\x1b\\link\x1b]8;;\x1b\\'),'link')

    def test_export_verifies_normalized_expected_text(self):
        # Minimal package exercises main(), not just the low-level replacement.
        ns=writer['NS']['s']
        with tempfile.TemporaryDirectory() as tmp:
            source=Path(tmp)/'source.xlsx'
            plan=Path(tmp)/'changes.json'
            target=Path(tmp)/'result.xlsx'
            workbook=f'<workbook xmlns="{ns}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Loi_Moi_Trip" sheetId="1" r:id="rId1"/></sheets></workbook>'
            sheet=f'<worksheet xmlns="{ns}"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Test Case ID</t></is></c><c r="F1" t="inlineStr"><is><t>Round 1</t></is></c></row><row r="12"><c r="A12" t="inlineStr"><is><t>W01</t></is></c><c r="F12"/><c r="G12"/><c r="H12" s="2"/><c r="I12"><f>1+1</f><v>2</v></c></row></sheetData></worksheet>'
            with zipfile.ZipFile(source,'w') as z:
                z.writestr('xl/workbook.xml',workbook)
                z.writestr('xl/_rels/workbook.xml.rels','<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>')
                z.writestr('xl/worksheets/sheet1.xml',sheet)
                z.writestr('untouched.bin',b'preserve me')
            before=source.read_bytes()
            plan.write_text(json.dumps([dict(caseId='W01',round=1,status='FAIL',date=46343,narrative='\x1b[31mLỗi\x1b[0m\r\nActual & expected')]),encoding='utf-8')
            writer['main'](str(source),str(plan),str(target))
            self.assertEqual(source.read_bytes(),before)
            with zipfile.ZipFile(target) as z:
                updated=writer['cells'](z.read('xl/worksheets/sheet1.xml'))
                self.assertEqual(writer['value'](updated['H12'],[]),'Lỗi\nActual & expected')
                self.assertEqual(writer['value'](updated['F12'],[]),'FAIL')
                self.assertEqual(z.read('untouched.bin'),b'preserve me')
            self.assertTrue(json.loads((Path(tmp)/'verification.json').read_text())['readBack'])

    def test_empty_cell_preserves_neighbours(self):
        for prefix in ('', 'x:'):
            for ending in ('/>', ' />'):
                with self.subTest(prefix=prefix, ending=ending):
                    raw = (f'<{prefix}c r="G12" s="258"{ending}'
                           f'<{prefix}c r="H12" s="128"/>'
                           f'<{prefix}c r="I12"><{prefix}v>40</{prefix}v></{prefix}c>')
                    result = writer['replace_cell'](raw, 'G12', 46343)
                    self.assertEqual(result[result.index(f'<{prefix}c r="H12"'):],
                                     raw[raw.index(f'<{prefix}c r="H12"'):])
                    self.assertEqual(len(__import__('re').findall(writer['cell_pattern']('G12'),result)),1)
                    writer['replace_cell'](result, 'H12', 'Actual')

    def test_paired_cell_and_duplicate_guard(self):
        raw = '<c r="H12"><v>old</v></c><c r="I12"/>'
        result = writer['replace_cell'](raw,'H12','new')
        self.assertTrue(result.endswith('<c r="I12"/>'))
        with self.assertRaises(ValueError): writer['replace_cell'](raw+raw,'H12','new')

if __name__ == '__main__': unittest.main()
