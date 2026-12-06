#!/usr/bin/env bash
set -euo pipefail

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL is not set" >&2
  exit 1
fi

if ! command -v mysqldump >/dev/null 2>&1; then
  echo "mysqldump is not installed" >&2
  exit 1
fi

mkdir -p backups
timestamp="$(date +%Y%m%d-%H%M%S)"
out="backups/datequest-${timestamp}.sql.gz"

node -e '
const u = new URL(process.env.DATABASE_URL);
console.log([
  u.hostname,
  u.port || "3306",
  decodeURIComponent(u.username),
  decodeURIComponent(u.password),
  u.pathname.replace(/^\//, ""),
].join("\n"));
' | {
  read -r host
  read -r port
  read -r user
  read -r pass
  read -r dbname
  MYSQL_PWD="$pass" mysqldump \
    --host="$host" \
    --port="$port" \
    --user="$user" \
    --single-transaction \
    --routines \
    --triggers \
    "$dbname" | gzip > "$out"
}

echo "Backup saved to $out"
