Add-Type -AssemblyName System.Drawing

$canvas = [System.Drawing.Bitmap]::new(1200, 320, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [System.Drawing.Graphics]::FromImage($canvas)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([System.Drawing.Color]::Transparent)

function Get-IllustrationColor([string]$hex) {
    return [System.Drawing.ColorTranslator]::FromHtml($hex)
}
function Fill-IllustrationPolygon([double[]]$coordinates, [string]$color) {
    $points = [System.Collections.Generic.List[System.Drawing.PointF]]::new()
    for ($i = 0; $i -lt $coordinates.Length; $i += 2) {
        $points.Add([System.Drawing.PointF]::new($coordinates[$i], $coordinates[$i + 1]))
    }
    $brush = [System.Drawing.SolidBrush]::new((Get-IllustrationColor $color))
    $graphics.FillPolygon($brush, $points.ToArray())
    $brush.Dispose()
}
function Fill-IllustrationEllipse([float]$x, [float]$y, [float]$w, [float]$h, [string]$color) {
    $brush = [System.Drawing.SolidBrush]::new((Get-IllustrationColor $color))
    $graphics.FillEllipse($brush, $x, $y, $w, $h)
    $brush.Dispose()
}
function Fill-IllustrationRoundRect([float]$x, [float]$y, [float]$w, [float]$h, [float]$r, [string]$color) {
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $path.AddArc($x, $y, 2*$r, 2*$r, 180, 90)
    $path.AddArc(($x+$w-2*$r), $y, 2*$r, 2*$r, 270, 90)
    $path.AddArc(($x+$w-2*$r), ($y+$h-2*$r), 2*$r, 2*$r, 0, 90)
    $path.AddArc($x, ($y+$h-2*$r), 2*$r, 2*$r, 90, 90)
    $path.CloseFigure()
    $brush = [System.Drawing.SolidBrush]::new((Get-IllustrationColor $color))
    $graphics.FillPath($brush, $path)
    $brush.Dispose()
    $path.Dispose()
}
function Draw-IllustrationLine([float]$x1, [float]$y1, [float]$x2, [float]$y2, [float]$width, [string]$color) {
    $pen = [System.Drawing.Pen]::new((Get-IllustrationColor $color), $width)
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $graphics.DrawLine($pen, $x1, $y1, $x2, $y2)
    $pen.Dispose()
}
function Draw-IllustrationSpark([float]$x, [float]$y, [float]$r, [string]$color) {
    Fill-IllustrationPolygon @($x,($y-$r),($x+0.3*$r),($y-0.3*$r),($x+$r),$y,($x+0.3*$r),($y+0.3*$r),$x,($y+$r),($x-0.3*$r),($y+0.3*$r),($x-$r),$y,($x-0.3*$r),($y-0.3*$r)) $color
}
function Draw-IllustrationPlatform([float]$x, [string]$top, [string]$left, [string]$right) {
    Fill-IllustrationEllipse ($x-118) 265 236 24 '#D8D9C9'
    Fill-IllustrationPolygon @(($x-112),235,$x,201,($x+112),235,$x,271) $top
    Fill-IllustrationPolygon @(($x-112),235,$x,271,$x,281,($x-112),245) $left
    Fill-IllustrationPolygon @($x,271,($x+112),235,($x+112),245,$x,281) $right
}
function Fill-IllustrationGlow([float]$x, [string]$color) {
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $path.AddEllipse(($x-155), 15, 310, 280)
    $brush = [System.Drawing.Drawing2D.PathGradientBrush]::new($path)
    $tone = Get-IllustrationColor $color
    $brush.CenterColor = [System.Drawing.Color]::FromArgb(115, $tone.R, $tone.G, $tone.B)
    $brush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, $tone.R, $tone.G, $tone.B))
    $graphics.FillPath($brush, $path)
    $brush.Dispose()
    $path.Dispose()
}

try {
    Fill-IllustrationGlow 205 '#99C85C'
    Fill-IllustrationGlow 600 '#F0A365'
    Fill-IllustrationGlow 995 '#6DAED9'
    # A dotted path connects the three illustrations.
    for ($x = 245; $x -le 955; $x += 15) {
        $y = 232 + 12 * [Math]::Sin(($x-245) / 95)
        Fill-IllustrationEllipse $x $y 5 5 '#9BAE88'
    }

    # Personal tasks
    Draw-IllustrationPlatform 205 '#D7E9A5' '#A4BE6C' '#7C9A54'
    Fill-IllustrationRoundRect 145 64 112 160 13 '#476B40'
    Fill-IllustrationRoundRect 139 57 112 160 13 '#91B958'
    Fill-IllustrationRoundRect 147 68 96 140 8 '#FFF9E7'
    Fill-IllustrationRoundRect 170 51 50 22 7 '#547D43'
    Fill-IllustrationRoundRect 181 46 28 13 6 '#A6C870'
    foreach ($row in @(94, 128, 162)) {
        Fill-IllustrationRoundRect 158 $row 18 18 4 '#CFE5A4'
        Draw-IllustrationLine 162 ($row+9) 166 ($row+13) 3 '#416B3C'
        Draw-IllustrationLine 166 ($row+13) 173 ($row+5) 3 '#416B3C'
        Draw-IllustrationLine 185 ($row+6) 229 ($row+6) 5 '#6D8659'
        Draw-IllustrationLine 185 ($row+15) 216 ($row+15) 3 '#C4C9A9'
    }
    Draw-IllustrationSpark 93 92 12 '#E6AD4C'
    Draw-IllustrationSpark 278 118 8 '#86A850'

    # Calendar and events
    Draw-IllustrationPlatform 600 '#F6D49B' '#D99B60' '#B97847'
    Fill-IllustrationRoundRect 529 89 150 128 15 '#A95F3E'
    Fill-IllustrationRoundRect 521 81 150 128 15 '#F8E6C9'
    Fill-IllustrationRoundRect 521 81 150 38 13 '#E68C59'
    Fill-IllustrationRoundRect 546 69 9 25 4 '#A85739'
    Fill-IllustrationRoundRect 637 69 9 25 4 '#A85739'
    foreach ($row in @(132, 160)) {
        foreach ($col in @(538, 570, 602, 634)) {
            Fill-IllustrationRoundRect $col $row 20 18 4 '#E6BD8C'
        }
    }
    Fill-IllustrationRoundRect 601 159 22 20 4 '#D96740'
    Draw-IllustrationSpark 488 91 10 '#DB8A43'
    Draw-IllustrationSpark 704 56 13 '#E3A14B'

    # Team collaboration
    Draw-IllustrationPlatform 995 '#C5DDEA' '#8AAFC6' '#628CA9'
    foreach ($person in @(
        @(942, 111, '#76A9C8', '#477B9C', '#F0BF8A'),
        @(1047, 111, '#8CB8D2', '#548BAE', '#EAB285'),
        @(995, 88, '#4E89B2', '#315F85', '#F2C494')
    )) {
        $px = [float]$person[0]
        $py = [float]$person[1]
        Fill-IllustrationRoundRect ($px-26) ($py+37) 52 55 17 $person[3]
        Fill-IllustrationRoundRect ($px-26) ($py+33) 49 52 17 $person[2]
        Fill-IllustrationEllipse ($px-17) ($py-1) 34 38 '#8E6049'
        Fill-IllustrationEllipse ($px-16) $py 32 34 $person[4]
    }
    Draw-IllustrationSpark 1102 84 12 '#659BBE'
    Draw-IllustrationSpark 909 67 8 '#E6AD4C'

    $destination = Join-Path $PSScriptRoot '../assets/images/home-illustration.png'
    $canvas.Save($destination, [System.Drawing.Imaging.ImageFormat]::Png)
} finally {
    $graphics.Dispose()
    $canvas.Dispose()
}
