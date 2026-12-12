import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const read = (path) => readFile(new URL('../'+path, import.meta.url), 'utf8')
test('version et configuration shadcn', async () => {
  const pkg = JSON.parse(await read('package.json'))
  assert.equal(pkg.version, '1.4.4')
  assert.ok(pkg.dependencies['@fontsource-variable/instrument-sans'])
  const config = JSON.parse(await read('components.json'))
  assert.equal(config.tailwind.css, 'src/index.css')
})
test('navigation et thèmes prévus', async () => {
  const nav = await read('src/app/navigation.ts')
  for(const path of ['/cours','/supports','/horaires','/travaux-pratiques','/communiques','/contribuer','/admin']) assert.ok(nav.includes(path))
  const css = await read('src/index.css')
  assert.ok(!css.includes(':root.dark'))
  assert.ok(css.includes('color-scheme: light'))
  assert.ok(css.includes('Instrument Sans Variable'))
})
test('logo incorporé et absence de dépendance à une URL distante', async () => {
  const bytes = await readFile(new URL('../src/assets/branding/logo-enf-ok.webp', import.meta.url))
  assert.equal(bytes.toString('ascii',0,4),'RIFF')
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
  assert.equal(bytes.length,bytes.readUInt32LE(4)+8)
  const brand=await read('src/components/shared/brand.tsx')
  assert.ok(brand.includes('logo-enf-ok.webp'))
  assert.ok(!brand.includes('http://')&&!brand.includes('https://'))
})

test('lock npm synchronisé avec la version applicative', async()=>{const pkg=JSON.parse(await read('package.json'));const lock=JSON.parse(await read('package-lock.json'));assert.equal(lock.version,pkg.version);assert.equal(lock.packages[''].version,pkg.version);assert.deepEqual(lock.packages[''].dependencies,pkg.dependencies);assert.deepEqual(lock.packages[''].devDependencies,pkg.devDependencies)})

test('Mage Icons et ressources du concepteur',async()=>{const pkg=JSON.parse(await read('package.json'));assert.ok(!pkg.dependencies['bootstrap-icons']);assert.match(await read('src/components/shared/icons.tsx'),/mage-data/);assert.match(await read('public/licenses/mage-icons.txt'),/Apache License/);assert.ok(!pkg.dependencies['lucide-react']);assert.match(await read('public/favicon.svg'),/rx="48"/);const portrait=await readFile(new URL('../src/assets/branding/aaron-dizele.webp',import.meta.url));assert.equal(portrait.length,portrait.readUInt32LE(4)+8);assert.match(await read('src/pages/ModulePage.tsx'),/Aaron DIZELE KAFUTSHI/)})

test('initialisation des promotions sans refetch prématuré',async()=>{const welcome=await read('src/features/academics/WelcomePage.tsx');const provider=await read('src/features/academics/promotion-context.tsx');assert.ok(!welcome.includes('useEffect'));assert.ok(!provider.includes('q.refetch()'));assert.match(provider,/promotions\.initiate\(undefined,\{subscribe:false,forceRefetch:true\}\)/)})

test('contribution sur une page et intitulé facultatif',async()=>{const s=await read('src/features/contributions/ContributionPage.tsx');assert.ok(!s.includes('setStep'));assert.ok(!s.includes('name="title" required'));assert.match(s,/Intitulé \(facultatif\)/)})

test('champ fichier et lecteur PDF dédié',async()=>{const form=await read('src/features/contributions/ContributionPage.tsx');assert.match(form,/MultiFileInput/);const input=await read('src/components/shared/FileInputField.tsx');assert.match(input,/name="file"/);assert.match(input,/setCustomValidity/);const course=await read('src/features/academics/CoursePage.tsx');assert.ok(!course.includes('BookOpen'));const detail=await read('src/features/resources/ResourcePage.tsx');assert.match(detail,/Lire le PDF/);assert.ok(!detail.includes('<iframe'));const reader=await read('src/features/resources/PdfReaderPage.tsx');assert.match(reader,/h-dvh/);assert.match(reader,/PromotionMismatch/);assert.match(reader,/download:true/);assert.match(reader,/<iframe/)})

test('file de transferts persistante et indépendante de la navigation',async()=>{const q=await read('src/features/uploads/queue.ts');assert.match(q,/indexedDB\.open/);assert.match(q,/file\.slice\(offset,offset\+reply.chunk_size\)/);assert.match(q,/AbortController/);assert.match(await read('src/App.tsx'),/<AppContent\/><TransferPanel\/>/);assert.match(await read('src/features/uploads/MultiFileInput.tsx'),/multiple accept/)})

test('TP centré sur le fichier et communiqué sans texte',async()=>{const s=await read('src/features/contributions/ContributionPage.tsx');assert.ok(!s.includes('name="instructions"'));assert.ok(!s.includes('name="submission_method"'));assert.match(s,/grouped required\/>/);assert.ok(!/name="content"[^>]*\brequired\b/.test(s))})

test('fréquentation sans identifiant de contenu',async()=>{const s=await read('src/features/audience/track.ts');assert.match(s,/sessionStorage/);assert.match(s,/globalPrivacyControl/);assert.match(s,/body:\{session:id,section:page\}/);assert.match(await read('src/features/admin/AdminPage.tsx'),/AudiencePage compact/)})

test('confidentialité accessible sans encombrer les pages publiques',async()=>{for(const path of ['src/layouts/PublicLayout.tsx','src/features/academics/WelcomePage.tsx']){const s=await read(path);assert.ok(!s.includes('PrivacyNotice'));assert.match(s,/href="#\/confidentialite"/)}const app=await read('src/App.tsx');assert.ok(app.indexOf("if(path==='/confidentialite')return <Suspense")<app.indexOf("if(path==='/bienvenue'||path==='/promotions'||!promotion.selected)return"));assert.match(await read('src/features/audience/PrivacyPage.tsx'),/<PrivacyNotice\/>/);assert.match(await read('src/features/audience/track.ts'),/if\(path==='\/confidentialite'\)/)})

test('header mobile sur une rangée',async()=>{const layout=await read('src/layouts/PublicLayout.tsx');const brand=await read('src/components/shared/brand.tsx');assert.match(layout,/flex-nowrap/);assert.match(layout,/<Brand compactHeader/);assert.match(brand,/min-w-0 flex-1/);assert.match(layout,/h-11 min-w-11/);assert.match(layout,/h-11 w-11/)})

test('backoffice responsive : header fixe et navigation escamotable',async()=>{const s=await read('src/layouts/AdminLayout.tsx');assert.match(s,/data-testid="admin-header" className="fixed/);assert.match(s,/showModal\(\)/);assert.match(s,/aria-expanded=\{open\}/);assert.match(s,/aria-current=\{path===url/);assert.match(s,/lg:flex/);assert.match(s,/onLogout/);assert.match(s,/overflow-y-auto/);assert.match(s,/x.path!==\x27\/admin\/audience\x27\|\|admin/);})

test('carte de bienvenue avec la photo réelle ENF locale',async()=>{const home=await read('src/pages/HomePage.tsx');assert.match(home,/enf-campus\.webp/);assert.match(home,/data-testid="home-hero"/);assert.match(home,/truncate whitespace-nowrap/);const b=await readFile(new URL('../src/assets/branding/enf-campus.webp',import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.length,11050);assert.equal(b.readUInt32LE(4)+8,b.length);assert.equal((await import('node:crypto')).createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),'b5a23c13ba7e8a35a32c71d4f96feac4e2085c22')})

test('page juridique et réglages uniquement dans la page dédiée',async()=>{for(const p of ['src/pages/HomePage.tsx','src/features/academics/WelcomePage.tsx','src/layouts/PublicLayout.tsx'])assert.ok(!(await read(p)).includes('AnalyticsConsent'));const legal=await read('src/features/audience/PrivacyPage.tsx');assert.match(legal,/Conditions d’utilisation/);assert.match(legal,/Politique de confidentialité/i);assert.match(legal,/<AnalyticsConsent settings\/>/);assert.match(legal,/mailto:aldizele@gmail.com/);assert.match(await read('src/features/audience/googleAnalytics.ts'),/googleChoice\(\)==='yes'/);assert.match(await read('src/features/audience/track.ts'),/if\(optedOut\(\)\|\|navigator.doNotTrack/);assert.match(await read('public/guide.html'),/href="\/#\/confidentialite"/)})

test('backoffice : identité dédiée, barre d’outils compacte et journal tabulaire',async()=>{const layout=await read('src/layouts/AdminLayout.tsx'),manage=await read('src/features/admin/ManagePage.tsx'),admin=await read('src/features/admin/AdminPage.tsx');assert.match(layout,/logo-enf-ok\.webp/);assert.match(layout,/variant="destructive"/);assert.doesNotMatch(layout,/Administration <span/);assert.match(manage,/sm:max-w-sm/);assert.match(manage,/<Search size=/);assert.doesNotMatch(manage,/<h2[^>]*>\{schema\.label\}/);assert.match(admin,/<table aria-label="Journal des actions"/);})

test('backoffice : éditeur et import dans un drawer modal accessible',async()=>{const drawer=await read('src/features/admin/AdminDrawer.tsx');assert.match(drawer,/showModal\(\)/);assert.match(drawer,/onCancel=/);assert.match(drawer,/SelectPortalContext.Provider/);for(const file of ['Editor','ImportForm']){const s=await read('src/features/admin/'+file+'.tsx');assert.match(s,/<AdminDrawer /);assert.match(s,/busy=\{state.isLoading\}/);assert.match(s,/overflow-y-auto/);assert.match(s,/<footer /);assert.match(s,/disabled=\{state.isLoading\}/)}assert.match(await read('src/components/ui/select.tsx'),/Portal container=\{container\?\?undefined\}/)})

test('portail : cartes secondaires en pointillés et partage compact',async()=>{const pwa=await read('src/features/pwa/PwaControls.tsx'),schedule=await read('src/features/information/SchedulePage.tsx'),share=await read('src/components/shared/ShareActions.tsx');assert.match(pwa,/waiting&&<div[^>]*border-dashed/);assert.match(schedule,/s.currentData\?\.map\(x=><Card[^>]*border-dashed/);assert.equal((share.match(/size="sm"/g)||[]).length,3);assert.match(share,/<WhatsAppIcon /);assert.match(await read('src/components/ui/button.tsx'),/sm: 'min-h-9/);})

test('navigation mobile flottante et translucide',async()=>{const layout=await read('src/layouts/PublicLayout.tsx'),css=await read('src/index.css');assert.match(layout,/enf-floating-nav fixed/);assert.match(layout,/enf-floating-menu fixed/);assert.match(layout,/rounded-full/);assert.match(layout,/<Icon size=\{21\} colored\/>/);assert.match(layout,/pb-\[var\(--enf-mobile-nav-clearance\)\]/);assert.match(css,/backdrop-filter: blur\(18px\)/);assert.match(css,/safe-area-inset-bottom/);assert.match(css,/max-width: 35rem/);assert.match(await read('src/features/uploads/TransferPanel.tsx'),/bottom-\[var\(--enf-mobile-nav-clearance\)\]/)})
