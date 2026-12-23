<#
  Daily open-licence reading for Take the Floor.

  Each run adds a few new articles and one research abstract to articles/ and keeps the most recent ones:
    articles/index.json       list of articles and abstracts (no text) and the reading of each day
    articles/a/<id>.json      one article or abstract with its text

  Sources, all under open licences:
    The Conversation  CC BY-ND 4.0. Republished in full and unchanged, with the author and institution, a link to
                      the original and the publisher's view counter, as its republishing guidelines ask.
                      Images are never copied (they are not covered by the licence).
    Global Voices     CC BY 3.0. Only the site's own stories: posts republished from partners are skipped.
    OpenAlex          Abstracts of recent political science research articles whose open-access licence is CC BY.

  Runs on Windows PowerShell 5.1 and on PowerShell 7 (GitHub Actions, Linux).
    ./fetch-articles.ps1 -Out articles [-Snapshot data/articles.js] [-Proxy http://127.0.0.1:10809]
#>
param(
  [string]$Out = 'articles',
  [string]$Snapshot = '',
  [string]$Proxy = '',
  [int]$Keep = 60,
  [int]$PerDay = 2,
  [int]$AbsPerDay = 1,
  [int]$SnapCount = 24,
  [string]$Today = ''
)
$ErrorActionPreference = 'Stop'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }
if (-not $Today) { $Today = (Get-Date).ToUniversalTime().ToString('yyyy-MM-dd') }
$UA = 'Mozilla/5.0 (compatible; open-reader/2.0)'
$RX = [Text.RegularExpressions.RegexOptions]'IgnoreCase, Singleline'
$Utf8 = New-Object Text.UTF8Encoding $false

$Feeds = @(
  @{ src = 'tc'; tag = 'World affairs';       url = 'https://theconversation.com/topics/international-relations-1577/articles.atom' },
  @{ src = 'tc'; tag = 'Global politics';     url = 'https://theconversation.com/topics/global-politics-519/articles.atom' },
  @{ src = 'tc'; tag = 'Foreign policy';      url = 'https://theconversation.com/topics/foreign-policy-266/articles.atom' },
  @{ src = 'tc'; tag = 'United Nations';      url = 'https://theconversation.com/topics/united-nations-169016/articles.atom' },
  @{ src = 'tc'; tag = 'Inequality';          url = 'https://theconversation.com/topics/inequality-829/articles.atom' },
  @{ src = 'tc'; tag = 'Climate summits';     url = 'https://theconversation.com/topics/un-climate-change-conference-43768/articles.atom' },
  @{ src = 'tc'; tag = 'UK politics';        url = 'https://theconversation.com/uk/politics/articles.atom' },
  @{ src = 'tc'; tag = 'US politics';        url = 'https://theconversation.com/us/politics/articles.atom' },
  @{ src = 'tc'; tag = 'Diplomacy';          url = 'https://theconversation.com/topics/diplomacy-79/articles.atom' },
  @{ src = 'tc'; tag = 'Canada politics';    url = 'https://theconversation.com/ca/politics/articles.atom' },
  @{ src = 'tc'; tag = 'Africa politics';    url = 'https://theconversation.com/africa/politics/articles.atom' },
  @{ src = 'tc'; tag = 'Australia politics'; url = 'https://theconversation.com/au/politics/articles.atom' },
  @{ src = 'gv'; tag = 'World';              url = 'https://globalvoices.org/-/topics/international-relations/feed/' }
)
$Lic = @{
  tc = @{ src = 'The Conversation'; home = 'https://theconversation.com'; lic = 'CC BY-ND 4.0'; licUrl = 'https://creativecommons.org/licenses/by-nd/4.0/' }
  gv = @{ src = 'Global Voices'; home = 'https://globalvoices.org'; lic = 'CC BY 3.0'; licUrl = 'https://creativecommons.org/licenses/by/3.0/' }
  oa = @{ src = 'OpenAlex'; home = 'https://openalex.org'; lic = 'CC BY'; licUrl = 'https://creativecommons.org/licenses/by/4.0/' }
}

function Get-Text([string]$url) {
  $p = @{ Uri = $url; UseBasicParsing = $true; TimeoutSec = 45; UserAgent = $UA }
  if ($Proxy) { $p.Proxy = $Proxy }
  $r = Invoke-WebRequest @p
  $ms = $r.RawContentStream; $ms.Position = 0
  $s = [Text.Encoding]::UTF8.GetString($ms.ToArray())
  if ($s.Length -and $s[0] -eq [char]0xFEFF) { $s = $s.Substring(1) }
  return $s
}
function Inner($n) { if ($null -eq $n) { return '' } if ($n -is [string]) { return $n } if ($n -is [array]) { return (Inner $n[0]) } return [string]$n.InnerText }
function Decode([string]$s) { return [Net.WebUtility]::HtmlDecode($s) }
function Plain([string]$html) { return ((Decode ([regex]::Replace($html, '<[^>]+>', ' '))) -replace '\s+', ' ').Trim() }
function Count-Words([string]$html) { $t = Plain $html; if (-not $t) { return 0 } return ([regex]::Matches($t, "[A-Za-z0-9][A-Za-z0-9'’\-]*")).Count }
function Day-Of([string]$s) {
  try { return ([DateTimeOffset]::Parse($s, [Globalization.CultureInfo]::InvariantCulture)).UtcDateTime.ToString('yyyy-MM-dd') } catch { return $Today }
}

# Keep the text and its structure; drop pictures, embeds, scripts and every attribute but a link's address.
$Allowed = @('p', 'h2', 'h3', 'h4', 'blockquote', 'ul', 'ol', 'li', 'em', 'i', 'strong', 'b', 'a', 'br', 'sup', 'sub')
$Evaluator = [Text.RegularExpressions.MatchEvaluator] {
  param($m)
  $close = $m.Groups[1].Value; $tag = $m.Groups[2].Value.ToLower(); $attr = $m.Groups[3].Value
  if ($tag -eq 'h1') { $tag = 'h2' } elseif ($tag -eq 'h5' -or $tag -eq 'h6') { $tag = 'h4' }
  if ($Allowed -notcontains $tag) { return ' ' }
  if ($tag -eq 'br') { return '<br>' }
  if ($tag -eq 'a' -and -not $close) {
    $h = [regex]::Match($attr, 'href\s*=\s*("([^"]*)"|''([^'']*)'')', 'IgnoreCase')
    $u = if ($h.Success) { if ($h.Groups[2].Success) { $h.Groups[2].Value } else { $h.Groups[3].Value } } else { '' }
    $u = Decode $u
    if ($u -match '^https?://[^\s"<>]+$') { return '<a href="' + ($u -replace '&', '&amp;') + '">' }
    return '<a>'
  }
  return '<' + $close + $tag + '>'
}
function Fix-Spaces([string]$h) {
  $h = [regex]::Replace($h, '(<(?:a|em|i|strong|b)\b[^>]*>) +', ' $1', $RX)
  $h = [regex]::Replace($h, ' +(</(?:a|em|i|strong|b)>)', '$1 ', $RX)
  $h = [regex]::Replace($h, ' {2,}', ' ')
  $h = [regex]::Replace($h, ' +([.,;:!?)\]\u201D\u00BB])', '$1')
  $h = [regex]::Replace($h, '([(\[\u201C\u00AB]) +', '$1')
  return $h
}

function Clean-Html([string]$h) {
  foreach ($t in @('script', 'style', 'figure', 'iframe', 'noscript', 'video', 'audio', 'picture', 'svg', 'form', 'button', 'object', 'table', 'aside')) {
    $h = [regex]::Replace($h, "<$t\b.*?</$t\s*>", ' ', $RX)
  }
  $h = [regex]::Replace($h, '<div[^>]*(?:wp-caption|attachment_)[^>]*>.*?</div\s*>', ' ', $RX)
  $h = [regex]::Replace($h, '<!--.*?-->', ' ', $RX)
  $h = [regex]::Replace($h, '<(?:img|source|input|hr|meta|link|embed|track)\b[^>]*>', ' ', $RX)
  $h = [regex]::Replace($h, '<(/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>', $Evaluator, $RX)
  $h = [regex]::Replace($h, '<a>(.*?)</a>', '$1', $RX)
  $h = [regex]::Replace($h, '&nbsp;', ' ')
  $h = [regex]::Replace($h, '\s+', ' ')
  # typography only: spaces just inside links and emphasis move outside them, no space before closing punctuation
  $h = Fix-Spaces $h
  $h = [regex]::Replace($h, '<(p|li|h2|h3|h4|blockquote|em|i|strong|b)>\s*(?:<br>\s*)*</\1>', '', $RX)
  $h = [regex]::Replace($h, '\s*(</?(?:p|h2|h3|h4|blockquote|ul|ol|li)>)\s*', '$1')
  $h = [regex]::Replace($h, '(</(?:p|h2|h3|h4|blockquote|ul|ol)>)', "`$1`n")
  return $h.Trim()
}

function New-Item-From($kind, $src, $feed, $id, $title, $dek, $author, $date, $url, $html) {
  $L = $Lic[$src]
  return [ordered]@{ id = $id; kind = $kind; src = $src; source = $L.src; feed = $feed; title = $title; dek = $dek; author = $author; date = $date;
    url = $url; lic = $L.lic; licUrl = $L.licUrl; words = (Count-Words $html); html = $html }
}

function Read-Conversation($xmlText, $feed) {
  $out = @()
  [xml]$x = $xmlText
  foreach ($e in @($x.feed.entry)) {
    $rights = Inner $e.rights
    if ($rights -notmatch 'no derivatives|by-nd') { continue }
    if ((Inner $e.title) -match '^\s*(?:Politics with|The Conversation Weekly)|podcast') { continue }
    $num = [regex]::Match((Inner $e.id), 'article/(\d+)').Groups[1].Value
    if (-not $num) { continue }
    $raw = Inner $e.content
    $counter = [regex]::Match($raw, 'https://counter\.theconversation\.com/content/\d+/count\.gif[^"''\s<>]*').Value
    if (-not $counter) { $counter = "https://counter.theconversation.com/content/$num/count.gif?distributor=republish-lightbox-basic" }
    $link = ''
    foreach ($l in @($e.link)) { if ($l.rel -eq 'alternate') { $link = $l.href } }
    $authors = @($e.author | ForEach-Object { (Inner $_.name).Trim() } | Where-Object { $_ })
    $it = New-Item-From 'article' 'tc' $feed ('tc-' + $num) ((Inner $e.title).Trim()) ((Inner $e.summary).Trim()) ($authors -join '; ') (Day-Of (Inner $e.published)) $link (Clean-Html $raw)
    $it.counter = (Decode $counter)
    $out += $it
  }
  return $out
}

$Partner = 'originally (?:published|appeared) (?:by|in|on (?!Global Voices))|republished (?:by|with|under|from)|content partnership|partnership agreement|with permission\. It has been'
function Read-GlobalVoices($xmlText, $feed) {
  $out = @()
  [xml]$x = $xmlText
  foreach ($e in @($x.rss.channel.item)) {
    $raw = ''
    foreach ($n in $e.ChildNodes) { if ($n.Name -eq 'content:encoded') { $raw = $n.InnerText } }
    if (-not $raw) { continue }
    $raw = [regex]::Replace($raw, "<p[^>]*class=['""]originally-published['""][^>]*>.*?</p>", ' ', $RX)
    if ($raw -match $Partner) { continue }
    $dek = ''
    $tg = [regex]::Match($raw, "<(\w+)[^>]*class=['""]tagline['""][^>]*>(.*?)</\1>", $RX)
    if ($tg.Success) { $dek = Plain $tg.Groups[2].Value; $raw = $raw.Remove($tg.Index, $tg.Length) }
    $raw = [regex]::Replace($raw, 'Originally published on\s*(?:<a[^>]*>)?\s*Global Voices\s*(?:</a>)?', ' ', $RX)
    $raw = [regex]::Replace($raw, '<p>\s*The post .*? appeared first on .*?</p>', ' ', $RX)
    $link = (Inner $e.link).Trim()
    $num = [regex]::Match((Inner $e.guid), '[?&]p=(\d+)').Groups[1].Value
    if (-not $num) { $num = [regex]::Match($link, '/(\d{4}/\d{2}/\d{2})/([^/]+)/?$').Groups[2].Value }
    if (-not $num) { continue }
    $author = ''
    foreach ($n in $e.ChildNodes) { if ($n.Name -eq 'dc:creator') { $author = $n.InnerText.Trim() } }
    $dek = $dek -replace '\s*Originally published on Global Voices\s*$', ''
    $out += (New-Item-From 'article' 'gv' $feed ('gv-' + $num) ((Decode (Inner $e.title)).Trim()) $dek $author (Day-Of (Inner $e.pubDate)) $link (Clean-Html $raw))
  }
  return $out
}

function Read-Abstracts($known) {
  $from = ([DateTime]::ParseExact($Today, 'yyyy-MM-dd', $null)).AddDays(-45).ToString('yyyy-MM-dd')
  # political science and IR journals; the words keep it to politics (the subfield alone also brings in, say, climate papers)
  $q = 'democracy|election|elections|"foreign policy"|sanctions|diplomacy|parliament|"international relations"|geopolitics|populism|sovereignty|"European Union"|NATO|"civil war"|"security policy"|voters|authoritarian|"public opinion"|"political parties"'
  $url = 'https://api.openalex.org/works?filter=primary_topic.subfield.id:3320,best_oa_location.license:cc-by,has_abstract:true,language:en,type:article,primary_location.source.type:journal,from_publication_date:' + $from +
    ',title_and_abstract.search:' + [Uri]::EscapeDataString($q) + '&sort=cited_by_count:desc&per-page=40&select=id,doi,title,publication_date,authorships,primary_location,best_oa_location,abstract_inverted_index'
  # The inverted index has keys that differ only in case ("A", "a"), which ConvertFrom-Json refuses in PowerShell 5.1:
  # cut each index out of the text first and read its pairs with a regex.
  $raw = Get-Text $url
  $inv = New-Object System.Collections.Generic.List[string]
  $cut = [Text.RegularExpressions.MatchEvaluator] { param($m) $inv.Add($m.Groups[1].Value); return '"absno":' + ($inv.Count - 1) }
  $raw = [regex]::Replace($raw, '"abstract_inverted_index"\s*:\s*(\{(?:\s*"(?:[^"\\]|\\.)*"\s*:\s*\[[0-9,\s]*\]\s*,?)*\s*\}|null)', $cut)
  $j = $raw | ConvertFrom-Json
  $out = @()
  foreach ($w in @($j.results)) {
    $wid = ([string]$w.id) -replace '^.*/', ''
    $id = 'oa-' + $wid
    if ($known.Contains($id) -or -not $w.title -or $null -eq $w.absno) { continue }
    $ii = $inv[[int]$w.absno]
    if ($ii -eq 'null') { continue }
    $pos = @{}
    foreach ($pm in [regex]::Matches($ii, '"((?:[^"\\]|\\.)*)"\s*:\s*\[([0-9,\s]*)\]')) {
      $word = [regex]::Unescape($pm.Groups[1].Value)
      foreach ($i in ($pm.Groups[2].Value -split ',')) { if ($i.Trim()) { $pos[[int]$i.Trim()] = $word } }
    }
    if (-not $pos.Count) { continue }
    $max = ($pos.Keys | Measure-Object -Maximum).Maximum
    $words = New-Object System.Collections.Generic.List[string]
    for ($i = 0; $i -le $max; $i++) { if ($pos.ContainsKey($i)) { $words.Add($pos[$i]) } }
    $text = ($words -join ' ') -replace '^\s*(?:Abstract|ABSTRACT)[:.\s]+', ''
    $n = $words.Count
    if ($n -lt 110 -or $n -gt 420) { continue }
    if ($text -match '[Ѐ-ӿ一-鿿]') { continue }
    $names = @($w.authorships | ForEach-Object { $_.author.display_name } | Where-Object { $_ })
    $author = if ($names.Count -gt 3) { ($names[0..2] -join ', ') + ' et al.' } else { $names -join ', ' }
    $journal = ''
    if ($w.primary_location -and $w.primary_location.source) { $journal = [string]$w.primary_location.source.display_name }
    $link = if ($w.doi) { [string]$w.doi } elseif ($w.primary_location.landing_page_url) { [string]$w.primary_location.landing_page_url } else { [string]$w.id }
    $paras = ($text -split '(?<=[.!?])\s+(?=(?:Background|Methods?|Results?|Findings|Conclusions?|Purpose|Design|Objectives?|Originality)\b)') | ForEach-Object { '<p>' + [Net.WebUtility]::HtmlEncode($_) + '</p>' }
    $it = New-Item-From 'abstract' 'oa' $journal $id (Plain ([string]$w.title)) '' $author ([string]$w.publication_date) $link ($paras -join "`n")
    $it.journal = $journal
    $out += $it
  }
  return $out
}

# ---------- current state ----------
$aDir = Join-Path $Out 'a'
if (-not (Test-Path $aDir)) { New-Item -ItemType Directory -Force -Path $aDir | Out-Null }
$idxPath = Join-Path $Out 'index.json'
$items = New-Object System.Collections.ArrayList
$days = [ordered]@{}
if (Test-Path $idxPath) {
  $old = [IO.File]::ReadAllText($idxPath, $Utf8) | ConvertFrom-Json
  foreach ($it in @($old.items)) { if ($it) { $h = [ordered]@{}; foreach ($p in $it.PSObject.Properties) { $h[$p.Name] = $p.Value }; [void]$items.Add($h) } }
  if ($old.days) { foreach ($p in $old.days.PSObject.Properties) { $d = [ordered]@{}; foreach ($q in $p.Value.PSObject.Properties) { $d[$q.Name] = $q.Value }; $days[$p.Name] = $d } }
}
$known = New-Object 'System.Collections.Generic.HashSet[string]'
foreach ($it in $items) { [void]$known.Add([string]$it.id) }
$full = @{}

# ---------- new articles ----------
$cands = @()
foreach ($f in $Feeds) {
  try {
    $txt = Get-Text $f.url
    $got = if ($f.src -eq 'tc') { Read-Conversation $txt $f.tag } else { Read-GlobalVoices $txt $f.tag }
    Write-Host ("{0,-20} {1,3} usable" -f $f.tag, @($got).Count)
    $cands += $got
  } catch { Write-Warning ("{0}: {1}" -f $f.tag, $_.Exception.Message) }
}
$seen = @{}
$fresh = @($cands | Where-Object { $_ -and -not $known.Contains($_.id) -and $_.words -ge 450 -and $_.words -le 1400 -and -not $seen.ContainsKey($_.id) -and ($seen[$_.id] = 1) })
$todayNum = [DateTime]::ParseExact($Today, 'yyyy-MM-dd', $null)
# World politics and society first; sport, celebrities and one town's or province's news last. The same idea as T.worldTopic in js/v-texts.js.
$TopicUp = '\b(UN|EU|NATO|BRICS|G7|G20|IMF|WTO|COP\d*|united nations|world|global|international|diploma\w+|treat(?:y|ies)|summit|sanctions?|war|peace|ceasefire|refugees?|migra\w+|democra\w+|elections?|climate|inequalit\w+|poverty|human rights|geopolitic\w*|foreign policy|trade|nuclear|protests?|society|societies|gender|education|ai|artificial intelligence|china|russia|india|africa|europe|asia|middle east|latin america)\b'
$TopicDown = '\b(cricket|football|rugby|soccer|tennis|golf|ashes|olympi\w+|sports?|celebrit\w+|pop star|tv series|royal family|recipe|gardening|hollywood|stadium)\b'
$TopicLocal = '\b(council|councillors?|mayor|county|borough|roads?|by-?election|premier|queensland|victoria|ontario|alberta|quebec|holyrood|senedd)\b'
function Topic($it) {
  $t = $it.title + ' ' + $it.dek + ' ' + $it.feed
  $up = @([regex]::Matches($t, $TopicUp, 'IgnoreCase') | ForEach-Object { $_.Value.ToLower() } | Select-Object -Unique).Count
  return [Math]::Min(3, $up) - $(if ($t -match $TopicLocal) { 1 } else { 0 }) - $(if ($t -match $TopicDown) { 3 } else { 0 })
}
function Score($it) {
  $age = [Math]::Max(0, ($todayNum - [DateTime]::ParseExact($it.date, 'yyyy-MM-dd', $null)).TotalDays)
  return [Math]::Abs($it.words - 650) / 650 + $age * 0.12 - (Topic $it) * 0.3 + $(if ($it.src -eq 'tc') { 0 } else { 0.25 })
}
$picked = @()
$left = @($fresh | Sort-Object { Score $_ })
while ($picked.Count -lt $PerDay -and $left.Count) {
  $usedFeeds = @($picked | ForEach-Object { $_.feed })
  $next = @($left | Where-Object { $usedFeeds -notcontains $_.feed })
  $pick = if ($next.Count) { $next[0] } else { $left[0] }
  $picked += $pick
  $left = @($left | Where-Object { $_.id -ne $pick.id })
}

# ---------- research abstract ----------
$abs = @()
try { $abs = @(Read-Abstracts $known | Select-Object -First $AbsPerDay) } catch { Write-Warning ("OpenAlex: " + $_.Exception.Message) }

foreach ($it in @($picked + $abs)) {
  $full[$it.id] = $it
  $meta = [ordered]@{}; foreach ($k in $it.Keys) { if ($k -ne 'html') { $meta[$k] = $it[$k] } }
  [void]$items.Insert(0, $meta); [void]$known.Add($it.id)
  [IO.File]::WriteAllText((Join-Path $aDir ($it.id + '.json')), (ConvertTo-Json -InputObject $it -Depth 6 -Compress), $Utf8)
  Write-Host ("+ {0} {1} words  {2}" -f $it.id, $it.words, $it.title)
}
if ($picked.Count -or $abs.Count) {
  $d = [ordered]@{}
  if ($days.Contains($Today)) { $d = $days[$Today] }
  if ($picked.Count -and -not $d.Contains('a')) { $d['a'] = $picked[0].id }
  if ($picked.Count -gt 1 -and -not $d.Contains('x')) { $d['x'] = $picked[1].id }
  if ($abs.Count -and -not $d.Contains('r')) { $d['r'] = $abs[0].id }
  $days[$Today] = $d
}

# ---------- keep the most recent ----------
$arts = @($items | Where-Object { $_.kind -ne 'abstract' } | Select-Object -First $Keep)
$absL = @($items | Where-Object { $_.kind -eq 'abstract' } | Select-Object -First $Keep)
$keepIds = @{}; foreach ($it in @($arts + $absL)) { $keepIds[[string]$it.id] = 1 }
$items = @($items | Where-Object { $keepIds.ContainsKey([string]$_.id) })
Get-ChildItem -Path $aDir -Filter '*.json' | Where-Object { -not $keepIds.ContainsKey($_.BaseName) } | Remove-Item -Force
$dk = @($days.Keys | Sort-Object -Descending | Select-Object -First 120)
$days2 = [ordered]@{}; foreach ($k in ($dk | Sort-Object)) { $days2[$k] = $days[$k] }

$index = [ordered]@{ updated = $Today; note = 'Open-licence reading. The Conversation: CC BY-ND 4.0; Global Voices: CC BY 3.0; research abstracts: CC BY (licence data from OpenAlex).'; days = $days2; items = $items }
[IO.File]::WriteAllText($idxPath, (ConvertTo-Json -InputObject $index -Depth 6 -Compress), $Utf8)
Write-Host ("index: {0} articles, {1} abstracts, {2} days" -f $arts.Count, $absL.Count, $days2.Count)

# ---------- optional snapshot for the offline / in-Claude build ----------
if ($Snapshot) {
  $snapItems = @()
  foreach ($it in @(($arts | Select-Object -First $SnapCount) + ($absL | Select-Object -First $SnapCount))) {
    $p = Join-Path $aDir ($it.id + '.json')
    if (Test-Path $p) { $snapItems += ([IO.File]::ReadAllText($p, $Utf8) | ConvertFrom-Json) }
  }
  $snap = [ordered]@{ updated = $Today; days = $days2; items = $snapItems }
  $js = "/* Open-licence reading bundled with the app (used offline and inside Claude). Generated by tools/fetch-articles.ps1. */`nwindow.TTF = window.TTF || {};`nTTF.articleSnap = " + (ConvertTo-Json -InputObject $snap -Depth 6 -Compress) + ";`n"
  [IO.File]::WriteAllText($Snapshot, $js, $Utf8)
  Write-Host ("snapshot: {0} items -> {1}" -f $snapItems.Count, $Snapshot)
}
