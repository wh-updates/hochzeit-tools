<?php
/* Putbus 3D: Updates einspielen. Benötigt PHP 8 mit ZipArchive. */
declare(strict_types=1);
const EINRICHTUNGSCODE = '';
/* Abholstelle für automatische Updates */
const ABHOLSTELLE = 'https://raw.githubusercontent.com/wh-updates/hochzeit-tools/putbus3d/neueste.json';
const ENDUNGEN = ['html','js','json','css','jpg','jpeg','png','webp','ktx2','wasm','svg','webmanifest','txt','mp3','ogg','wav','php'];
const HOECHSTGROESSE = 3 * 1024 * 1024 * 1024;
$wurzel = __DIR__; $daten = $wurzel . '/daten'; $konfigDatei = $daten . '/konfig.php';
header('X-Frame-Options: DENY'); header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: no-referrer'); header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'");
if (isset($_GET['auto'])) { selbst(); exit; }
if (isset($_GET['bericht'])) { bericht(); exit; }
if (isset($_GET['stand'])) { stand(); exit; }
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
?><!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Putbus 3D aktualisieren</title><style>
*{box-sizing:border-box}body{margin:0;background:#141b20;color:#eef2f4;font:16px/1.5 system-ui,sans-serif}main{max-width:560px;margin:auto;padding:28px 18px 60px;display:grid;gap:16px}h1{font-size:28px;margin:0;line-height:1.15}h2{font-size:18px;margin:0 0 8px;color:#ffc21a}section{background:#1f2a32;border-radius:16px;padding:18px}p{margin:0 0 12px}form{display:grid;gap:10px;margin:0}input,button{font:inherit;border-radius:10px;border:0;padding:12px;width:100%}input{background:#0f161b;color:#fff;border:1px solid #4a5a65}button{background:#ffc21a;color:#0b0f13;font-weight:700;cursor:pointer;transition:transform .1s}button:active{transform:scale(.97)}.z{background:#33424d;color:#fff}.ok,.nein{border-radius:12px;padding:12px 14px}.ok{background:#1e5b38}.nein{background:#7c2620}a{color:#ffc21a}small{color:#b4c0c8}</style></head><body><main>
<h1>Putbus 3D aktualisieren</h1><p>Installiert ist Fassung <b><?= $h(fassung()) ?></b>. <a href="./">Zum Spiel</a></p>
<?php if (!$https && !in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) echo '<div class="nein">Diese Seite ist ohne https offen. Bitte über https:// aufrufen, sonst ist dein Passwort mitlesbar.</div>'; if ($meldung) echo '<div class="ok" role="status">' . $h($meldung) . '</div>'; if ($fehler) echo '<div class="nein" role="alert">' . $h($fehler) . '</div>';
if (empty($k['passwort'])): ?><section><h2>Einmalig einrichten</h2><form method="post"><?= $tok ?><input type="hidden" name="was" value="einrichten"><label>Einrichtungscode aus LIESMICH.txt<input name="code" required autocomplete="off"></label><label>Neues Passwort, mindestens 10 Zeichen<input type="password" name="passwort" minlength="10" required autocomplete="new-password"></label><button>Speichern</button></form></section>
<?php elseif (!$drin): ?><section><h2>Anmelden</h2><form method="post"><?= $tok ?><input type="hidden" name="was" value="anmelden"><label>Passwort<input type="password" name="passwort" required autocomplete="current-password"></label><button>Anmelden</button></form></section>
<?php else: ?><section><h2>Update-Paket hochladen</h2><form method="post" enctype="multipart/form-data"><?= $tok ?><input type="hidden" name="was" value="hochladen"><input type="file" name="paket" accept=".zip" required aria-label="Update-Paket"><button>Einspielen</button><small>Höchstens <?= $h(ini_get('upload_max_filesize')) ?> je Datei. Vorher wird die jetzige Fassung gesichert.</small></form></section>
<section><h2>Automatische Updates: <?= ($k['auto'] ?? true) ? 'an' : 'aus' ?></h2><p>Das Spiel sieht bei jedem Start nach und spielt neue Fassungen selbst ein.</p><?php if (is_file("$daten/fehler.txt")) echo '<p><small>Letzter Fehler: ' . $h(file_get_contents("$daten/fehler.txt")) . '</small></p>' ?><form method="post"><?= $tok ?><input type="hidden" name="was" value="suchen"><button>Jetzt nachsehen</button></form><form method="post" style="margin-top:10px"><?= $tok ?><input type="hidden" name="was" value="auto"><input type="hidden" name="an" value="<?= ($k['auto'] ?? true) ? '0' : '1' ?>"><button class="z"><?= ($k['auto'] ?? true) ? 'Ausschalten' : 'Einschalten' ?></button></form></section>
<?php if ($sich): ?><section><h2>Zurück zur vorigen Fassung</h2><form method="post"><?= $tok ?><input type="hidden" name="was" value="zurueck"><button class="z">Fassung <?= $h(strtok(basename($sich[0]), '_')) ?> wiederherstellen</button></form></section><?php endif ?>
<form method="post"><?= $tok ?><input type="hidden" name="was" value="abmelden"><button class="z">Abmelden</button></form><?php endif ?></main></body></html>
