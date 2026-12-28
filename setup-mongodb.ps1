$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$envFile = Join-Path $projectRoot '.env.local'

if (-not (Test-Path (Join-Path $projectRoot 'package.json'))) {
    throw 'Run this script from the Aether Gallery project folder.'
}

function New-RandomHex([int]$bytes) {
    $buffer = [byte[]]::new($bytes)
    [Security.Cryptography.RandomNumberGenerator]::Fill($buffer)
    return [Convert]::ToHexString($buffer)
}

Write-Host 'Checking MongoDB server on 127.0.0.1:27017...' -ForegroundColor Cyan
$portOpen = Test-NetConnection -ComputerName 127.0.0.1 -Port 27017 -InformationLevel Quiet -WarningAction SilentlyContinue

if (-not $portOpen) {
    $service = Get-Service -Name 'MongoDB' -ErrorAction SilentlyContinue
    if ($service) {
        if ($service.Status -ne 'Running') { Start-Service -Name 'MongoDB' }
    } else {
        $winget = Get-Command winget -ErrorAction SilentlyContinue
        if (-not $winget) {
            throw 'MongoDB server aur winget dono nahi mile. MongoDB Community Server install karein, phir script dobara run karein.'
        }
        Write-Host 'Installing MongoDB Community Server. Windows may ask for install permission...' -ForegroundColor Yellow
        & winget install --id MongoDB.Server --exact --accept-package-agreements --accept-source-agreements
        if ($LASTEXITCODE -ne 0) { throw "MongoDB installation failed (winget exit code $LASTEXITCODE). Run PowerShell as Administrator and retry." }
        $service = Get-Service -Name 'MongoDB' -ErrorAction SilentlyContinue
        if ($service -and $service.Status -ne 'Running') { Start-Service -Name 'MongoDB' }
    }
}

$ready = $false
for ($attempt = 0; $attempt -lt 20; $attempt++) {
    if (Test-NetConnection -ComputerName 127.0.0.1 -Port 27017 -InformationLevel Quiet -WarningAction SilentlyContinue) {
        $ready = $true
        break
    }
    Start-Sleep -Seconds 2
}
if (-not $ready) { throw 'MongoDB install/start ho gaya ho sakta hai, lekin port 27017 ready nahi hua. MongoDB service check karke dobara run karein.' }

$existing = @{}
if (Test-Path $envFile) {
    foreach ($line in Get-Content $envFile) {
        if ($line -match '^\s*([^#=]+?)\s*=\s*(.*)$') { $existing[$matches[1].Trim()] = $matches[2] }
    }
}
$adminUser = if ($existing['ADMIN_USERNAME']) { $existing['ADMIN_USERNAME'] } else { 'admin' }
$adminPassword = if ($existing['ADMIN_PASSWORD'] -and $existing['ADMIN_PASSWORD'] -notmatch '^change-this') { $existing['ADMIN_PASSWORD'] } else { New-RandomHex 18 }
$sessionSecret = if ($existing['ADMIN_SESSION_SECRET'] -and $existing['ADMIN_SESSION_SECRET'].Length -ge 32 -and $existing['ADMIN_SESSION_SECRET'] -notmatch '^replace-with') { $existing['ADMIN_SESSION_SECRET'] } else { New-RandomHex 32 }

$envLines = @(
    'MONGODB_URI=mongodb://127.0.0.1:27017',
    'MONGODB_DB=aether_gallery',
    "ADMIN_USERNAME=$adminUser",
    "ADMIN_PASSWORD=$adminPassword",
    "ADMIN_SESSION_SECRET=$sessionSecret"
)
$managedKeys = @('MONGODB_URI', 'MONGODB_DB', 'ADMIN_USERNAME', 'ADMIN_PASSWORD', 'ADMIN_SESSION_SECRET')
if (Test-Path $envFile) {
    foreach ($line in Get-Content $envFile) {
        if ($line -match '^\s*([^#=]+?)\s*=') {
            $key = $matches[1].Trim()
            if ($key -notin $managedKeys) { $envLines += $line }
        } elseif (-not [string]::IsNullOrWhiteSpace($line)) {
            $envLines += $line
        }
    }
}
[IO.File]::WriteAllLines($envFile, $envLines, [Text.UTF8Encoding]::new($false))

Push-Location $projectRoot
try {
    node -e 'const { MongoClient } = require("mongodb"); (async()=>{const c=new MongoClient("mongodb://127.0.0.1:27017",{serverSelectionTimeoutMS:5000}); try { await c.connect(); await c.db("aether_gallery").command({ping:1}); console.log("MongoDB ping: OK (aether_gallery)"); } finally { await c.close(); } })().catch(e=>{console.error(e.message);process.exit(1)})'
    if ($LASTEXITCODE -ne 0) { throw 'MongoDB port open hai lekin driver ping fail hua. MongoDB service check karein.' }
} finally {
    Pop-Location
}

Write-Host ''
Write-Host 'MongoDB connected and .env.local configured.' -ForegroundColor Green
Write-Host "Admin URL: http://localhost:3000/admin"
Write-Host "Admin username: $adminUser"
Write-Host "Admin password: $adminPassword" -ForegroundColor Yellow
Write-Host 'Password ko save kar lein; dobara run karne par existing password preserve rahega.'
Write-Host 'Start app: npm run dev'
