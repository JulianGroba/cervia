# Levanta un Postgres 16 en Docker, aplica stub + migración + seed + smoke test.
# Uso: pwsh scripts/test-supabase.ps1
$ErrorActionPreference = "Stop"

$raiz = Split-Path -Parent $PSScriptRoot
$contenedor = "cervia-pg"

function Limpiar {
  docker rm -f $contenedor 2>$null | Out-Null
}

Limpiar
docker run --name $contenedor -e POSTGRES_PASSWORD=cervia -p 55432:5432 -d postgres:16 | Out-Null

$listo = $false
for ($i = 0; $i -lt 40; $i++) {
  $r = docker exec $contenedor pg_isready -U postgres 2>&1
  if ($r -match "accepting connections") { $listo = $true; break }
  Start-Sleep -Seconds 2
}
if (-not $listo) { Limpiar; throw "Postgres no arrancó" }

docker cp (Join-Path $raiz "supabase/test/stub-local.sql") "${contenedor}:/tmp/stub.sql" | Out-Null
docker cp (Join-Path $raiz "supabase/migrations/20261129000100_init.sql") "${contenedor}:/tmp/init.sql" | Out-Null
docker cp (Join-Path $raiz "supabase/seed.sql") "${contenedor}:/tmp/seed.sql" | Out-Null
docker cp (Join-Path $raiz "supabase/test/smoke.sql") "${contenedor}:/tmp/smoke.sql" | Out-Null

docker exec -e PGPASSWORD=cervia $contenedor psql -U postgres -d postgres -v ON_ERROR_STOP=1 `
  -f /tmp/stub.sql -f /tmp/init.sql -f /tmp/seed.sql -f /tmp/smoke.sql

$codigo = $LASTEXITCODE
Limpiar

if ($codigo -ne 0) { throw "La validación de Supabase falló (código $codigo)" }
Write-Host "Validación de Supabase OK" -ForegroundColor Green
