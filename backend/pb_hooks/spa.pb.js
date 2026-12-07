/// <reference path="../pb_data/types.d.ts" />
// PocketBase serves the compiled Vite application in the production image.
// Existing API and dashboard routes remain more specific than this fallback.
routerAdd("GET", "/{path...}", $apis.static(__hooks + "/../pb_public", true))
