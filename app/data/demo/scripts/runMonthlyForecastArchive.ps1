$ErrorActionPreference = "Stop"

$DataDirectory = "C:\Users\matse\OneDrive\Monamodi_AI_Projects\DemoDS"

$SourceFile = Join-Path $DataDirectory "MLOutputs\forecasts_epi_generated.xlsx"

$HistoryDirectory = Join-Path $DataDirectory "MLOutputs\ForecastHistory"

try {
    $Now = Get-Date

    $LastDay = [DateTime]::DaysInMonth(
        $Now.Year,
        $Now.Month
    )

    if (
        $Now.Day -ne $LastDay -or
        $Now.Hour -ne 23 -or
        $Now.Minute -ne 59
    ) {
        Write-Host "Archive permitted only at month-end 23:59."
        exit 0
    }

    if (-not (Test-Path $SourceFile)) {
        throw "Forecast source file not found: $SourceFile"
    }

    New-Item `
        -ItemType Directory `
        -Path $HistoryDirectory `
        -Force | Out-Null

    $Month = $Now.ToString("yyyy-MM")

    $ArchiveFile = Join-Path `
        $HistoryDirectory `
        "EPI_Forecast_History_$Month.xlsx"

    if (Test-Path $ArchiveFile) {
        Write-Host "Archive already exists: $ArchiveFile"
        exit 0
    }

    $SourceStream = [System.IO.File]::Open(
        $SourceFile,
        [System.IO.FileMode]::Open,
        [System.IO.FileAccess]::Read,
        [System.IO.FileShare]::Read
    )

    try {
        $DestinationStream = [System.IO.File]::Open(
            $ArchiveFile,
            [System.IO.FileMode]::CreateNew,
            [System.IO.FileAccess]::Write,
            [System.IO.FileShare]::None
        )

        try {
            $SourceStream.CopyTo($DestinationStream)
        }
        finally {
            $DestinationStream.Dispose()
        }
    }
    finally {
        $SourceStream.Dispose()
    }

    Write-Host "Monthly forecast archived successfully."
    Write-Host $ArchiveFile
}
catch {
    Write-Host "Monthly forecast archive failed."
    Write-Host $_.Exception.Message
    exit 1
}