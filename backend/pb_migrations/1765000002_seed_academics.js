/// <reference path="../pb_data/types.d.ts" />
// Source: horaires Cycle A, Tronc commun de base, pages 1–7 (nov.–déc. 2026).
// Only academic metadata; no original PDF, private contacts, signatures or student data.
migrate((app) => {
  const ensure = (collection, filter, params, values) => {
    const matches = app.findRecordsByFilter(collection, filter, "", 1, 0, params)
    if (matches.length) return matches[0]
    const record = new Record(app.findCollectionByNameOrId(collection))
    for (const key of Object.keys(values)) record.set(key, values[key])
    app.save(record)
    return record
  }
  const year = ensure("academic_years", "name = {:name}", {name:"2026-2027"}, {name:"2026-2027",is_active:true})
  const cycle = ensure("cycles", "name = {:name}", {name:"Cycle A"}, {name:"Cycle A",is_active:true})
  const promotion = ensure("promotions", "academic_year = {:year} && cycle = {:cycle} && slug = {:slug}", {year:year.id,cycle:cycle.id,slug:"tronc-commun"}, {
    name:"Tronc commun",slug:"tronc-commun",academic_year:year.id,cycle:cycle.id,is_active:true
  })
  const entries = [
    ["statut-code-conduite","Statut et code de conduite de l’agent public",["Antoine Muyaya","Mwendambali Mwetaminwa"]],
    ["organisation-finances-budget","Organisation du ministère des Finances et du Budget",["Georges Bowule","Gabriel Khonde"]],
    ["logique","Logique",["Prosper Gubarika Wa Mudi-Wamba"]],
    ["redaction-administrative","Rédaction administrative",["Prosper Gubarika Wa Mudi-Wamba"]],
    ["micro-macroeconomie","Micro et macroéconomie",["Jérôme Kamwanga Masankisi"]],
    ["informatique-excel","Initiation à l’informatique et Excel avancé",["José Wemba Mpoyi Tuku"]],
    ["statistique","Statistique",["Sébastien Malangu Nyema"]],
    ["mathematiques-financieres-documents-commerciaux","Mathématiques financières et documents commerciaux",["Flord Kasongo Kilongozi","Presley Ndumbu Viluka"]],
    ["banque-monnaie-marche-financier","Banque, monnaie et marché financier",["Allegra Kabamba Mbuyi"]],
    ["droit-administratif","Droit administratif",[]],
  ]
  for (const [slug,title,names] of entries) {
    const teachers = names.map(name => ensure("teachers","name = {:name}",{name},{name}).id)
    ensure("courses","promotion = {:promotion} && slug = {:slug}",{promotion:promotion.id,slug},{
      promotion:promotion.id,slug,title,teachers
    })
  }
}, (app) => {
  // Intentionally non-destructive: never delete catalog entries that may have been edited.
  // A rollback of the application does not require removing these reference records.
})
