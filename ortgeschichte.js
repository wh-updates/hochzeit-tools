/* Eigene Geschichte je Ort: kurze Handlung mit erfundenen Personen an echten Plätzen. Sagen sind als Sagen erzählt.
   Schritte: [Person, Aufgabe, Gespräch] oder [Ort (Suchmuster), Aufgabe, 'foto'|'hin', Name] */
const S='Sebastian',U='Uwe',P='Frau Petersen',M='Mia',F='Fiete',R='Polizistin Lange';
const G={
dranske:{t:'Die Kugel am Bug',g:210,s:[
['boje','Fiete rätselt über eine Steinkugel',[[F,'In Dranske liegt eine Kugel aus Sandstein, eine halbe Tonne schwer. Wer rollt denn sowas herum?'],[S,'Ich sehe sie mir an.']]],
[/Hartsandstein/,'Fotografier die Steinkugel','foto','Steinkugel'],[/Marinehistor/,'Frag im Heimatmuseum nach','foto','Heimatmuseum'],[/Friedhofskapelle/,'Und schau an der Kapelle vorbei','foto','Friedhofskapelle'],
['boje','Berichte Fiete',[[F,'Und, weggerollt ist sie nicht?'],[S,'Keinen Zentimeter.']]]]},
trent:{t:'Müller, Gutsherr, Küster',g:210,s:[
['lindemann','Frau Petersen ordnet alte Postkarten',[[P,'Drei Karten aus Trent, ohne Beschriftung: eine Mühle, ein Gutshaus, eine Kirche. Gibt es die noch?'],[S,'Ich fahre hin.']]],
[/Windmühle/,'Fotografier die Windmühle','foto','Windmühle'],[/Gutshaus/,'Dann das Gutshaus','foto','Gutshaus'],[/Katharina/,'Zuletzt St. Katharina','foto','St. Katharina'],
['lindemann','Bring Frau Petersen die Bilder',[[P,'Jetzt kann ich die Karten beschriften. Danke.']]]]},
lietzow:{t:'Der Turm über dem Bodden',g:210,s:[
['jette','Mia zeichnet Türme',[[M,'In Lietzow steht die Ruine eines Wasserturms. Und von oben soll man bis Ralswiek sehen.'],[S,'Du willst Beweise?'],[M,'Zwei Fotos reichen.']]],
[/Wasserturmruine/,'Fotografier die Wasserturmruine','foto','Wasserturmruine'],[/Blick nach Ralswiek/,'Such den Blick nach Ralswiek','foto','Blick nach Ralswiek'],
['jette','Zeig Mia die Bilder',[[M,'Der Turm sieht müde aus. Den male ich trotzdem.']]]]},
middelhagen:{t:'Das Heft aus der alten Schule',g:210,s:[
['lindemann','Frau Petersen hat ein Schulheft gefunden',[[P,'Ein altes Schulheft, mit Tinte geschrieben. Auf jeder Seite ist etwas aus Middelhagen gemalt.'],[S,'Und was fehlt?'],[P,'Die letzte Seite. Vielleicht findest du, was darauf sein sollte.']]],
[/Schulmuseum/,'Fang beim Schulmuseum an','foto','Schulmuseum'],[/Katharinen/,'Fotografier die Kirche','foto','St.-Katharinen-Kirche'],
['kalle','Uwe kennt das Bild',[[U,'Den Hügel kenne ich. Bei uns sagen sie Herzogsgrab.'],[U,'Als Junge bin ich mit dem Rad hingefahren.']]],
[/Herzogsgrab/,'Fahr zum Herzogsgrab','foto','Herzogsgrab'],
['lindemann','Bring Frau Petersen das Foto',[[P,'Jetzt ist das Heft vollständig. Danke.']]]]},
breege:{t:'Die Skizzen vom Bodden',g:210,s:[
['boje','Fiete sucht seine alten Skizzen wieder',[[F,'Ich habe früher Orte gezeichnet, an denen ich angelegt habe. Die Blätter sind weg, die Plätze sind noch da.'],[S,'Ich mach dir Fotos.']]],
[/Gedenkstein Julius/,'Fotografier den Gedenkstein','foto','Gedenkstein'],[/Prismens/,'Dann die Prismensäule','foto','Prismensäule'],[/Breeger Bodden/,'Und das Gasthaus am Bodden','foto','Breeger Bodden'],
['boje','Zeig Fiete die Bilder',[[F,'So sah das auf meinem Blatt auch aus, nur schiefer.'],[S,'Behalt die Fotos.']]]]},
binz:{t:'Das Mädchen im Strandkorb',g:220,s:[
['lindemann','Frau Petersen hat etwas gefunden',[[P,'Dieses Foto lag in einem alten Buch. Ein Mädchen im Strandkorb, dahinter das Kurhaus.'],[S,'Wer ist sie?'],[P,'Das will ich ja wissen. Auf der Rückseite steht nur „Binz, am Turm“.']]],
[/Kurpark$/,'Vergleich das Foto im Kurpark','foto','Kurpark'],[/Müther/,'„Am Turm“: Fotografier den Müther-Turm','foto','Müther-Turm'],
['boje','Fiete war früher Rettungsschwimmer',[[F,'Das ist Lotte! Die hat hier jeden Sommer Eis verkauft und besser gekrault als wir alle.'],[F,'Sie kam immer mit der Kleinbahn.']]],
[/Kleinbahnhof|Binz LB/,'Schau am Kleinbahnhof nach','foto','Kleinbahnhof Binz'],
['lindemann','Erzähl Frau Petersen von Lotte',[[S,'Sie heißt Lotte. Sie hat Eis verkauft.'],[P,'Lotte … Dann war das Buch von ihr. Ich habe es ihr nie zurückgegeben.'],[P,'Ich schreibe ihr. Heute noch. Danke dir.']]]]},
bergen:{t:'Die Zwerge vom Rugard',g:220,s:[
['jette','Mia sammelt Sagen',[[M,'Weißt du, warum die Kirche in Bergen auf dem Berg steht?'],[S,'Bessere Aussicht?'],[M,'Die Sage sagt, die Zwerge hätten im Rugard Gold gehütet und nachts die Glocken gehört. Mach mir Bilder davon, für mein Heft.']]],
[/Marienkirche/,'Fotografier die Marienkirche','foto','St. Marienkirche'],[/Markt Bergen|am Markt/,'Und den Markt mit dem Benedix-Haus','foto','Markt'],
[/Arndt-Turm|Bismarck/,'Der Rugard gehört dazu','foto','Rugard'],
['kalle','Uwe weiß etwas über das Zwergengold',[[U,'Gold? Mein Großvater hat da oben Pilze gesucht und einen Knopf gefunden. Einen goldenen.'],[U,'Hier, nimm ihn mit. Für das Heft.']]],
['jette','Bring Mia den Knopf',[[M,'Ein Zwergenknopf! Der kommt auf die erste Seite.'],[M,'Und dein Name steht darunter.']]]]},
garz:{t:'Die Prinzessin im Burgwall',g:200,s:[
['lindemann','Frau Petersen erzählt eine alte Sage',[[P,'Unter dem Garzer Burgwall soll eine Prinzessin sitzen, Svanvithe. Seit tausend Jahren, auf einem Schatz.'],[S,'Hat sie jemand gesehen?'],[P,'Nur wer schweigt. Geh hin und sag kein Wort.']]],
[/Burgwall|Museum/,'Geh still zum Burgwall','foto','Burgwall Garz'],[/Petri/,'Fotografier die St.-Petri-Kirche','foto','St.-Petri-Kirche'],
['boje','Fiete hat dich beobachtet',[[F,'Du warst am Wall und hast nicht geredet. Hast du was gehört?'],[S,'Wind. Und einmal etwas wie Singen.'],[F,'Dann war sie es. Sag das niemandem außer der Petersen.']]],
['lindemann','Berichte Frau Petersen',[[P,'Gesungen hat sie? Bei meiner Großmutter auch. Du hast es richtig gemacht.']]]]},
altefaehr:{t:'Der letzte Fährmann',g:200,s:[
['boje','Fiete schaut auf den Sund',[[F,'Bevor es den Damm gab, ging hier jeder aufs Wasser. Mein Urgroßvater war Fährmann.'],[F,'Er hat eine Laterne verloren. Sagt man. Irgendwo zwischen Kirche und Hafen.']]],
[/Nikolai/,'Such bei der Kirche St. Nikolai','foto','St. Nikolai'],[/Sonnenuhr/,'Fietes Hinweis: „Wo die Sonne die Zeit schreibt“','foto','Sonnenuhr'],
[/Anlegestelle|Hafen|DLRG/,'Dann weiter zum Hafen','hin','Hafen Altefähr'],
['boje','Bring Fiete, was du gefunden hast',[[S,'Kein Licht mehr drin, aber der Griff ist noch ganz.'],[F,'Das ist sie. Die hängt heute Abend wieder am Steg.']]]]},
ralswiek:{t:'Störtebekers Knoten',g:220,s:[
['boje','Fiete knüpft Seile für die Bühne',[[F,'Störtebeker, der Seeräuber, soll hier am Bodden ein und aus gegangen sein. Heute spielen wir ihn im Sommer.'],[F,'Mir fehlt ein altes Seil mit einem besonderen Knoten. Vielleicht oben am Schloss.']]],
[/Schlosshotel/,'Fotografier das Schloss Ralswiek','foto','Schloss Ralswiek'],[/Holzkapelle/,'In der Holzkapelle wurde früher Tauwerk gelagert, sagt Fiete','foto','Holzkapelle'],
['rieck','Polizistin Lange hat ein Fundstück',[[R,'Ein Seil? Das hat heute früh jemand abgegeben. Mit einem Knoten, den hier keiner aufbekommt.'],[R,'Unterschreib hier. Und keine Seeräuberei.']]],
['boje','Bring Fiete das Seil',[[F,'Der Knoten! Den bekommt man nicht auf, man muss ihn überreden.'],[F,'Beim nächsten Stück sitzt du vorn.']]]]},
granitz:{t:'154 Stufen',g:200,s:[
['jette','Mia plant ein Bild vom Jagdschloss',[[M,'Im Turm vom Jagdschloss gibt es eine Wendeltreppe aus Eisen. 154 Stufen, frei in der Luft.'],[M,'Ich trau mich nicht hoch. Aber ein Bild von außen hätte ich gern.']]],
[/Wirtshaus im Jagdschloss|Jagdschloss/,'Fotografier das Jagdschloss Granitz','foto','Jagdschloss Granitz'],[/Großsteingrab Lancken/,'Auf dem Weg liegen Gräber, älter als die Pyramiden','foto','Großsteingrab Lancken-Granitz'],
[/Sankt Andreas/,'Und die Kirche in Lancken','foto','St. Andreas'],
['jette','Zeig Mia die Bilder',[[M,'Erst die Steine, dann die Kirche, dann das Schloss. Fünftausend Jahre an einem Tag.'],[S,'Nächstes Mal gehen wir die Treppe zusammen.'],[M,'Vielleicht. Zähl laut mit.']]]]},
sellin:{t:'Die Brücke, die immer wiederkommt',g:220,s:[
['lindemann','Frau Petersen denkt an die alte Seebrücke',[[P,'Die Seebrücke in Sellin hat mehr als einmal das Eis geholt. Und immer hat man sie neu gebaut.'],[P,'Mein Vater hat auf der alten getanzt. Er hat mir einen Knopf von der Kapelle vererbt, aber welcher?']]],
[/Gnadenkirche|Kirche/,'Fotografier die Gnadenkirche','foto','Gnadenkirche'],[/Wassermann|Seebrücke/,'Weiter in Richtung Seebrücke','foto','Selliner Seebrücke'],
[/Sellin Ost/,'Am Bahnhof Sellin Ost wartet ein Hinweis','hin','Bahnhof Sellin Ost'],
['boje','Fiete kannte den Kapellmeister',[[F,'Der mit dem Anker drauf. Alle anderen hatten eine Harfe.']]],
['lindemann','Sag es Frau Petersen',[[P,'Der Anker! Den trage ich seit dreißig Jahren am Mantel und wusste es nicht.']]]]},
sagard:{t:'Das Wasser von Sagard',g:210,s:[
['lindemann','Frau Petersen kennt das älteste Bad der Insel',[[P,'Vor über zweihundert Jahren kamen die feinen Leute nicht ans Meer, sondern nach Sagard. Wegen der Quelle.'],[S,'Hier war ein Kurbad?'],[P,'Das erste auf ganz Rügen, 1795. Meine Vorfahrin hat dort Gläser gespült.']]],
[/St. Michaelis/,'Fotografier die Kirche St. Michaelis','foto','St. Michaelis'],[/Paltrockmühle/,'Schau dir die Mühle an','foto','Paltrockmühle Sagard'],
['boje','Fiete erzählt vom Dobberworth',[[F,'Der große Hügel vor dem Ort ist ein Grab. Die Sage sagt, eine Riesin hat dort ihre Schürze ausgeschüttet.'],[F,'Sie wollte einen Damm bauen. Die Schürze ist gerissen.']]],
[/^Bahnhof Sagard/,'Am Bahnhof wartet ein Paket','hin','Bahnhof Sagard'],
['lindemann','Bring Frau Petersen das Paket',[[P,'Ein altes Badeglas! Mit Sagarder Wappen.'],[S,'Von deiner Vorfahrin?'],[P,'Wer weiß. Gespült hat sie es bestimmt.']]]]},
glowe:{t:'Funkspruch aus Glowe',g:210,s:[
['boje','Fiete hat einen Zettel gefunden',[[F,'Lag in einer Flasche an der Mole. Drei Zeilen Morsezeichen.'],[S,'Und was steht da?'],[F,'Hier gab es früher Rügen Radio, die Funkstelle für die Schiffe. Frag mal, wer das noch lesen kann.']]],
[/Südmole/,'Fotografier die Fundstelle','foto','Südmole Glowe'],[/rettungsstation/,'Frag bei der Wasserrettung','hin','Wasserrettung'],
['kalle','Uwe war Funker',[[U,'Zeig her. Das heißt: „Alles gut. Bin bald zu Hause.“'],[U,'So etwas haben wir jeden Tag weitergegeben. Das war das Schönste am Dienst.']]],
[/^Kapelle/,'Fotografier die Kapelle','foto','Kapelle Glowe'],
['boje','Erzähl Fiete, was da steht',[[S,'Alles gut. Bin bald zu Hause.'],[F,'Hm. Dann stecke ich ihn wieder in die Flasche. Vielleicht braucht ihn noch jemand.']]]]},
samtens:{t:'Der verpasste Anschluss',g:200,s:[
['jette','Mia vermisst ihren Rucksack',[[M,'Ich bin in Samtens umgestiegen und mein Rucksack ist weg! Mein ganzes Sagenheft ist da drin.'],[S,'Dann gehen wir den Weg noch einmal ab.']]],
[/^Bahnhof Samtens/,'Such am Bahnhof','hin','Bahnhof Samtens'],[/^Findling/,'Mia hat am Findling Pause gemacht','foto','Findling'],
['rieck','Frag Polizistin Lange',[[R,'Ein Rucksack mit Zwergen darauf? Den hat jemand an der Kirche gesehen.']]],
[/^Kirche Samtens/,'Schau an der Kirche nach','foto','Kirche Samtens'],
['jette','Bring Mia den Rucksack',[[M,'Das Heft ist noch da! Und jemand hat etwas hineingeschrieben.'],[S,'Was denn?'],[M,'„Schöne Sagen. Bitte weiterschreiben.“']]]]},
gingst:{t:'Die Schere des Schneiders',g:220,s:[
['lindemann','Frau Petersen sucht eine Schere',[[P,'Gingst war ein Ort der Handwerker. Schneider, Schuster, Weber. Mir fehlt für die Ausstellung eine alte Schneiderschere.'],[S,'Wo fange ich an?'],[P,'Bei den Handwerkerstuben natürlich.']]],
[/Handwerkerstuben/,'Geh zu den Historischen Handwerkerstuben','foto','Handwerkerstuben'],[/Ortsbrand/,'Schau dir das Denkmal zum Brand von 1950 an','foto','Denkmal des Ortsbrandes'],
['kalle','Uwe erinnert sich an den Brand',[[U,'1950 hat halb Gingst gebrannt. Meine Oma hat nur eines gerettet: ihr Nähzeug.'],[U,'Die Schere liegt bei mir in der Werkstatt. Nimm sie mit, aber bring sie wieder.']]],
[/St. Jacobi/,'Fotografier St. Jacobi','foto','St. Jacobi'],
['lindemann','Bring Frau Petersen die Schere',[[P,'Die hat ein Feuer überstanden. Die bekommt den besten Platz.'],[S,'Uwe will sie zurück.'],[P,'Nach der Ausstellung. Versprochen.']]]]},
baabe:{t:'Hinter dem Mönchgut-Tor',g:200,s:[
['kalle','Uwe repariert ein altes Schild',[[U,'Früher war hier die Grenze zum Mönchgut. Drüben hatten sie eigene Trachten und eigene Regeln.'],[U,'Auf dem Schild fehlt ein Wort. Vielleicht steht es noch irgendwo im Ort.']]],
[/Kirche Baabe/,'Schau an der Kirche nach','foto','Kirche Baabe'],[/^Kurpark/,'Dann im Kurpark','foto','Kurpark Baabe'],[/^Baabe$/,'Und am Bahnhof','foto','Bahnhof Baabe'],
['jette','Mia hat das Wort gelesen',[[M,'„Willkommen“. So einfach. Es stand auf jedem zweiten Zaun.']]],
['kalle','Sag Uwe das Wort',[[U,'Willkommen. Na, das passt auch heute noch.']]]]},
goehren:{t:'Der Stein der Meerjungfrauen',g:220,s:[
['boje','Fiete erzählt vom Buskam',[[F,'Vor Göhren liegt der Buskam im Wasser, ein Findling, so groß wie ein Haus. In der Johannisnacht sollen dort die Meerjungfrauen tanzen.'],[S,'Und das glaubst du?'],[F,'Ich glaube, was ich fotografiert sehe.']]],
[/Sagenbrunnen/,'Am Sagenbrunnen sind die Geschichten versammelt','foto','Sagenbrunnen'],[/Speckbusch/,'Fotografier das Hügelgrab Speckbusch','foto','Speckbusch'],[/Sturmsignal/,'Vom Sturmsignal sieht man das Meer','foto','Sturmsignal'],
['boje','Zeig Fiete die Bilder',[[F,'Keine Meerjungfrau. Aber da, im Wasser, der Schatten.'],[S,'Das ist der Buskam.'],[F,'Sag ich doch.']]]]},
arkona:{t:'Der Gott mit vier Gesichtern',g:240,s:[
['jette','Mia zeichnet Svantevit',[[M,'Oben am Kap stand ein Tempel für Svantevit, mit vier Köpfen. 1168 haben ihn die Dänen gestürzt.'],[M,'Ich brauche für jedes Gesicht eine Himmelsrichtung. Hilfst du mir?']]],
[/^Svantevit/,'Fotografier Svantevit','foto','Svantevit'],[/Schinkelturm|Leuchtfeuer Arkona/,'Norden: die Leuchttürme','foto','Leuchttürme Kap Arkona'],[/Peilturm/,'Osten: der Peilturm','foto','Peilturm'],[/Vitt/,'Süden: die Uferkapelle in Vitt','foto','Uferkapelle Vitt'],
['jette','Bring Mia die Bilder',[[M,'Nord, Ost, Süd. Und Westen?'],[S,'Westen bist du. Du stehst da.'],[M,'Dann bekommt das vierte Gesicht meine Nase.']]]]},
ranzow:{t:'Der Schwanenstein',g:200,s:[
['lindemann','Frau Petersen fragt nach dem Schwanenstein',[[P,'In Lohme sagt man, die kleinen Kinder kommen im Sommer mit dem Storch und im Winter mit dem Schwan. Und der wohnt im Schwanenstein.'],[P,'Meine Enkelin will ein Bild davon. Sie glaubt mir sonst kein Wort.']]],
[/Schwanenstein/,'Fotografier den Schwanenstein vom Ufer','foto','Schwanenstein'],[/Arkonablick/,'Von hier siehst du bis Arkona','foto','Arkonablick'],[/Grabhügel|Nipmerow|Sagenstein/,'Und noch einen alten Stein, damit es ein Album wird','foto','Alter Stein'],
['lindemann','Bring Frau Petersen die Bilder',[[P,'Da ist er. Und wo ist der Schwan?'],[S,'Unterwegs. Es ist ja Betrieb.'],[P,'Das sage ich ihr. Wörtlich.']]]]},
spyker:{t:'Der Hausgeist von Spyker',g:200,s:[
['kalle','Uwe war im Schloss Spyker, wegen einer Heizung',[[U,'Rotes Schloss, dicke Mauern. Und nachts klopft es. Feldmarschall Wrangel, sagen die Leute, der findet seine Handschuhe nicht.'],[U,'Ich sage: die Leitung. Mach mir trotzdem ein Bild vom Nordturm.']]],
[/Schloss Spyker|Schlossanlage/,'Fotografier Schloss Spyker','foto','Schloss Spyker'],[/Sankt Pauli/,'In Bobbin steht eine Kirche aus Feldsteinen','foto','St. Pauli Bobbin'],[/Tempelberg/,'Oben vom Tempelberg überblickst du alles','foto','Tempelberg'],
['rieck','Polizistin Lange hat Handschuhe gefunden',[[R,'Lederne Handschuhe, sehr alt. Lagen am Weg nach Spyker. Weißt du etwas?'],[S,'Ich kenne jemanden, der seit 350 Jahren danach sucht.']]],
['kalle','Erzähl es Uwe',[[U,'Leg sie auf die Schlossmauer. Und dann warten wir, ob die Leitung aufhört zu klopfen.']]]]},
wiek:{t:'Die Brücke ohne Schiff',g:200,s:[
['boje','Fiete sitzt am Hafen',[[F,'Die Kreidebrücke da draußen wurde gebaut, um Kreide zu verladen. Dann kam der Krieg, und es wurde nie etwas daraus.'],[F,'Heute kannst du drauf spazieren. Mach mir ein Bild, ich will es rahmen.']]],
[/Kreidebrücke/,'Fotografier die Kreidebrücke','foto','Kreidebrücke Wiek'],[/Sankt Georg/,'Fotografier die Kirche St. Georg','foto','St. Georg'],[/Bahnhof Wiek/,'Hier hielt einmal die Kleinbahn','foto','Alter Bahnhof Wiek'],
['boje','Bring Fiete die Bilder',[[F,'Eine Brücke ohne Schiff und ein Bahnhof ohne Zug. Und trotzdem kommen alle her.'],[S,'Vielleicht genau deshalb.']]]]},
sassnitz:{t:'Das Licht am Ende der Mole',g:240,s:[
['boje','Fiete vermisst einen Kutter',[[F,'Mein Neffe ist seit heute Morgen draußen. Funk ist still. Fahr auf die Mole und schau nach dem Licht, ja?']]],
[/Ostmolenfeuer/,'Fahr bis ans Ende der Ostmole','foto','Ostmolenfeuer'],[/Hafenmuseum|Stadthafen/,'Frag am Hafen nach','hin','Stadthafen'],
['rieck','Polizistin Lange weiß mehr',[[R,'Der Kutter? Liegt seit einer Stunde an der Westmole. Funkgerät kaputt, Laune gut.'],[R,'Sag dem Fiete, er soll sein Telefon einschalten.']]],
[/Hafenblick|Johannis/,'Vom Hafenblick siehst du den Kutter','foto','Hafenblick'],
['boje','Beruhige Fiete',[[S,'Er ist da. Der Funk ist kaputt, sonst nichts.'],[F,'Gut. Dann bin ich jetzt nur noch wütend. Das ist viel leichter.']]]]},
koenigsstuhl:{t:'Wer König werden will',g:200,s:[
['jette','Mia kennt die Sage vom Königsstuhl',[[M,'Wer von der See aus die Kreide hochklettert und sich oben auf den Stuhl setzt, der wird König. So die Sage.'],[S,'Und wer den Weg nimmt?'],[M,'Der wird Fotograf. Klettern ist nämlich verboten, und das ist gut so.']]],
[/Königsstuhl/,'Fotografier den Königsstuhl','foto','Königsstuhl'],[/Victoria/,'Den besten Blick hast du von der Victoria-Sicht','foto','Victoria-Sicht'],[/Opferstein|Sagenstein/,'Im Wald liegen die alten Steine','foto','Opferstein'],
['jette','Zeig Mia die Bilder',[[M,'Kein König, aber gutes Licht. Ich nehme das Licht.']]]]},
krimvitz:{t:'Die verschwundene Kuh',g:160,s:[
['lindemann','Frau Petersen vermisst eine Kuh',[[P,'Elsa ist weg. Braun, stur, hört auf nichts. Schau dich bitte um.']]],
[/Bohnentanke/,'Vielleicht war sie bei der Bohnentanke','hin','Bohnentanke'],[/Rosengarten/,'Oder im Rosengarten','foto','Rosengarten'],
['rieck','Polizistin Lange wurde gerufen',[[R,'Eine Kuh auf der Straße, ja. Sie hat mich angesehen, als hätte ich Vorfahrt genommen.'],[R,'Sie ist von selbst nach Hause gegangen.']]],
['lindemann','Sag Frau Petersen Bescheid',[[P,'Steht im Stall und tut, als wäre nichts. Danke, Junge.']]]]}};
export function ortsGeschichte(ort,X,O){const g=G[ort];if(!g)return[];const D=X.D,B=D.OB||{},alle=[...(B.pt||[]).filter(p=>p[4]).map(p=>[p[4],p[1],p[2]]),...(B.ki||[]).map(k=>[k[0],k[1],k[2]]),...(B.rs||[]),...(B.bhf||[]).filter(b=>b[0]),...(B.fl||[]).filter(f=>f[1]).map(f=>[f[1],f[2].reduce((s,q)=>s+q[0],0)/f[2].length,f[2].reduce((s,q)=>s+q[1],0)/f[2].length]),...D.SH.map(s=>[s[4],s[0],s[1]]),...(D.TAF||[]).filter(t=>t[4]).map(t=>[t[4],t[1],t[2]]),...Object.values(D.OM.orte).map(o=>[o[2],o[0],o[1]]),...(D.FU||[]).filter(f=>f[0]==='bus'&&f[4]).map(f=>[f[4],f[1],f[2]])];
const frei=(x,y)=>{for(const a of[-1,0,1])for(const b of[-1,0,1]){const z=X.zelle(x+a,y+b);if(z&48||(z&7)===6)return false}return true},s=[];let n=0;
for(const q of g.s){if(typeof q[0]==='string'){s.push({npc:q[0],k:'Reden',f:'rede',t:q[1],d:()=>q[2]});continue}
const z=alle.find(a=>q[0].test(a[0]));if(!z)continue;let p=null;for(let r=q[2]==='foto'?11:2;r<60&&!p;r+=1.5)for(let i=0;i<24;i++){const x=z[1]+Math.cos(i*.262+1)*r,y=z[2]+Math.sin(i*.262+1)*r;if(frei(x,y)){p=[x,y];break}}if(!p)continue;const k='gs'+n++;O[k]=[p[0],p[1],q[3]];s.push(q[2]==='foto'?{o:k,t:q[1],k:'Kamera zücken',f:'foto',m:[z[1],z[2],3,95]}:{o:k,t:q[1],k:'Umsehen'})}
return[{id:'og_'+ort,n:1,t:'Geschichte: '+g.t,g:g.g,s}]}
