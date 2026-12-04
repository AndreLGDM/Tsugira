# Encerra os servidores que o projeto sobe para teste: o Vite (node) de frontend/ e o backend (java do Maven e do
# spring-boot:run) de backend/. So encerra processo cuja linha de comando aponta para a pasta deste repositorio, para
# nao tocar em outros projetos, na IDE nem no navegador do Playwright. Roda ao fim de cada teste no navegador e
# depois de cada merge (decisão do usuário, 2026-12-03).
$raiz = Split-Path -Parent $PSScriptRoot
$frontend = Join-Path $raiz 'frontend'
$backend = Join-Path $raiz 'backend'

$alvos = Get-CimInstance Win32_Process -Filter "Name='node.exe' OR Name='java.exe'" | Where-Object {
    if (-not $_.CommandLine) { return $false }
    $linha = $_.CommandLine.Replace('/', '\')  # o Git Bash passa caminhos com barra normal
    $contem = { param($pasta) $linha.IndexOf($pasta, [StringComparison]::OrdinalIgnoreCase) -ge 0 }
    # só o servidor do Vite (vite\bin\vite.js); os processos do vitest ficam
    if ($_.Name -eq 'node.exe') { return $linha -match 'vite\\bin\\vite\.js' -and (& $contem $frontend) }
    # o spring-boot:run separa a aplicação num java próprio, com classpath num argfile do Temp
    return (& $contem $backend) -or ($linha -match 'br\.com\.tsugira\.TsugiraApplication')
}

if (-not $alvos) {
    Write-Output 'Nenhum servidor do projeto rodando.'
    exit 0
}

foreach ($processo in $alvos) {
    try {
        Stop-Process -Id $processo.ProcessId -Force -ErrorAction Stop
        Write-Output ("Encerrado: {0} {1}" -f $processo.Name, $processo.ProcessId)
    } catch {
        Write-Output ("Saiu antes: {0} {1}" -f $processo.Name, $processo.ProcessId)
    }
}
