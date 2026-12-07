/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  // No public writes in lot 1. Superusers configure the initial catalog.
  const text = (name, required = false, max = 255) => ({ name, type: "text", required, max })
  const relation = (name, collection, multiple = false, required = true) => ({
    name, type: "relation", collectionId: collection.id,
    maxSelect: multiple ? 20 : 1, required, cascadeDelete: false,
  })
  const create = (name, fields, indexes = []) => {
    const collection = new Collection({
      type: "base", name, fields, indexes,
      listRule: "", viewRule: "",
      createRule: null, updateRule: null, deleteRule: null,
    })
    app.save(collection)
    return collection
  }
  const years = create("academic_years", [
    text("name", true, 20), { name: "start_date", type: "date" },
    { name: "end_date", type: "date" }, { name: "is_active", type: "bool" },
  ], ["CREATE UNIQUE INDEX idx_year_name ON academic_years (name)"])
  const cycles = create("cycles", [
    text("name", true), text("description", false, 2000), { name: "is_active", type: "bool" },
  ], ["CREATE UNIQUE INDEX idx_cycle_name ON cycles (name)"])
  const promotions = create("promotions", [
    text("name", true), text("slug", true, 120), relation("academic_year", years),
    relation("cycle", cycles), text("description", false, 2000), { name: "is_active", type: "bool" },
  ], ["CREATE UNIQUE INDEX idx_promotion_slug ON promotions (academic_year, cycle, slug)"])
  const teachers = create("teachers", [text("name", true), text("academic_title")])
  create("courses", [
    text("title", true), text("slug", true, 120), relation("promotion", promotions),
    relation("teachers", teachers, true, false), text("description", false, 4000),
    { name: "status", type: "select", values: ["planned", "ongoing", "completed"], maxSelect: 1 },
  ], ["CREATE UNIQUE INDEX idx_course_promotion_slug ON courses (promotion, slug)"])
}, (app) => {
  // Reverse dependency order. Destructive; use only for local development.
  for (const name of ["courses", "teachers", "promotions", "cycles", "academic_years"]) {
    app.delete(app.findCollectionByNameOrId(name))
  }
})
