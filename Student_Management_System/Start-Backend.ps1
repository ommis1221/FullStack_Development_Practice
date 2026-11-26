param(
    [string] $Role = $env:PGUSER,
    [switch] $DatabaseOnly,
    [switch] $UseJar
)

$ErrorActionPreference = 'Stop'
$psql = (Get-Command psql.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if (-not $psql) {
    $install = Get-ChildItem -Path "$env:ProgramFiles\PostgreSQL\*" -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -match '^\d+$' -and (Test-Path -LiteralPath (Join-Path $_.FullName 'bin\psql.exe')) } |
        Sort-Object { [int]$_.Name } -Descending |
        Select-Object -First 1
    if (-not $install) { throw 'Add the PostgreSQL bin directory containing psql.exe to PATH.' }
    $psql = Join-Path $install.FullName 'bin\psql.exe'
}

if (-not $Role) { $Role = Read-Host 'Existing PostgreSQL role' }
if ([string]::IsNullOrWhiteSpace($Role)) { throw 'A PostgreSQL role is required.' }
$port = if ($env:PGPORT) { $env:PGPORT } else { '5432' }
$clientArgs = @('-X', '-w', '-v', 'ON_ERROR_STOP=1', '-h', 'localhost', '-p', $port)
$previousPort = $env:PGPORT
$previousUser = $env:PGUSER
$previousPassword = $env:PGPASSWORD

try {
    $env:PGPORT = $port
    $env:PGUSER = $Role
    $passfile = if ($env:PGPASSFILE) { $env:PGPASSFILE } else { Join-Path $env:APPDATA 'postgresql\pgpass.conf' }
    if (-not $env:PGPASSWORD -and -not (Test-Path -LiteralPath $passfile -PathType Leaf)) {
        $secret = Read-Host 'PostgreSQL password' -AsSecureString
        try { $env:PGPASSWORD = [Net.NetworkCredential]::new('', $secret).Password }
        finally { $secret.Dispose() }
    }

    # Serialize first-time setup by concurrent launches. psql releases the lock on exit.
    @'
SELECT pg_advisory_lock(hashtext('student_management_db.setup'));
SELECT 'CREATE DATABASE student_management_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'student_management_db')
\gexec
'@ | & $psql @clientArgs -q -d postgres -o NUL
    if ($LASTEXITCODE -ne 0) { throw 'Database setup failed. Check the role, password and permission to create the database.' }

    & $psql @clientArgs -d student_management_db -c 'SELECT current_database() AS database, current_user AS connected_as, inet_server_port() AS port, 1 AS connection_check'
    if ($LASTEXITCODE -ne 0) { throw 'The role could not connect to student_management_db.' }
    if ($DatabaseOnly) { return }

    Push-Location -LiteralPath (Join-Path $PSScriptRoot 'backend')
    try {
        if ($UseJar) {
            $project = ([xml](Get-Content -Raw -LiteralPath pom.xml)).project
            $jar = Join-Path target "$($project.artifactId)-$($project.version).jar"
            if (-not (Test-Path -LiteralPath $jar -PathType Leaf)) { throw 'Run .\mvnw.cmd verify in backend to build the application JAR.' }
            $java = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin\java.exe' } else { 'java.exe' }
            & $java -jar $jar '--spring.profiles.active=local'
        }
        else {
            & .\mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=local'
        }
        if ($LASTEXITCODE -ne 0) { throw "Spring Boot exited with code $LASTEXITCODE." }
    }
    finally { Pop-Location }
}
finally {
    $env:PGPORT = $previousPort
    $env:PGUSER = $previousUser
    $env:PGPASSWORD = $previousPassword
}
