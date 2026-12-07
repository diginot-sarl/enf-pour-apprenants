import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resourceForm } from '../../scripts/import-resource.mjs'
import { createHash } from 'node:crypto'
test('empreinte calculée sur les octets, brouillon par défaut',()=>{
 const bytes=Buffer.from([0,255,128,1])
 const form=resourceForm({course:'abc123',title:'Test',category:'notes',filename:'support.pdf',bytes})
 assert.equal(form.get('checksum'),createHash('sha256').update(bytes).digest('hex'))
 assert.equal(form.get('status'),'draft')
 assert.equal(form.get('size_bytes'),'4')
 assert.equal(form.get('mime_type'),'application/pdf')
})
test('format interdit et taille vide rejetés',()=>{
 const args={course:'abc123',title:'Test',category:'notes',filename:'test.exe',bytes:Buffer.from('x')}
 assert.throws(()=>resourceForm(args),/Format/)
 assert.throws(()=>resourceForm({...args,filename:'test.pdf',bytes:Buffer.alloc(0)}),/Taille/)
})
