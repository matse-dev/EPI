$ErrorActionPreference = "Stop"

$ProjectRoot = "C:\Users\matse\OneDrive\Monamodi_AI_Projects\MNIS\frontend"

$EnvFile = Join-Path $ProjectRoot ".env.local"

$ApiUrl = "http://localhost:3000/api/ml/forecast/history/archive"

try {
    if (-not (Test-Path $EnvFile)) {
        throw ".env.local file not found."
    }

    $SecretLine = Get-Content $EnvFile |
        Where-Object {
            $_ -match '^\s*ML_ARCHIVE_SECRET\s*='
        } |
        Select-Object -First 1

    if (-not $SecretLine) {
        throw "ML_ARCHIVE_SECRET is not configured."
    }

    $Secret = ($SecretLine -split "=", 2)[1].Trim().Trim('"').Trim("'")

    if ([string]::IsNullOrWhiteSpace($Secret)) {
        throw "ML_ARCHIVE_SECRET is empty."
    }

    $Headers = @{
        Authorization = "Bearer $Secret"
    }

    $Result = Invoke-RestMethod `
        -Uri $ApiUrl `
        -Method POST `
        -Headers $Headers `
        -TimeoutSec 120

    Write-Host "Monthly forecast archive response:"
    Write-Host $Result.message

    if ($Result.archived) {
        Write-Host "Forecast archived successfully."
    }
    else {
        Write-Host "No archive created."
    }
}
catch {
    Write-Host "Monthly forecast archive failed."
    Write-Host $_.Exception.Message
    exit 1
}