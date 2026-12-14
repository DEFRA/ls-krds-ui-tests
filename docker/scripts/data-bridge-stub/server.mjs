import fs from 'node:fs'
import http from 'node:http'
import { DatabaseSync } from 'node:sqlite'

const PORT = 5566
const FLOCI_URL = (process.env.FLOCI_URL || 'http://floci:4566').replace(
  /\/$/,
  ''
)
const BUCKET = 'krds-test-data'
const DB_FILENAME = 'krds-db_20261214000000.sqlite'
const DB_PATH = `/tmp/${DB_FILENAME}`
const SEED_PATH = '/app/seed.sql'

function buildSqliteDatabase() {
  fs.rmSync(DB_PATH, { force: true })
  const sql = fs.readFileSync(SEED_PATH, 'utf8')
  const db = new DatabaseSync(DB_PATH)
  try {
    db.exec(sql)
  } finally {
    db.close()
  }
  return fs.readFileSync(DB_PATH)
}

async function uploadToFloci(buffer) {
  const bucketUrl = `${FLOCI_URL}/${BUCKET}`
  const objectUrl = `${bucketUrl}/${DB_FILENAME}`

  for (let attempt = 1; attempt <= 20; attempt++) {
    try {
      const bucketRes = await fetch(bucketUrl, { method: 'PUT' })
      if (!bucketRes.ok && bucketRes.status !== 409) {
        throw new Error(`Create bucket failed: ${bucketRes.status}`)
      }

      const objectRes = await fetch(objectUrl, {
        method: 'PUT',
        headers: { 'content-type': 'application/octet-stream' },
        body: buffer
      })
      if (!objectRes.ok) {
        throw new Error(`Upload SQLite failed: ${objectRes.status}`)
      }

      return objectUrl
    } catch (error) {
      if (attempt === 20) {
        throw error
      }
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }
}

const dbBuffer = buildSqliteDatabase()
const downloadUrl = await uploadToFloci(dbBuffer)
process.stdout.write(`Uploaded seeded SQLite database to ${downloadUrl}\n`)

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ status: 'ok' }))
    return
  }

  if (req.url === '/api/etl/staging/sqlite/latest') {
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(
      JSON.stringify({
        objectKey: DB_FILENAME,
        fileName: DB_FILENAME,
        downloadUrl,
        sizeBytes: dbBuffer.length,
        lastModified: new Date().toISOString()
      })
    )
    return
  }

  res.writeHead(404)
  res.end()
})

server.listen(PORT, () => {
  process.stdout.write(`data-bridge-stub listening on :${PORT}\n`)
})
