import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"

const migrationsDir = "database/migrations"
const destructiveSqlPatterns = [
  /\bdrop\s+(?:table|database|index|view)\b/i,
  /\btruncate\b/i,
  /\bdelete\s+from\b/i,
  /\balter\s+table\b[^;]*\bdrop\s+column\b/i,
]

async function collectSqlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map(async function mapEntry(entry) {
      const path = join(dir, entry.name)

      if (entry.isDirectory()) {
        return collectSqlFiles(path)
      }

      return entry.isFile() && entry.name.endsWith(".sql") ? [path] : []
    }),
  )

  return files.flat()
}

function findDestructiveStatement(sql) {
  return destructiveSqlPatterns.find(function matchPattern(pattern) {
    return pattern.test(sql)
  })
}

const files = await collectSqlFiles(migrationsDir)
const violations = []

for (const file of files) {
  const sql = await readFile(file, "utf8")
  const pattern = findDestructiveStatement(sql)

  if (pattern) {
    violations.push(`${file}: matches ${pattern}`)
  }
}

if (violations.length > 0) {
  console.error("Destructive SQL is not allowed in D1 migrations:")
  for (const violation of violations) {
    console.error(`- ${violation}`)
  }
  process.exit(1)
}
