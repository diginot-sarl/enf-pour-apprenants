import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
const browser=await chromium.launch({headless:true})
try{
 const ctx=await browser.newContext({serviceWorkers:'block'}),page=await ctx.newPage()
 let interrupted=false,requests=0,blocked=true
 await page.route('**/api/enf/uploads/chunk',async route=>{requests++;if(blocked&&requests>=2){interrupted=true;await route.abort()}else await route.continue()})
 await page.goto(base+'/#/contribuer')
 await page.getByRole('button',{name:'Accéder à ma promotion'}).click()
 await page.getByRole('heading',{name:'Contribuer',exact:true}).waitFor()
 const select=page.getByRole('combobox',{name:'Cours',exact:true});await select.click();await page.getByRole('option').first().click();assert.ok(await page.locator('input[type=hidden][name=course]').inputValue())
 const tag=randomBytes(6).toString('hex')
 const files=[{name:'lot-a-'+tag+'.pdf',mimeType:'application/pdf',buffer:Buffer.concat([Buffer.from('%PDF-1.4\n'),randomBytes(1048576+55),Buffer.from('\n%%EOF')])},{name:'lot-b-'+tag+'.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n%'+tag+'\n%%EOF')}]
 await page.locator('input[name=files]').setInputFiles(files)
 await page.locator('input[name=consent]').check()
 await page.getByRole('button',{name:'Soumettre la contribution'}).click()
 const panel=page.getByRole('region',{name:'Transferts de documents'})
 await panel.waitFor()
 await page.goto(base+'/#/cours')
 await page.getByRole('heading',{name:'Mes cours',exact:true}).waitFor()
 await panel.getByText(/Interrompu/).first().waitFor({timeout:30000})
 await panel.getByText(/Interrompu/).nth(1).waitFor({timeout:30000})
 blocked=false
 await page.reload()
 await panel.getByRole('button',{name:'Reprendre',exact:true}).first().waitFor()
 while(await panel.getByRole('button',{name:'Reprendre',exact:true}).count())await panel.getByRole('button',{name:'Reprendre',exact:true}).first().click()
 await panel.getByText('Transferts · 2/2',{exact:true}).waitFor({timeout:60000})
 assert.ok(interrupted)
 console.log('Navigateur : transfert multiple, navigation indépendante, coupure et reprise après reload vérifiés.')
}finally{await browser.close()}
