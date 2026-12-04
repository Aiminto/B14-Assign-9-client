Add-Type -AssemblyName System.Drawing

$src = "C:\Users\Administrator\Pictures\Screenshots"
$out = "C:\Users\Administrator\Desktop\batch-14\assignment\Assignment-9\assign-9-client\public\gallery"
New-Item -ItemType Directory -Force -Path $out | Out-Null

# Resolve the six screenshots by modification time — avoids relying on the
# accented "Capture d'cran" filename, which does not survive shell encoding.
$files = Get-ChildItem $src -Filter *.png |
  Where-Object { $_.LastWriteTime -gt (Get-Date).AddHours(-6) } |
  Sort-Object LastWriteTime

$byTime = @{}
foreach ($f in $files) { $byTime[$f.LastWriteTime.ToString("HHmmss")] = $f.FullName }
Write-Host ("found: " + (($files | ForEach-Object { $_.LastWriteTime.ToString("HHmmss") }) -join ", "))

function Resolve-Screenshot([string]$stamp) {
  if ($byTime.ContainsKey($stamp)) { return $byTime[$stamp] }
  return $null
}

$crops = @(
  # Image 1: testimonial couple photo
  @{ n = "hero-couple.png";    s = "214010"; x = 336;  y = 174; w = 335;  h = 355 }

  # Image 2: three hero images (invitation+rings, rings on flowers, couple under arch)
  @{ n = "hero-rings.png";     s = "214048"; x = 735;  y = 2;   w = 138;  h = 133 }
  @{ n = "hero-bouquet.png";   s = "214048"; x = 735;  y = 200; w = 140;  h = 190 }
  @{ n = "hero-arch.png";      s = "214048"; x = 878;  y = 45;  w = 188;  h = 345 }

  # Image 3: five wedding photos
  @{ n = "gallery-1.png";      s = "214124"; x = 20;   y = 112; w = 370;  h = 510 }
  @{ n = "gallery-2.png";      s = "214124"; x = 400;  y = 126; w = 370;  h = 496 }
  @{ n = "gallery-3.png";      s = "214124"; x = 780;  y = 112; w = 370;  h = 510 }
  @{ n = "gallery-4.png";      s = "214124"; x = 1160; y = 112; w = 370;  h = 510 }
  @{ n = "gallery-5.png";      s = "214124"; x = 1540; y = 112; w = 370;  h = 510 }

  # Image 4: three editorial photos
  @{ n = "story-1.png";        s = "214154"; x = 373;  y = 197; w = 315;  h = 340 }
  @{ n = "story-2.png";        s = "214154"; x = 712;  y = 197; w = 315;  h = 340 }
  @{ n = "story-3.png";        s = "214154"; x = 1040; y = 197; w = 315;  h = 340 }

  # Image 5: four gowns
  @{ n = "gown-1.png";         s = "214240"; x = 100;  y = 148; w = 343;  h = 502 }
  @{ n = "gown-2.png";         s = "214240"; x = 560;  y = 148; w = 343;  h = 502 }
  @{ n = "gown-3.png";         s = "214240"; x = 1017; y = 148; w = 343;  h = 502 }
  @{ n = "gown-4.png";         s = "214240"; x = 1477; y = 148; w = 343;  h = 502 }
)

function Save-Crop($img, [int]$x, [int]$y, [int]$w, [int]$h, [string]$dest) {
  $x = [Math]::Max(0, $x)
  $y = [Math]::Max(0, $y)
  $w = [Math]::Min($w, $img.Width - $x)
  $h = [Math]::Min($h, $img.Height - $y)
  if ($w -le 0 -or $h -le 0) { Write-Host "SKIP out of bounds: $dest"; return }

  $rect = New-Object System.Drawing.Rectangle($x, $y, $w, $h)
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), $rect, [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $bmp.Save($dest, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Host "OK $(Split-Path $dest -Leaf)  ${w}x${h}"
}

foreach ($c in $crops) {
  $path = Resolve-Screenshot $c.s
  if (-not $path) { Write-Host "MISSING screenshot $($c.s)"; continue }

  $img = [System.Drawing.Image]::FromFile($path)
  try {
    Save-Crop $img ([int]$c.x) ([int]$c.y) ([int]$c.w) ([int]$c.h) (Join-Path $out $c.n)
  } finally {
    $img.Dispose()
  }
}

# Image 6: horizontal strip of small photos -> usable detail shots
$stripPath = Resolve-Screenshot "214308"
if ($stripPath) {
  $img = [System.Drawing.Image]::FromFile($stripPath)
  try {
    foreach ($s in @(
      @{ n = "detail-1.png"; x = 95 },
      @{ n = "detail-2.png"; x = 560 },
      @{ n = "detail-3.png"; x = 1130 }
    )) {
      Save-Crop $img ([int]$s.x) 62 150 175 (Join-Path $out $s.n)
    }
  } finally {
    $img.Dispose()
  }
} else {
  Write-Host "MISSING strip screenshot 214308"
}
