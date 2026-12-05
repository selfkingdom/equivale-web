param(
    [Parameter(Mandatory)][string]$Destino,
    [Parameter(Mandatory, ParameterSetName = 'Rutas')][string[]]$Fondos,
    [Parameter(Mandatory, ParameterSetName = 'Lista')][string]$ListaFondos,
    [string]$Ficha,
    [switch]$IlustracionesGeneradas
)

$ErrorActionPreference = 'Stop'
if ($PSCmdlet.ParameterSetName -eq 'Lista') {
    $Fondos = @(Get-Content -Raw -Encoding utf8 -LiteralPath $ListaFondos | ConvertFrom-Json)
}
Add-Type -AssemblyName System.Drawing
$argumentosNode = @((Join-Path $PSScriptRoot 'demo.mjs'))
if ($Ficha) { $argumentosNode += @('--ficha', $Ficha) }
$json = & node @argumentosNode
if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar el borrador.' }
$laminas = ($json | ConvertFrom-Json).instagram
if ($Fondos.Count -ne $laminas.Count) { throw 'Indica un fondo por lámina y en el mismo orden.' }
$rutas = $Fondos | ForEach-Object { (Resolve-Path -LiteralPath $_).ProviderPath }
$destinoResuelto = (Resolve-Path -LiteralPath $Destino).ProviderPath
$salidas = for ($i = 0; $i -lt $laminas.Count; $i++) {
    Join-Path $destinoResuelto ('{0:00}.jpg' -f ($i + 1))
}
foreach ($salida in $salidas) {
    if (Test-Path -LiteralPath $salida) { throw "Ya existe la lámina: $salida" }
}

$blanco = [System.Drawing.Brushes]::White
$regular = [System.Drawing.Font]::new('Segoe UI', 42, 'Regular', 'Pixel')
$marca = [System.Drawing.Font]::new('Segoe UI', 44, 'Bold', 'Pixel')
$etiqueta = [System.Drawing.Font]::new('Segoe UI', 29, 'Bold', 'Pixel')
$degradado = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Rectangle]::new(0, 0, 1080, 580),
    [System.Drawing.Color]::FromArgb(240, 10, 36, 29),
    [System.Drawing.Color]::FromArgb(0, 10, 36, 29),
    90.0
)
$sombraPie = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(160, 10, 36, 29))
try {
    for ($i = 0; $i -lt $laminas.Count; $i++) {
        $lamina = $laminas[$i]
        $fondo = [System.Drawing.Image]::FromFile($rutas[$i])
        $lienzo = [System.Drawing.Bitmap]::new(1080, 1350)
        $grafico = [System.Drawing.Graphics]::FromImage($lienzo)
        $grande = [System.Drawing.Font]::new('Segoe UI', 104, 'Bold', 'Pixel')
        try {
            $grafico.InterpolationMode = 'HighQualityBicubic'
            $grafico.TextRenderingHint = 'AntiAliasGridFit'
            $escala = [Math]::Max(1080 / $fondo.Width, 1350 / $fondo.Height)
            $ancho = $fondo.Width * $escala
            $alto = $fondo.Height * $escala
            $grafico.DrawImage($fondo, [System.Drawing.RectangleF]::new(
                (1080 - $ancho) / 2, (1350 - $alto) / 2, $ancho, $alto
            ))
            $grafico.FillRectangle($degradado, 0, 0, 1080, 580)
            $grafico.FillRectangle($sombraPie, 0, 1202, 1080, 148)
            $grafico.DrawString($lamina.pie, $etiqueta, $blanco, 68, 62)
            $tamano = $grafico.MeasureString($lamina.cifra, $grande).Width
            if ($tamano -gt 930) {
                $grande.Dispose()
                $grande = [System.Drawing.Font]::new('Segoe UI', (104 * 930 / $tamano), 'Bold', 'Pixel')
            }
            $grafico.DrawString($lamina.cifra, $grande, $blanco, 64, 128)
            $grafico.DrawString($lamina.texto, $regular, $blanco,
                [System.Drawing.RectangleF]::new(68, 275, 930, 220))
            $grafico.DrawString('equivale.', $marca, $blanco, 68, 1243)
            if ($IlustracionesGeneradas) {
                $grafico.DrawString('Ilustración generada', $etiqueta, $blanco, 710, 1261)
            }
            $lienzo.Save($salidas[$i], [System.Drawing.Imaging.ImageFormat]::Jpeg)
        } finally {
            $grande.Dispose()
            $grafico.Dispose()
            $lienzo.Dispose()
            $fondo.Dispose()
        }
        Write-Output $salidas[$i]
    }
} finally {
    $regular.Dispose()
    $marca.Dispose()
    $etiqueta.Dispose()
    $degradado.Dispose()
    $sombraPie.Dispose()
}
