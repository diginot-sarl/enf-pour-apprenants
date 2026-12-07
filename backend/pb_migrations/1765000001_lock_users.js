/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  // PocketBase initializes its built-in users collection on a fresh instance.
  const users = app.findCollectionByNameOrId("users")
  users.fields.add(new SelectField({ name: "role", values: ["admin", "moderator"], maxSelect: 1, required: true }))
  users.listRule = null
  users.viewRule = "id = @request.auth.id"
  users.createRule = null
  users.updateRule = null
  users.deleteRule = null
  users.manageRule = null
  users.authRule = 'role = "admin" || role = "moderator"'
  app.save(users)
})
