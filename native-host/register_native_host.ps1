param(
    [string]$ManifestPath = "$(Resolve-Path .\com.facepilot.native.json)",
    [switch]$AllUsers
)

$manifestFullPath = Resolve-Path -Path $ManifestPath
if (-not (Test-Path $manifestFullPath)) {
    Write-Error "Manifest não encontrado: $ManifestPath"
    exit 1
}

$registryBase = if ($AllUsers) {
    'HKLM:\SOFTWARE\Google\Chrome\NativeMessagingHosts\com.facepilot.native'
} else {
    'HKCU:\SOFTWARE\Google\Chrome\NativeMessagingHosts\com.facepilot.native'
}

New-Item -Path $registryBase -Force | Out-Null
Set-ItemProperty -Path $registryBase -Name '(default)' -Value $manifestFullPath

Write-Host "Host nativo registrado com sucesso."
Write-Host "Manifest: $manifestFullPath"
Write-Host "Chave de registro: $registryBase"

if ($AllUsers) {
    Write-Host "Registro feito em HKLM. É necessário executar o PowerShell como administrador."
} else {
    Write-Host "Registro feito em HKCU para o usuário atual."
}
