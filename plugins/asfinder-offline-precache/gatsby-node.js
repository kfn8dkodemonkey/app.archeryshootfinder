const fs = require("fs")
const path = require("path")
const {
  buildCorePrecacheEntries,
  createWorkboxPrecacheAppend,
} = require("../../src/utils/offlineCorePrecache.cjs")

exports.onPostBuild = ({ pathPrefix }) => {
  const publicDir = path.resolve(process.cwd(), "public")
  const appendScriptPath = path.join(
    publicDir,
    ".asfinder-offline-core-precache.js"
  )
  const entries = buildCorePrecacheEntries({ publicDir, pathPrefix })

  fs.writeFileSync(appendScriptPath, createWorkboxPrecacheAppend(entries))
}
