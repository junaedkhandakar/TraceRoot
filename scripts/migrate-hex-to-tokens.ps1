# One-off migration: replace legacy hex literals with semantic design tokens.
# Maps each historical colour to the Tailwind v4 utility that now owns that role.
param(
  [string]$Root = "d:\projects\Hackathon\TraceRoot"
)

$ErrorActionPreference = "Stop"

# role -> tailwind utility suffix (without the bg-/text-/border- prefix)
$map = @{
  # New primary surfaces
  "#0D2818" = "primary-active"
  "#1B432B" = "info"
  "#133522" = "primary-active"
  "#0B1C30" = "on-surface"
  "#121C2A" = "on-surface"
  "#1E4D31" = "on-success-container"
  "#002204" = "on-primary-fixed"
  "#1B6D24" = "surface-tint"

  # Legacy emerald -> primary container
  "#10B981" = "primary-container"
  "#047857" = "primary"
  "#6FFBBE" = "primary-fixed"
  "#88D982" = "primary-fixed-dim"
  "#A3F69C" = "primary-fixed"
  "#CBFFC2" = "on-primary-container"

  # Surfaces
  "#FAF8F5" = "surface"
  "#F8F9FF" = "surface"
  "#FFFFFF" = "surface-container-lowest"
  "#EFF4FF" = "surface-container-low"
  "#E6EEFF" = "info-container"
  "#DEE9FC" = "surface-container-high"

  # Text
  "#64748B" = "on-surface-variant"
  "#40493D" = "on-surface-variant"
  "#424843" = "on-surface-variant"
  "#5B6572" = "on-surface-muted"
  "#74917B" = "on-primary-fixed-variant"
  "#AFCEB6" = "on-primary-fixed-variant"

  # Borders
  "#E7E5E0" = "border"

  # Status
  "#2E7D32" = "success"
  "#388E3C" = "primary-container-hover"
  "#E8F5E9" = "success-container"
  "#D97706" = "warning"
  "#FEF3C7" = "warning-container"
  "#6E3900" = "on-tertiary-fixed-variant"
  "#6B3A00" = "on-warning-container"
  "#DC2626" = "danger"
  "#FEE2E2" = "danger-container"
  "#93000A" = "on-danger-container"
  "#BA1A1A" = "danger"

  # Warm earth
  "#75584D" = "secondary"
  "#FED7CA" = "secondary-container"
  "#795C51" = "on-secondary-container"
  "#FFDBCE" = "secondary-fixed"
  "#2B160F" = "on-secondary-fixed"
  "#5B4137" = "on-secondary-fixed-variant"
  "#844500" = "tertiary"
  "#A75A00" = "tertiary-container"
  "#FFDCC3" = "tertiary-fixed"
  "#FFB77D" = "tertiary-fixed-dim"
  "#2F1500" = "on-tertiary-fixed"

  # Neutrals
  "#707A6C" = "outline"
  "#BFCABA" = "outline-variant"
  "#27313F" = "inverse-surface"
  "#EAF1FF" = "inverse-on-surface"
}

# utility prefixes that take a colour role
$prefixes = @("bg", "text", "border", "ring", "outline", "fill", "stroke", "decoration", "divide", "shadow", "from", "via", "to", "accent", "caret")

$files = Get-ChildItem (Join-Path $Root "src") -Recurse -Include *.tsx,*.ts | Where-Object {
  $_.FullName -notmatch "i18n\\translations\.ts$"
}

$total = 0
foreach ($file in $files) {
  $original = [System.IO.File]::ReadAllText($file.FullName)
  $text = $original
  $count = 0

  foreach ($hex in $map.Keys) {
    $role = $map[$hex]
    $replacement = $text
    foreach ($p in $prefixes) {
      # bg-[#HEX] -> bg-role   (handles /opacity suffixes)
      $replacement = [regex]::Replace(
        $replacement,
        "(?<![\w-])" + $p + "-\[" + [regex]::Escape($hex) + "(\/\d{1,3})?\]",
        { param($m) $p + "-" + $role + $m.Groups[1].Value }
      )
    }
    if ($replacement -ne $text) {
      $count += ([regex]::Matches($text, [regex]::Escape($hex))).Count
      $text = $replacement
    }
  }

  if ($text -ne $original) {
    [System.IO.File]::WriteAllText($file.FullName, $text, (New-Object System.Text.UTF8Encoding($false)))
    $rel = $file.FullName.Replace("$Root\", "")
    Write-Output ("{0,-46} {1} hex replaced" -f $rel, $count)
    $total += $count
  }
}

Write-Output ""
Write-Output "TOTAL hex literals replaced: $total"
