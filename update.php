<?php
/* RügenSIM: Updates einspielen. Benötigt PHP 8 mit ZipArchive. */
declare(strict_types=1);
const EINRICHTUNGSCODE = '';
/* Abholstelle für automatische Updates */
const ABHOLSTELLE = 'https://raw.githubusercontent.com/wh-updates/hochzeit-tools/putbus3d/neueste.json';
const ENDUNGEN = ['html','js','json','css','jpg','jpeg','png','webp','ktx2','wasm','svg','webmanifest','txt','mp3','ogg','wav','php'];
const HOECHSTGROESSE = 3 * 1024 * 1024 * 1024;
const M_ARTEN = ['spieler','programm','laden','ruckeln','absturz','haengt','boden','wand','schwebt','versunken','ueberschneidung','stau','dreht'];
const M_STATUS = ['offen','in Arbeit','behoben'];
const WERTE = ['rad','fuss','auto','zug','boot','stuerze','fotos','haltest','sek'];
$wurzel = __DIR__; $daten = $wurzel . '/daten'; $konfigDatei = $daten . '/konfig.php';
header('X-Frame-Options: DENY'); header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: no-referrer'); header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'");
if (isset($_GET['auto'])) { selbst(); exit; }
if (isset($_GET['insel'])) { insel(); exit; }
if (isset($_GET['bericht'])) { bericht(); exit; }
if (isset($_GET['stand'])) { stand(); exit; }
if (isset($_GET['zaehl'])) { zaehl(); exit; }
if (isset($_GET['meldung'])) { meldung((string)$_GET['meldung']); exit; }
if (isset($_GET['statistik'])) { statistik((string)$_GET['statistik']); exit; }
/* Spielstatistik: anonym (Zufallskennung je Gerät, keine IP-Adressen, keine Namen) */
function statDatei(callable $f) { global $daten; if (!is_dir($daten) && !@mkdir($daten, 0755)) return null; if (!is_file("$daten/index.html")) @file_put_contents("$daten/index.html", '');
  $h = @fopen("$daten/statistik.php", 'c+'); if (!$h || !flock($h, LOCK_EX)) return null; $roh = (string)stream_get_contents($h); $p = strpos($roh, "\n"); $d = $p === false ? [] : (json_decode(substr($roh, $p + 1), true) ?: []);
  $r = $f($d); ftruncate($h, 0); rewind($h); fwrite($h, "<?php exit; ?>\n" . json_encode($d)); flock($h, LOCK_UN); fclose($h); return $r; }
function zaehl(): void { header('Content-Type: application/json'); if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { echo '{}'; return; }
  $e = json_decode((string)file_get_contents('php://input', false, null, 0, 1000), true); if (!is_array($e) || !preg_match('~^[a-f0-9]{16}$~', (string)($e['id'] ?? ''))) { http_response_code(400); echo '{}'; return; }
  $chef = !empty($_COOKIE['pb_chef']);
  statDatei(function (array &$d) use ($e, $chef) { $id = substr(hash('sha256', 'pb' . $e['id']), 0, 16); $jetzt = time(); $tag = date('Y-m-d');
    if (!isset($d['wer'][$id])) { if (count($d['wer'] ?? []) >= 5000) return; $d['wer'][$id] = ['erst' => $tag, 'zuletzt' => 0, 'chef' => false, 'sek' => 0, 'rad' => 0]; }
    $w = &$d['wer'][$id]; if ($jetzt - (int)$w['zuletzt'] < 20) return; $neuerBesuch = $jetzt - (int)$w['zuletzt'] > 1800; $w['zuletzt'] = $jetzt; $w['chef'] = $w['chef'] || $chef;
    $max = ['rad' => 3000, 'fuss' => 1000, 'auto' => 6000, 'zug' => 3000, 'boot' => 2000, 'stuerze' => 20, 'fotos' => 40, 'haltest' => 10, 'sek' => 90];
    foreach (WERTE as $k) { $v = max(0, min($max[$k], (float)($e[$k] ?? 0))); $d['summe'][$k] = ($d['summe'][$k] ?? 0) + $v; $d['tage'][$tag][$k] = ($d['tage'][$tag][$k] ?? 0) + $v; if ($k === 'sek' || $k === 'rad') $w[$k] += $v; }
    $d['tage'][$tag]['wer'][$id] = 1; if ($neuerBesuch) { $d['besuche'] = ($d['besuche'] ?? 0) + 1; }
    $ort = preg_match('~^[a-z]{3,20}$~', (string)($e['ort'] ?? '')) ? $e['ort'] : 'putbus'; $d['orte'][$ort] = ($d['orte'][$ort] ?? 0) + max(0, min(90, (float)($e['sek'] ?? 0)));
    $g = ($e['ger'] ?? '') === 'handy' ? 'Handy/Tablet' : 'PC'; $d['wer'][$id]['ger'] = $g;
    if (count($d['tage']) > 400) { ksort($d['tage']); array_shift($d['tage']); } });
  echo '{"ok":true}'; }
function statistik(string $code): void { global $daten; header('Content-Type: text/html; charset=utf-8'); $f = "$daten/statistik.schluessel.php";
  if (!is_dir($daten)) @mkdir($daten, 0755);
  if ($code === 'neu') { /* der geheime Link wird genau einmal vergeben */ $h = @fopen($f, 'x'); if (!$h) { http_response_code(403); echo 'Der Link ist schon vergeben.'; return; } $k = bin2hex(random_bytes(12)); fwrite($h, "<?php exit; ?>\n" . $k); fclose($h); header('Location: update.php?statistik=' . $k); return; }
  $k = is_file($f) ? trim((string)substr((string)file_get_contents($f), 15)) : '';
  if ($k === '' || !hash_equals($k, $code)) { usleep(600000); http_response_code(404); echo 'Nicht gefunden.'; return; }
  setcookie('pb_chef', '1', ['expires' => time() + 31536000, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
  if (isset($_GET['m'])) { meldungenSeite($k); return; }
  $d = statDatei(fn(array &$d) => $d) ?: []; $wer = $d['wer'] ?? []; $ext = array_filter($wer, fn($w) => empty($w['chef'])); $su = $d['summe'] ?? []; $tage = $d['tage'] ?? [];
  $zahl = fn($v, $n = 0) => number_format((float)$v, $n, ',', '.'); $km = fn($k) => ($su[$k] ?? 0) / 1000; $std = fn($s) => $s >= 3600 ? $zahl($s / 3600, 1) . ' h' : $zahl($s / 60) . ' min';
  $h = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8');
  $balken = function (array $l, callable $fm) use ($h) { $m = max([1, ...array_values($l)]); $o = ''; foreach ($l as $n => $v) $o .= '<div class="z"><span>' . $h($n) . '</span><i><b style="width:' . round(100 * $v / $m, 1) . '%"></b></i><em>' . $h($fm($v)) . '</em></div>'; return $o ?: '<p>Noch keine Daten.</p>'; };
  $saeulen = ''; $reihe = []; for ($i = 29; $i >= 0; $i--) { $t = date('Y-m-d', time() - $i * 86400); $reihe[$t] = count($tage[$t]['wer'] ?? []); } $m = max([1, ...array_values($reihe)]);
  foreach ($reihe as $t => $v) $saeulen .= '<div title="' . $h(date('d.m.', strtotime($t)) . ': ' . $v) . '" style="height:' . max(2, round(100 * $v / $m)) . '%"><u>' . ($v ?: '') . '</u></div>';
  $orte = $d['orte'] ?? []; arsort($orte); $ger = []; foreach ($wer as $w) { $g = $w['ger'] ?? 'PC'; $ger[$g] = ($ger[$g] ?? 0) + 1; }
  $heute = count($tage[date('Y-m-d')]['wer'] ?? []); $rund = $km('rad') + $km('fuss') + $km('auto') + $km('zug') + $km('boot');
  $kacheln = [['Externe Spieler', $zahl(count($ext))], ['Geräte gesamt', $zahl(count($wer))], ['Heute aktiv', $zahl($heute)], ['Besuche', $zahl($d['besuche'] ?? 0)], ['Spielzeit', $std($su['sek'] ?? 0)], ['Kilometer', $zahl($rund, 1)], ['Fotos', $zahl($su['fotos'] ?? 0)], ['Stürze', $zahl($su['stuerze'] ?? 0)], ['Haltestellen bedient', $zahl($su['haltest'] ?? 0)], ['Inselrunden', $zahl($rund / 180, 2)]];
  echo '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="60"><title>RügenSIM Statistik</title><style>*{box-sizing:border-box}body{margin:0;background:radial-gradient(120% 80% at 20% 0,#1c3346,#070b10);min-height:100vh;color:#fff;font:15px/1.4 system-ui,sans-serif}main{max-width:1000px;margin:auto;padding:24px 16px 60px;display:grid;gap:18px}h1{margin:0;font-size:clamp(28px,6vw,48px);font-style:italic;text-transform:uppercase;border-bottom:3px solid #ffc21a}h2{margin:0 0 10px;font-size:16px;text-transform:uppercase;letter-spacing:.08em;color:#ffc21a}.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}.k div,section{background:linear-gradient(160deg,#243443cc,#0f161ecc);border:1px solid #ffffff1c;border-radius:10px;padding:16px;box-shadow:0 10px 30px #0008}.k b{display:block;font-size:34px;font-weight:900}.k span{opacity:.7}.z{display:grid;grid-template-columns:130px 1fr 90px;gap:10px;align-items:center;margin:6px 0}.z i{height:12px;background:#ffffff18;border-radius:6px;overflow:hidden}.z b{display:block;height:100%;background:linear-gradient(90deg,#ff8a00,#ffd54a)}.z em{text-align:right;font-style:normal}.s{display:flex;align-items:flex-end;gap:3px;height:150px;padding-top:18px}.s div{flex:1;background:linear-gradient(#5ec8ff,#1d6fb0);border-radius:3px 3px 0 0;position:relative}.s u{position:absolute;top:-18px;left:0;right:0;text-align:center;text-decoration:none;font-size:11px}</style></head><body><main><h1>RügenSIM Statistik</h1><div class="k">';
  foreach ($kacheln as [$n, $v]) echo '<div><b>' . $h($v) . '</b><span>' . $h($n) . '</span></div>';
  echo '</div><section><h2>Fehlermeldungen</h2><p><a style="color:#ffc21a;font-size:18px" href="update.php?statistik=' . $h($k) . '&amp;m=1">Liste und Karte öffnen (' . meldOffen() . ' offen)</a> · <a style="color:#ffc21a" href="./?debug=1">Spiel mit Werkzeugen starten</a></p></section><section><h2>Spieler pro Tag, letzte 30 Tage</h2><div class="s">' . $saeulen . '</div></section>';
  echo '<section><h2>Kilometer nach Fortbewegung</h2>' . $balken(['Rad' => $km('rad'), 'Zu Fuß' => $km('fuss'), 'Auto' => $km('auto'), 'Roland' => $km('zug'), 'Boot' => $km('boot')], fn($v) => $zahl($v, 1) . ' km') . '</section>';
  echo '<section><h2>Beliebteste Orte</h2>' . $balken(array_combine(array_map('ucfirst', array_keys($orte)), array_values($orte)), $std) . '</section>';
  echo '<section><h2>Geräte</h2>' . $balken($ger, fn($v) => $zahl($v)) . '</section><p style="opacity:.6">Dieses Gerät zählt ab jetzt als deins (nicht extern). Gezählt wird anonym: Zufallskennung je Gerät, keine Namen, keine IP-Adressen.</p></main></body></html>'; }

/* ---------- Fehlermeldungen ---------- */
function meldDatei(callable $f) { global $daten; if (!is_dir($daten) && !@mkdir($daten, 0755)) return null; if (!is_file("$daten/index.html")) @file_put_contents("$daten/index.html", '');
  $h = @fopen("$daten/meldungen.php", 'c+'); if (!$h || !flock($h, LOCK_EX)) return null; $roh = (string)stream_get_contents($h); $p = strpos($roh, "\n"); $d = $p === false ? [] : (json_decode(substr($roh, $p + 1), true) ?: []);
  $d += ['l' => [], 'sperre' => [], 'tag' => [], 'aus' => []];
  /* Löschfrist 90 Tage */
  foreach ($d['l'] as $id => $m) if (time() - $m['zeit'] > 90 * 86400) { meldWeg($m); unset($d['l'][$id]); }
  $r = $f($d); ftruncate($h, 0); rewind($h); fwrite($h, "<?php exit; ?>\n" . json_encode($d, JSON_INVALID_UTF8_SUBSTITUTE)); flock($h, LOCK_UN); fclose($h); return $r; }
function meldWeg(array $m): void { global $daten; foreach (['bild','foto','video'] as $k) if (!empty($m[$k]) && preg_match('~^m_[a-f0-9]{32}\.(jpg|webm|mp4)$~', $m[$k])) @unlink("$daten/" . $m[$k]); }
function meldBehoben(): array { global $wurzel; $l = json_decode((string)@file_get_contents("$wurzel/behoben.json"), true); return is_array($l) ? array_flip(array_filter($l, 'is_string')) : []; }
function meldStatus(string $id, array $m, array $b): string { return isset($b[$id]) ? 'behoben' : $m['status']; }
function meldOffen(): int { $d = meldDatei(fn(array &$d) => $d) ?: ['l' => []]; $b = meldBehoben(); return count(array_filter(array_keys($d['l']), fn($id) => meldStatus($id, $d['l'][$id], $b) !== 'behoben')); }
function meldWort(string $t, int $max): string { $t = trim((string)preg_replace('~[\x00-\x08\x0b-\x1f\x7f]~', ' ', $t)); $t = function_exists('mb_substr') ? mb_substr($t, 0, $max) : substr($t, 0, $max);
  return (string)preg_replace('~\b\w*(arschloch|wichser|hurensohn|fotze|schlampe|missgeburt|spast|fick|nutte|nazi|neger|kanake|schwuchtel|bastard|fuck|bitch)\w*~iu', '***', $t); }
function meldLink(string $u): string { $u = trim($u); if ($u === '' || strlen($u) > 300 || !preg_match('~^https://[^\s"\'<>]+$~i', $u)) return ''; $h = strtolower((string)parse_url($u, PHP_URL_HOST));
  return $h === '' || preg_match('~(^|\.)(google\.[a-z.]+|googleusercontent\.com|gstatic\.com|ggpht\.com|goo\.gl|googleapis\.com|g\.co)$~', $h) ? '' : $u; }
function meldUpload(string $f, int $max, array $typen): string { global $daten; $d = $_FILES[$f] ?? null; if (!$d || $d['error'] !== UPLOAD_ERR_OK || $d['size'] > $max || !is_uploaded_file($d['tmp_name'])) return '';
  $a = (string)file_get_contents($d['tmp_name'], false, null, 0, 16); $e = str_starts_with($a, "\xFF\xD8\xFF") ? 'jpg' : (str_starts_with($a, "\x1A\x45\xDF\xA3") ? 'webm' : (substr($a, 4, 4) === 'ftyp' ? 'mp4' : ''));
  if (!in_array($e, $typen, true)) return ''; $n = 'm_' . bin2hex(random_bytes(16)) . '.' . $e; return move_uploaded_file($d['tmp_name'], "$daten/$n") ? $n : ''; }
function meldSpeicher(): int { global $daten; $s = 0; foreach (glob("$daten/m_*") ?: [] as $f) $s += (int)filesize($f); return $s; }
function meldung(string $was): void { global $daten; header('Access-Control-Allow-Origin: *'); header('Content-Type: application/json; charset=utf-8');
  $aus = function (array $a, int $c = 200): void { http_response_code($c); echo json_encode($a, JSON_INVALID_UTF8_SUBSTITUTE | JSON_UNESCAPED_UNICODE); };
  if ($was === 'status') { $d = meldDatei(fn(array &$d) => $d) ?: ['l' => []]; $b = meldBehoben(); $r = [];
    foreach (array_slice(explode(',', (string)($_GET['ids'] ?? '')), 0, 30) as $id) if (isset($d['l'][$id])) $r[$id] = meldStatus($id, $d['l'][$id], $b); elseif (isset($b[$id])) $r[$id] = 'behoben'; $aus(['s' => (object)$r]); return; }
  if ($was === 'offen') { /* für das wöchentliche Abarbeiten: nur Freigegebenes und automatische Messwerte, ohne Gerätekennung */
    $d = meldDatei(fn(array &$d) => $d) ?: ['l' => []]; $b = meldBehoben(); $r = [];
    foreach ($d['l'] as $id => $m) { if (meldStatus($id, $m, $b) === 'behoben') continue; if ($m['art'] === 'spieler' && empty($m['frei'])) continue;
      $e = ['id' => $id, 'art' => $m['art'], 'ort' => $m['ort'], 'x' => $m['x'], 'y' => $m['y'], 'h' => $m['h'], 'anzahl' => $m['n'], 'fassung' => $m['v'], 'diagnose' => $m['diag']];
      if (!empty($m['frei'])) { $e['kategorie'] = $m['kat']; $e['text'] = $m['text']; $e['link'] = $m['link']; foreach (['bild','foto','video'] as $k) if (!empty($m[$k])) $e[$k] = 'update.php?meldung=datei&n=' . $m[$k]; }
      $r[] = $e; if (count($r) >= 200) break; }
    $aus(['meldungen' => $r]); return; }
  if ($was === 'datei') { $n = (string)($_GET['n'] ?? ''); if (!preg_match('~^m_[a-f0-9]{32}\.(jpg|webm|mp4)$~', $n, $t) || !is_file("$daten/$n")) { $aus([], 404); return; }
    $d = meldDatei(fn(array &$d) => $d) ?: ['l' => []]; $frei = false; foreach ($d['l'] as $m) if (in_array($n, [$m['bild'] ?? '', $m['foto'] ?? '', $m['video'] ?? ''], true)) $frei = !empty($m['frei']);
    $sf = "$daten/statistik.schluessel.php"; $k = is_file($sf) ? trim((string)substr((string)file_get_contents($sf), 15)) : '';
    if (!$frei && !($k !== '' && hash_equals($k, (string)($_GET['k'] ?? '')))) { $aus([], 404); return; }
    header('Content-Type: ' . ['jpg' => 'image/jpeg', 'webm' => 'video/webm', 'mp4' => 'video/mp4'][$t[1]]); header('Content-Length: ' . filesize("$daten/$n")); readfile("$daten/$n"); return; }
  if ($was !== 'neu' || ($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 13000000) { $aus(['fehler' => 'ungültig'], 400); return; }
  $e = json_decode((string)($_POST['m'] ?? ''), true); if (!is_array($e) || !preg_match('~^[a-f0-9]{16}$~', (string)($e['geraet'] ?? '')) || !in_array($e['art'] ?? '', M_ARTEN, true)) { $aus(['fehler' => 'ungültig'], 400); return; }
  $g = substr(hash('sha256', 'pbm' . $e['geraet']), 0, 16); $spieler = $e['art'] === 'spieler'; $ort = preg_match('~^[a-z]{3,20}$~', (string)($e['ort'] ?? '')) ? $e['ort'] : 'putbus';
  $x = round(max(-5000, min(5000, (float)($e['x'] ?? 0))), 1); $y = round(max(-5000, min(5000, (float)($e['y'] ?? 0))), 1); $hd = round((float)($e['h'] ?? 0), 2);
  $diag = trim((string)preg_replace('~[^A-Za-z0-9ÄÖÜäöüß .,:;()_/\'=+-]~u', ' ', substr((string)($e['diag'] ?? ''), 0, 240)));
  $r = meldDatei(function (array &$d) use ($e, $g, $spieler, $ort, $x, $y, $hd, $diag) {
    if (isset($d['sperre'][$g])) return ['fehler' => 'Dieses Gerät ist für Meldungen gesperrt.'];
    $tag = date('Y-m-d'); if (($d['tag']['d'] ?? '') !== $tag) $d['tag'] = ['d' => $tag, 'alle' => 0, 'g' => [], 'a' => []];
    if (!$spieler) { /* gleiche automatische Fehler zusammenfassen */ $key = $e['art'] . '|' . $ort . '|' . ($e['art'] === 'programm' || $e['art'] === 'laden' ? substr($diag, 0, 80) : round($x / 10) . '|' . round($y / 10));
      foreach ($d['l'] as $id => &$m) if (($m['key'] ?? '') === $key) { $m['n']++; $m['zeit'] = time(); return ['id' => $id]; } unset($m);
      if (($d['tag']['a'][$g] ?? 0) >= 40 || ($d['tag']['auto'] ?? 0) >= 300) return ['fehler' => 'Tageslimit']; }
    elseif (($d['tag']['g'][$g] ?? 0) >= 10 || $d['tag']['alle'] >= 100) return ['fehler' => 'Tageslimit erreicht, bitte morgen wieder.'];
    if (count($d['l']) >= 1500) return ['fehler' => 'Die Liste ist voll.'];
    $id = bin2hex(random_bytes(8)); $voll = meldSpeicher() > 300 * 1024 * 1024;
    $d['l'][$id] = ['art' => $e['art'], 'key' => $key ?? '', 'zeit' => time(), 'g' => $g, 'ort' => $ort, 'x' => $x, 'y' => $y, 'h' => $hd, 'n' => 1, 'v' => preg_replace('~[^0-9.]~', '', substr((string)($e['v'] ?? ''), 0, 12)), 'diag' => $diag,
      'kat' => $spieler && in_array($e['kat'] ?? '', ['Gebäude','Straße','Fahrzeug','Figur','Sonstiges'], true) ? $e['kat'] : '', 'text' => $spieler ? meldWort((string)($e['text'] ?? ''), 1500) : '', 'link' => $spieler ? meldLink((string)($e['link'] ?? '')) : '',
      'bild' => $voll ? '' : meldUpload('bild', 600000, ['jpg']), 'foto' => $voll || !$spieler ? '' : meldUpload('foto', 3000000, ['jpg']), 'video' => $voll || !$spieler ? '' : meldUpload('video', 9000000, ['webm','mp4']), 'status' => 'offen', 'frei' => false];
    if ($spieler) { $d['tag']['alle']++; $d['tag']['g'][$g] = ($d['tag']['g'][$g] ?? 0) + 1; } else { $d['tag']['a'][$g] = ($d['tag']['a'][$g] ?? 0) + 1; $d['tag']['auto'] = ($d['tag']['auto'] ?? 0) + 1; }
    return ['id' => $id]; });
  $aus($r ?: ['fehler' => 'Speichern nicht möglich'], isset($r['id']) ? 200 : 429); }
function meldungenSeite(string $k): void { global $wurzel;
  header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; media-src 'self'; form-action 'self'; base-uri 'none'");
  $h = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8'); $hier = 'update.php?statistik=' . $k . '&m=1';
  if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') { $id = (string)($_POST['id'] ?? ''); $tun = (string)($_POST['tun'] ?? '');
    meldDatei(function (array &$d) use ($id, $tun) { if (!isset($d['l'][$id])) return; $m = &$d['l'][$id];
      if (in_array($tun, M_STATUS, true)) $m['status'] = $tun; elseif ($tun === 'frei') $m['frei'] = true; elseif ($tun === 'sperren') { $d['sperre'][$m['g']] = date('Y-m-d'); foreach ($d['l'] as $i => $o) if ($o['g'] === $m['g'] && empty($o['frei'])) { meldWeg($o); unset($d['l'][$i]); } } elseif ($tun === 'weg') { meldWeg($m); unset($d['l'][$id]); } elseif ($tun === 'entsperren') $d['sperre'] = []; });
    header('Location: ' . $hier . (isset($_GET['ort']) && preg_match('~^[a-z]{3,20}$~', (string)$_GET['ort']) ? '&ort=' . $_GET['ort'] : '')); return; }
  $d = meldDatei(fn(array &$d) => $d) ?: ['l' => [], 'sperre' => []]; $b = meldBehoben(); $l = $d['l']; uasort($l, fn($a, $c) => [$a['art'] !== 'spieler', -$a['zeit']] <=> [$c['art'] !== 'spieler', -$c['zeit']]);
  $orte = []; foreach ($l as $m) $orte[$m['ort']] = ($orte[$m['ort']] ?? 0) + 1; arsort($orte);
  $ort = (string)($_GET['ort'] ?? ''); if (!isset($orte[$ort])) $ort = (string)(array_key_first($orte) ?? 'putbus');
  echo '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>RügenSIM Meldungen</title><style>*{box-sizing:border-box}body{margin:0;background:#0b1118;color:#fff;font:15px/1.45 system-ui,sans-serif}main{max-width:900px;margin:auto;padding:16px;display:grid;gap:14px}a{color:#ffc21a}section{background:#17222c;border:1px solid #ffffff1c;border-radius:10px;padding:14px;overflow-wrap:anywhere}img,video{max-width:100%;border-radius:8px;margin:6px 0;display:block}svg{width:100%;height:auto;max-height:75vh;background:#101820;border-radius:8px}button{border:0;border-radius:8px;padding:8px 12px;margin:4px 4px 0 0;background:#2c3d4d;color:#fff;font:inherit}form{display:inline}.o{color:#ff8a70}.i{color:#ffd54a}.b{color:#7ee2a0}small{opacity:.65}</style></head><body><main><h1>Fehlermeldungen</h1><p><a href="update.php?statistik=' . $h($k) . '">← Statistik</a></p>';
  echo '<section><b>Karte</b> · '; foreach ($orte as $o => $n) echo '<a href="' . $h($hier . '&ort=' . $o) . '">' . ($o === $ort ? '<b>' . $h(ucfirst($o)) . '</b>' : $h(ucfirst($o))) . ' (' . $n . ')</a> ';
  $st = json_decode((string)@file_get_contents($wurzel . '/' . ($ort === 'putbus' ? '' : "o/$ort/") . 'stadt.json'), true); $wege = is_array($st['W'] ?? null) ? $st['W'] : [];
  $pins = array_filter($l, fn($m) => $m['ort'] === $ort); $xs = array_column($pins, 'x') ?: [0]; $ys = array_column($pins, 'y') ?: [0];
  $x0 = min($xs) - 250; $x1 = max($xs) + 250; $y0 = min($ys) - 250; $y1 = max($ys) + 250; $br = max($x1 - $x0, $y1 - $y0);
  echo '<svg viewBox="' . round($x0) . ' ' . round(-$y1) . ' ' . round($x1 - $x0) . ' ' . round($y1 - $y0) . '">';
  foreach ($wege as $w) { $p = is_array($w[2] ?? null) ? $w[2] : []; if (!$p || !is_array($p[0]) || $p[0][0] < $x0 - 200 || $p[0][0] > $x1 + 200 || -$p[0][1] < -$y1 - 200 || -$p[0][1] > -$y0 + 200) continue; echo '<polyline fill="none" stroke="#5a6b7a" stroke-width="' . round($br / 400, 1) . '" points="'; foreach ($p as $q) echo round($q[0]) . ',' . round(-$q[1]) . ' '; echo '"/>'; }
  foreach ($pins as $id => $m) { $s = meldStatus($id, $m, $b); echo '<a href="#m' . $h($id) . '"><circle cx="' . $h($m['x']) . '" cy="' . $h(-$m['y']) . '" r="' . round($br / 70, 1) . '" fill="' . ($s === 'behoben' ? '#7ee2a0' : ($m['art'] === 'spieler' ? '#ffc21a' : '#ff5b45')) . '" stroke="#fff" stroke-width="' . round($br / 300, 1) . '"><title>' . $h($m['art'] . ' ' . $m['kat']) . '</title></circle></a>'; }
  echo '</svg><small>Gelb: Spieler, Rot: automatisch, Grün: behoben</small></section>';
  if (!$l) echo '<section>Noch keine Meldungen.</section>';
  $n = 0; foreach ($l as $id => $m) { if (++$n > 200) break; $s = meldStatus($id, $m, $b); $sp = $m['art'] === 'spieler';
    echo '<section id="m' . $h($id) . '"><b>' . $h($sp ? 'Spieler: ' . ($m['kat'] ?: 'ohne Art') : 'Automatisch: ' . $m['art']) . '</b> · <span class="' . ($s === 'behoben' ? 'b' : ($s === 'offen' ? 'o' : 'i')) . '">' . $h($s) . '</span> · ' . $h(ucfirst($m['ort'])) . ($m['n'] > 1 ? ' · ' . $h($m['n']) . '×' : '') . ' <small>' . $h(date('d.m. H:i', $m['zeit'])) . ' · Fassung ' . $h($m['v']) . '</small>';
    if ($m['text'] !== '') echo '<p>' . nl2br($h($m['text'])) . '</p>'; if ($m['diag'] !== '') echo '<p><small>' . $h($m['diag']) . '</small></p>';
    foreach (['bild', 'foto'] as $f) if (!empty($m[$f])) echo '<img loading="lazy" alt="' . $f . '" src="update.php?meldung=datei&amp;n=' . $h($m[$f]) . '&amp;k=' . $h($k) . '">';
    if (!empty($m['video'])) echo '<video controls preload="none" src="update.php?meldung=datei&amp;n=' . $h($m['video']) . '&amp;k=' . $h($k) . '"></video>';
    if ($m['link'] !== '') echo '<p>Link des Spielers (ungeprüft): <a rel="noopener noreferrer nofollow" target="_blank" href="' . $h($m['link']) . '">' . $h($m['link']) . '</a></p>';
    echo '<p><a href="./?debug=1&amp;ort=' . $h($m['ort'] === 'putbus' ? '' : $m['ort']) . '&amp;gx=' . $h($m['x']) . '&amp;gy=' . $h($m['y']) . '&amp;gh=' . $h($m['h']) . '">Zur Stelle im Spiel</a></p><form method="post" action="' . $h($hier . '&ort=' . $ort) . '"><input type="hidden" name="id" value="' . $h($id) . '">';
    if ($sp && empty($m['frei'])) echo '<button name="tun" value="frei">Freigeben für Claude</button>'; elseif ($sp) echo '<small>freigegeben </small>';
    foreach (M_STATUS as $z) if ($z !== $s) echo '<button name="tun" value="' . $z . '">' . $z . '</button>';
    echo '<button name="tun" value="weg">löschen</button>' . ($sp ? '<button name="tun" value="sperren">Spieler sperren</button>' : '') . '</form></section>'; }
  echo '<p><small>Meldungen werden nach 90 Tagen gelöscht. Gesperrte Geräte: ' . count($d['sperre']) . '</small></p></main></body></html>'; }

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
session_name('putbus_update'); session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => $https]); session_start();
$_SESSION['token'] ??= bin2hex(random_bytes(24));
$h = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8');
$meldung = ''; $fehler = '';

function konfig(): array { global $konfigDatei; if (!is_file($konfigDatei)) return []; if (function_exists('opcache_invalidate')) @opcache_invalidate($konfigDatei, true); $k = include $konfigDatei; return is_array($k) ? $k : []; }
function speichere(array $k): void { global $daten, $konfigDatei;
  if (!is_dir($daten) && !mkdir($daten, 0755)) throw new RuntimeException('Der Ordner „daten“ lässt sich nicht anlegen. Bitte Schreibrechte prüfen.');
  if (!is_file("$daten/index.html")) file_put_contents("$daten/index.html", '');
  if (file_put_contents($konfigDatei, "<?php\nreturn " . var_export($k, true) . ";\n", LOCK_EX) === false) throw new RuntimeException('Die Einstellungen lassen sich nicht speichern. Bitte Schreibrechte prüfen.'); }
function fassung(): string { global $wurzel; $d = json_decode((string)@file_get_contents("$wurzel/version.json"), true); return is_string($d['version'] ?? null) ? $d['version'] : '0.0.0'; }
function pfadOk(string $p): bool { return $p !== '' && strlen($p) < 200 && preg_match('~^[A-Za-z0-9_][A-Za-z0-9._-]*(/[A-Za-z0-9_][A-Za-z0-9._-]*)*$~', $p) === 1 && !str_contains($p, '..')
  && !str_starts_with(strtolower($p), 'daten/') && in_array(strtolower(pathinfo($p, PATHINFO_EXTENSION)), ENDUNGEN, true) && (strtolower(pathinfo($p, PATHINFO_EXTENSION)) !== 'php' || $p === 'update.php'); }
function holeUrl(string $url, int $max): string {
  if (!preg_match('~^https://~i', $url)) throw new RuntimeException('Die Update-Adresse muss mit https:// beginnen.');
  if (!function_exists('curl_init')) throw new RuntimeException('Auf dem Webspace fehlt cURL. Bitte das Update-Paket von Hand hochladen.');
  /* eine Verbindung für alle Dateien, sonst dauert ein Update mit vielen Bildern Minuten */ static $c = null; if ($c === null) $c = curl_init(); else curl_reset($c); $b = '';
  curl_setopt_array($c, [CURLOPT_URL => $url, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 4, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_TIMEOUT => 90, CURLOPT_CONNECTTIMEOUT => 12, CURLOPT_USERAGENT => 'Putbus3D',
    CURLOPT_WRITEFUNCTION => function ($c, $t) use (&$b, $max) { $b .= $t; return strlen($b) > $max ? 0 : strlen($t); }]);
  $ok = curl_exec($c); $s = curl_getinfo($c, CURLINFO_RESPONSE_CODE);
  if (!$ok || $s !== 200) throw new RuntimeException("Die Update-Adresse antwortet nicht richtig (Status $s)."); return $b; }

/* Liste der Abholstelle mit den eigenen Dateien vergleichen, nur Geändertes laden und geprüft einspielen */
function abgleich(string $quelle): array { global $wurzel;
  $n = json_decode(holeUrl($quelle . (str_contains($quelle, '?') ? '&' : '?') . 't=' . time(), 2000000), true);
  if (!is_array($n) || ($n['programm'] ?? '') !== 'putbus3d' || !is_string($n['version'] ?? null) || !is_array($n['dateien'] ?? null)) throw new RuntimeException('Unter der Adresse liegt keine Update-Auskunft für Putbus 3D.');
  if (version_compare($n['version'], fassung(), '<=')) return [false, fassung()];
  $basis = preg_replace('~[^/]*$~', '', strtok($quelle, '?')); $t = tempnam(sys_get_temp_dir(), 'pb'); $z = new ZipArchive(); $z->open($t, ZipArchive::OVERWRITE); $neu = []; $summe = 0;
  try {
    foreach ($n['dateien'] as $p => $hash) { if (!is_string($p) || !pfadOk($p) || !is_string($hash)) throw new RuntimeException("Unzulässiger Pfad im Update: $p");
      if (is_file("$wurzel/$p") && hash_equals($hash, hash_file('sha256', "$wurzel/$p"))) continue;
      $b = holeUrl($basis . implode('/', array_map('rawurlencode', explode('/', $p))) . '?v=' . substr($hash, 0, 12), HOECHSTGROESSE - $summe); $summe += strlen($b);
      if (!hash_equals($hash, hash('sha256', $b))) throw new RuntimeException("Prüfsumme stimmt nicht: $p"); $z->addFromString("dateien/$p", $b); $neu[$p] = $hash; }
    $z->addFromString('update.json', json_encode(['programm' => 'putbus3d', 'von' => '*', 'nach' => $n['version'], 'dateien' => $neu, 'loeschen' => $n['loeschen'] ?? []])); $z->close(); einspielen($t);
  } finally { @unlink($t); }
  return [true, $n['version']]; }
/* Technische Kurzberichte des Spiels (Grafikchip, Stelle, Bildrate); keine Adressen, höchstens 40 Zeilen */
function bericht(): void { global $daten; header('Content-Type: text/plain; charset=utf-8'); $f = "$daten/bericht.txt"; if (!is_dir($daten)) return;
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') { echo is_file($f) ? file_get_contents($f) : 'Noch keine Berichte.'; return; }
  $t = trim((string)preg_replace('~[^\p{L}\p{N} .,:;·/()%_+-]~u', '', substr((string)file_get_contents('php://input', false, null, 0, 600), 0, 600))); $h = @fopen($f, 'c+'); if ($t === '' || !$h || !flock($h, LOCK_EX)) return;
  if (time() - (int)@filemtime($f) < 2 && filesize($f)) return; $z = array_filter(explode("\n", (string)stream_get_contents($h))); $z[] = date('d.m. H:i:s') . ' ' . $t; rewind($h); ftruncate($h, 0); fwrite($h, implode("\n", array_slice($z, -40)) . "\n"); echo 'ok'; }
/* Spielstände: Zugriff nur mit dem zufälligen Code, gespeichert werden nur geprüfte Spielwerte */
function stand(): void { global $daten; header('Content-Type: application/json; charset=utf-8'); $aus = function (int $s, array $a) { http_response_code($s); echo json_encode($a, JSON_UNESCAPED_UNICODE); };
  $o = "$daten/staende"; $c = strtoupper((string)preg_replace('~[^A-Za-z0-9]~', '', (string)$_GET['stand'])); $gut = preg_match('~^[A-HJ-NP-Z2-9]{12}$~', $c) === 1; $pfad = fn($c) => $o . '/' . hash('sha256', 'putbus3d' . $c) . '.json';
  if (!is_dir($daten)) { $aus(503, ['fehler' => 'nicht eingerichtet']); return; } if (!is_dir($o) && !@mkdir($o, 0755)) { $aus(500, ['fehler' => 'kein Schreibrecht']); return; } if (!is_file("$o/index.html")) @file_put_contents("$o/index.html", '');
  /* Bremse gegen Ausprobieren und Vollschreiben */
  $t = @fopen("$o/takt", 'c+'); if ($t && flock($t, LOCK_EX)) { [$m, $n] = array_pad(array_map('intval', explode(' ', (string)stream_get_contents($t))), 2, 0); $j = intdiv(time(), 60); $n = $m === $j ? $n + 1 : 1; rewind($t); ftruncate($t, 0); fwrite($t, "$j $n"); flock($t, LOCK_UN); if ($n > 40) { $aus(429, ['fehler' => 'zu viele Anfragen']); return; } }
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') { $f = $gut ? $pfad($c) : ''; if (!$gut || !is_file($f)) { $aus(404, ['fehler' => 'unbekannt']); return; } echo (string)file_get_contents($f); return; }
  $r = (string)file_get_contents('php://input', false, null, 0, 90001); $d = strlen($r) > 90000 ? null : json_decode($r, true, 12); if (!is_array($d) || !is_array($d['P'] ?? null) || !is_array($d['auf'] ?? null)) { $aus(400, ['fehler' => 'ungültig']); return; }
  $d = array_intersect_key($d, array_flip(['v', 'P', 'auf', 'pos', 'zeit', 'rad', 'bild', 'wann'])); if (!is_string($d['bild'] ?? null) || !preg_match('~^data:image/jpeg;base64,[A-Za-z0-9+/=]+$~', $d['bild'])) $d['bild'] = null;
  if (!$gut || !is_file($pfad($c))) { $alle = glob("$o/*.json") ?: []; if (count($alle) >= 400) { usort($alle, fn($a, $b) => filemtime($a) <=> filemtime($b)); foreach (array_slice($alle, 0, count($alle) - 399) as $x) @unlink($x); } $z = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; do { $c = ''; for ($i = 0; $i < 12; $i++) $c .= $z[random_int(0, 31)]; } while (is_file($pfad($c))); }
  if (file_put_contents($pfad($c), json_encode($d, JSON_UNESCAPED_UNICODE), LOCK_EX) === false) { $aus(500, ['fehler' => 'kein Platz']); return; } $aus(200, ['code' => implode('-', str_split($c, 4))]); }
/* Wird vom Spiel beim Start aufgerufen: ohne Anmeldung, aber nur von der fest eingestellten Abholstelle und höchstens einmal je Minute */
function selbst(): void { global $daten; header('Content-Type: application/json'); $k = konfig(); $aus = ['neu' => false, 'version' => fassung()];
  if (empty($k['passwort']) || ($k['auto'] ?? true) === false) { echo json_encode($aus + ['aus' => true]); return; }
  $l = @fopen("$daten/sperre", 'c+'); if (!$l || !flock($l, LOCK_EX | LOCK_NB)) { echo json_encode($aus); return; }
  if (time() - (int)stream_get_contents($l) < 60) { echo json_encode($aus); return; }
  rewind($l); ftruncate($l, 0); fwrite($l, (string)time()); fflush($l); ignore_user_abort(true); @set_time_limit(300);
  try { [$neu, $v] = abgleich($k['quelle'] ?? '' ?: ABHOLSTELLE); $aus = ['neu' => $neu, 'version' => $v]; @unlink("$daten/fehler.txt"); } catch (Throwable $e) { @file_put_contents("$daten/fehler.txt", date('d.m.Y H:i') . ' ' . $e->getMessage()); $aus['fehler'] = true; }
  echo json_encode($aus); }
/* Die Inselkacheln sind zu groß für ein Update-Paket: sie werden häppchenweise von der festen Abholstelle geholt und geprüft */
function insel(): void { global $daten, $wurzel; header('Content-Type: application/json'); $k = konfig();
  $idx = json_decode((string)@file_get_contents("$wurzel/umland/index.json"), true);
  if (empty($k['passwort']) || ($k['auto'] ?? true) === false || !is_array($idx['h'] ?? null)) { echo '{"aus":true}'; return; }
  $l = @fopen("$daten/insel.sperre", 'c+'); if (!$l || !flock($l, LOCK_EX | LOCK_NB)) { echo '{"laeuft":true}'; return; }
  ignore_user_abort(true); @set_time_limit(120); $bis = time() + 40; $rest = 0; $geholt = 0; $fehler = 0;
  $quelle = $k['quelle'] ?? '' ?: ABHOLSTELLE; $basis = preg_replace('~[^/]*$~', '', strtok($quelle, '?'));
  $merk = json_decode((string)@file_get_contents("$daten/insel.json"), true) ?: [];
  foreach ($idx['h'] as $n => $q) { if (!preg_match('~^\d{3}_\d{4}$~', (string)$n) || !is_array($q)) continue;
    foreach ([["umland/$n.kz.txt", $q[0], $q[1]], ["umland/$n.jpg", $q[2], $q[3]]] as [$p, $hash, $groesse]) {
      if (($merk[$p] ?? '') === $hash && is_file("$wurzel/$p") && filesize("$wurzel/$p") === $groesse) continue;
      if (time() >= $bis || $fehler > 5) { $rest++; continue; }
      try { $b = holeUrl($basis . $p . '?v=' . substr((string)$hash, 0, 12), 8 * 1024 * 1024);
        if (!hash_equals((string)$hash, hash('sha256', $b)) || file_put_contents("$wurzel/$p.neu", $b) !== strlen($b) || !rename("$wurzel/$p.neu", "$wurzel/$p")) throw new RuntimeException($p);
        @chmod("$wurzel/$p", 0644); $merk[$p] = $hash; $geholt++; } catch (Throwable $e) { $fehler++; $rest++; } } }
  @file_put_contents("$daten/insel.json", json_encode($merk));
  echo json_encode(['rest' => $rest, 'geholt' => $geholt, 'fehler' => $fehler]); }
/* Erst alles prüfen, dann sichern, dann tauschen. Bei einem Fehler wird die Sicherung zurückgespielt. */
function einspielen(string $datei): string { global $wurzel, $daten;
  if (!class_exists('ZipArchive')) throw new RuntimeException('Auf dem Webspace fehlt die PHP-Erweiterung „zip“.');
  @set_time_limit(300); $z = new ZipArchive(); if ($z->open($datei) !== true) throw new RuntimeException('Das ist kein gültiges ZIP.');
  $u = json_decode((string)$z->getFromName('update.json'), true);
  if (!is_array($u) || ($u['programm'] ?? '') !== 'putbus3d' || !is_array($u['dateien'] ?? null)) throw new RuntimeException('Das ist kein Update-Paket für Putbus 3D.');
  $ist = fassung(); if (($u['von'] ?? '') !== '*' && $u['von'] !== $ist) throw new RuntimeException("Das Paket passt zu Fassung {$u['von']}, installiert ist $ist.");
  if (version_compare((string)$u['nach'], $ist, '<=')) throw new RuntimeException("Fassung {$u['nach']} ist nicht neuer als $ist.");
  $weg = array_values(array_filter((array)($u['loeschen'] ?? []), 'is_string')); $summe = 0;
  foreach ($weg as $p) if (!pfadOk($p) || $p === 'update.php') throw new RuntimeException("Unzulässiger Pfad im Paket: $p");
  $neu = sys_get_temp_dir() . '/putbus_' . bin2hex(random_bytes(6)); if (!mkdir($neu, 0700)) throw new RuntimeException('Kein Platz für Zwischendateien.');
  $aufraeumen = function (string $d) use (&$aufraeumen) { foreach (array_diff((array)@scandir($d), ['.', '..']) as $e) is_dir("$d/$e") ? $aufraeumen("$d/$e") : @unlink("$d/$e"); @rmdir($d); };
  try {
    foreach ($u['dateien'] as $p => $hash) {
      if (!is_string($p) || !pfadOk($p)) throw new RuntimeException("Unzulässiger Pfad im Paket: $p");
      $st = $z->statName("dateien/$p"); if (!$st) throw new RuntimeException("Im Paket fehlt $p.");
      $summe += $st['size']; if ($summe > HOECHSTGROESSE) throw new RuntimeException('Das Paket ist zu groß.');
      $inh = $z->getFromName("dateien/$p"); if ($inh === false || !hash_equals((string)$hash, hash('sha256', $inh))) throw new RuntimeException("Prüfsumme stimmt nicht: $p");
      @mkdir(dirname("$neu/$p"), 0700, true); if (file_put_contents("$neu/$p", $inh) !== strlen($inh)) throw new RuntimeException('Kein Platz für Zwischendateien.');
    }
    $z->close(); $paket = array_keys($u['dateien']); usort($paket, fn($a, $b) => ($a === 'version.json') <=> ($b === 'version.json'));
    @mkdir("$daten/sicherung", 0755, true); @file_put_contents("$daten/sicherung/index.html", ''); foreach (glob("$daten/sicherung/*.zip") ?: [] as $a) @unlink($a);
    $sname = "$daten/sicherung/{$ist}_" . bin2hex(random_bytes(8)) . '.zip'; $s = new ZipArchive(); if ($s->open($sname, ZipArchive::CREATE) !== true) throw new RuntimeException('Die Sicherung lässt sich nicht anlegen.');
    $frisch = []; foreach (array_unique([...$paket, ...$weg, 'version.json']) as $p) { if (is_file("$wurzel/$p")) $s->addFile("$wurzel/$p", $p); else $frisch[] = $p; }
    $s->addFromString('__neu.json', json_encode($frisch)); if (!$s->close()) throw new RuntimeException('Die Sicherung lässt sich nicht schreiben.');
    try {
      foreach ($paket as $p) { $ziel = "$wurzel/$p"; if (!is_dir(dirname($ziel)) && !mkdir(dirname($ziel), 0755, true)) throw new RuntimeException("Ordner für $p fehlt.");
        if (!@copy("$neu/$p", "$ziel.neu") || !@rename("$ziel.neu", $ziel)) { @unlink("$ziel.neu"); throw new RuntimeException("$p lässt sich nicht schreiben. Bitte Schreibrechte prüfen."); } @chmod($ziel, 0644); }
      foreach ($weg as $p) if (is_file("$wurzel/$p")) @unlink("$wurzel/$p");
      if (function_exists('opcache_invalidate')) @opcache_invalidate("$wurzel/update.php", true);
    } catch (Throwable $e) { zurueck($sname, false); throw new RuntimeException($e->getMessage() . ' Die alte Fassung ist wiederhergestellt.'); }
  } finally { $aufraeumen($neu); }
  return "Fassung {$u['nach']} ist eingespielt."; }
function zurueck(string $sname, bool $loeschen = true): string { global $wurzel; $s = new ZipArchive(); if ($s->open($sname) !== true) throw new RuntimeException('Die Sicherung lässt sich nicht öffnen.');
  $neu = json_decode((string)$s->getFromName('__neu.json'), true) ?: [];
  for ($i = 0; $i < $s->numFiles; $i++) { $p = $s->getNameIndex($i); if ($p === '__neu.json' || !pfadOk($p)) continue; if (file_put_contents("$wurzel/$p", $s->getFromIndex($i)) === false) throw new RuntimeException("$p lässt sich nicht zurückschreiben."); }
  foreach ($neu as $p) if (is_string($p) && pfadOk($p) && is_file("$wurzel/$p")) @unlink("$wurzel/$p"); $s->close(); if ($loeschen) @unlink($sname); return 'Die vorige Fassung ' . fassung() . ' ist wieder da.'; }

$k = konfig(); $drin = !empty($k['passwort']) && ($_SESSION['drin'] ?? '') === hash('sha256', $k['passwort']); $sich = glob("$daten/sicherung/*.zip") ?: []; 
if ($_SERVER['REQUEST_METHOD'] === 'POST') { $was = $_POST['was'] ?? ''; try {
  if (empty($_POST) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) throw new RuntimeException('Die Datei ist größer, als der Webspace erlaubt (' . ini_get('post_max_size') . ').');
  if (!hash_equals($_SESSION['token'], (string)($_POST['token'] ?? ''))) throw new RuntimeException('Die Seite war zu lange offen. Bitte noch einmal versuchen.');
  if ($was === 'einrichten' && empty($k['passwort'])) { usleep(700000);
    if (EINRICHTUNGSCODE === '' || !hash_equals(EINRICHTUNGSCODE, strtoupper(trim((string)($_POST['code'] ?? ''))))) throw new RuntimeException('Der Einrichtungscode stimmt nicht. Er steht in der Datei LIESMICH.txt.');
    if (strlen((string)($_POST['passwort'] ?? '')) < 10) throw new RuntimeException('Bitte mindestens 10 Zeichen nehmen.');
    $k = ['passwort' => password_hash((string)$_POST['passwort'], PASSWORD_DEFAULT), 'quelle' => '']; speichere($k); session_regenerate_id(true); $_SESSION['drin'] = hash('sha256', $k['passwort']); $drin = true; $meldung = 'Passwort ist gespeichert.';
  } elseif ($was === 'anmelden') { $sp = (int)($k['gesperrt'] ?? 0); if ($sp > time()) throw new RuntimeException('Zu viele Versuche. Bitte in ' . ceil(($sp - time()) / 60) . ' Minuten noch einmal.'); usleep(400000);
    if (empty($k['passwort']) || !password_verify((string)($_POST['passwort'] ?? ''), $k['passwort'])) { $k['fehl'] = (int)($k['fehl'] ?? 0) + 1; if ($k['fehl'] >= 6) { $k['fehl'] = 0; $k['gesperrt'] = time() + 900; } if (!empty($k['passwort'])) speichere($k); throw new RuntimeException('Das Passwort stimmt nicht.'); }
    unset($k['fehl'], $k['gesperrt']); speichere($k); session_regenerate_id(true); $_SESSION['drin'] = hash('sha256', $k['passwort']); $drin = true;
  } elseif (!$drin) throw new RuntimeException('Bitte erst anmelden.');
  elseif ($was === 'abmelden') { $_SESSION = []; session_destroy(); header('Location: update.php'); exit; }
  elseif ($was === 'hochladen') { $f = $_FILES['paket'] ?? null; if (!$f || $f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) throw new RuntimeException('Bitte zuerst ein Update-Paket auswählen.' . (in_array($f['error'] ?? 0, [1, 2], true) ? ' Die Datei ist größer, als der Webspace erlaubt (' . ini_get('upload_max_filesize') . ').' : '')); $meldung = einspielen($f['tmp_name']); }
  elseif ($was === 'quelle') { $q = trim((string)($_POST['quelle'] ?? '')); if ($q !== '' && !preg_match('~^https://[^\s"<>]+$~i', $q)) throw new RuntimeException('Die Adresse muss mit https:// beginnen.'); $k['quelle'] = $q; speichere($k); $meldung = 'Adresse ist gespeichert.'; }
  elseif ($was === 'suchen') { [$neu, $v] = abgleich($k['quelle'] ?? '' ?: ABHOLSTELLE); $meldung = $neu ? "Fassung $v ist eingespielt." : 'Du hast schon die neueste Fassung.'; }
  elseif ($was === 'auto') { $k['auto'] = ($_POST['an'] ?? '') === '1'; speichere($k); $meldung = $k['auto'] ? 'Das Spiel aktualisiert sich jetzt selbst.' : 'Automatische Updates sind aus.'; }
  elseif ($was === 'zurueck') { if (!$sich) throw new RuntimeException('Es gibt keine Sicherung.'); $meldung = zurueck($sich[0]); $k['auto'] = false; speichere($k); $meldung .= ' Automatische Updates sind jetzt aus, damit sie nicht gleich wieder überschrieben wird.'; }
} catch (Throwable $e) { $fehler = $e instanceof RuntimeException ? $e->getMessage() : 'Unerwarteter Fehler: ' . $e->getMessage(); } $sich = glob("$daten/sicherung/*.zip") ?: []; }
$tok = '<input type="hidden" name="token" value="' . $h($_SESSION['token'] ?? '') . '">';
?><!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>RügenSIM aktualisieren</title><style>
*{box-sizing:border-box}body{margin:0;background:#141b20;color:#eef2f4;font:16px/1.5 system-ui,sans-serif}main{max-width:560px;margin:auto;padding:28px 18px 60px;display:grid;gap:16px}h1{font-size:28px;margin:0;line-height:1.15}h2{font-size:18px;margin:0 0 8px;color:#ffc21a}section{background:#1f2a32;border-radius:16px;padding:18px}p{margin:0 0 12px}form{display:grid;gap:10px;margin:0}input,button{font:inherit;border-radius:10px;border:0;padding:12px;width:100%}input{background:#0f161b;color:#fff;border:1px solid #4a5a65}button{background:#ffc21a;color:#0b0f13;font-weight:700;cursor:pointer;transition:transform .1s}button:active{transform:scale(.97)}.z{background:#33424d;color:#fff}.ok,.nein{border-radius:12px;padding:12px 14px}.ok{background:#1e5b38}.nein{background:#7c2620}a{color:#ffc21a}small{color:#b4c0c8}</style></head><body><main>
<h1>RügenSIM aktualisieren</h1><p>Installiert ist Fassung <b><?= $h(fassung()) ?></b>. <a href="./">Zum Spiel</a></p>
<?php if (!$https && !in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) echo '<div class="nein">Diese Seite ist ohne https offen. Bitte über https:// aufrufen, sonst ist dein Passwort mitlesbar.</div>'; if ($meldung) echo '<div class="ok" role="status">' . $h($meldung) . '</div>'; if ($fehler) echo '<div class="nein" role="alert">' . $h($fehler) . '</div>';
if (empty($k['passwort'])): ?><section><h2>Einmalig einrichten</h2><form method="post"><?= $tok ?><input type="hidden" name="was" value="einrichten"><label>Einrichtungscode aus LIESMICH.txt<input name="code" required autocomplete="off"></label><label>Neues Passwort, mindestens 10 Zeichen<input type="password" name="passwort" minlength="10" required autocomplete="new-password"></label><button>Speichern</button></form></section>
<?php elseif (!$drin): ?><section><h2>Anmelden</h2><form method="post"><?= $tok ?><input type="hidden" name="was" value="anmelden"><label>Passwort<input type="password" name="passwort" required autocomplete="current-password"></label><button>Anmelden</button></form></section>
<?php else: ?><section><h2>Update-Paket hochladen</h2><form method="post" enctype="multipart/form-data"><?= $tok ?><input type="hidden" name="was" value="hochladen"><input type="file" name="paket" accept=".zip" required aria-label="Update-Paket"><button>Einspielen</button><small>Höchstens <?= $h(ini_get('upload_max_filesize')) ?> je Datei. Vorher wird die jetzige Fassung gesichert.</small></form></section>
<section><h2>Automatische Updates: <?= ($k['auto'] ?? true) ? 'an' : 'aus' ?></h2><p>Das Spiel sieht bei jedem Start nach und spielt neue Fassungen selbst ein.</p><?php if (is_file("$daten/fehler.txt")) echo '<p><small>Letzter Fehler: ' . $h(file_get_contents("$daten/fehler.txt")) . '</small></p>' ?><form method="post"><?= $tok ?><input type="hidden" name="was" value="suchen"><button>Jetzt nachsehen</button></form><form method="post" style="margin-top:10px"><?= $tok ?><input type="hidden" name="was" value="auto"><input type="hidden" name="an" value="<?= ($k['auto'] ?? true) ? '0' : '1' ?>"><button class="z"><?= ($k['auto'] ?? true) ? 'Ausschalten' : 'Einschalten' ?></button></form></section>
<?php if ($sich): ?><section><h2>Zurück zur vorigen Fassung</h2><form method="post"><?= $tok ?><input type="hidden" name="was" value="zurueck"><button class="z">Fassung <?= $h(strtok(basename($sich[0]), '_')) ?> wiederherstellen</button></form></section><?php endif ?>
<form method="post"><?= $tok ?><input type="hidden" name="was" value="abmelden"><button class="z">Abmelden</button></form><?php endif ?></main></body></html>
