/* Welcher Ort läuft? '' = Putbus. Weitere Orte liegen unter o/<ort>/ und laden erst beim ersten Besuch */
export const ORT=(()=>{let p=new URLSearchParams(location.search).get('ort');try{if(p!==null)localStorage.setItem('pb_ort',p);else p=localStorage.getItem('pb_ort')}catch{}return /^[a-z]{3,20}$/.test(p||'')?p:''})();
export const PFAD=ORT?'o/'+ORT+'/':'';
/* nur fertig geprüfte Orte */
export const FERTIG=[['','Putbus'],['binz','Binz'],['bergen','Bergen'],['garz','Garz'],['altefaehr','Altefähr'],['ralswiek','Ralswiek'],['granitz','Jagdschloss Granitz'],['sellin','Sellin'],['baabe','Baabe'],['goehren','Göhren'],['arkona','Kap Arkona'],['ranzow','Lohme (Ranzow)'],['spyker','Spyker'],['wiek','Wiek'],['sassnitz','Sassnitz'],['koenigsstuhl','Königsstuhl'],['krimvitz','Krimvitz'],['sagard','Sagard'],['glowe','Glowe'],['samtens','Samtens'],['gingst','Gingst'],['middelhagen','Middelhagen'],['breege','Breege'],['dranske','Dranske'],['trent','Trent'],['lietzow','Lietzow']];
export const ortName=k=>(FERTIG.find(o=>o[0]===k)||[,'Putbus'])[1];
export function reise(k){try{localStorage.setItem('pb_ort',k);sessionStorage.removeItem('pb_pos');sessionStorage.setItem('pb_fahrt','1')}catch{}location.href=location.pathname+'?ort='+k}
/* Aufträge eines Ortes mit den echten Adressen */
export function ortJobs(O,name,A0){const n=k=>O[k][2],alt=Object.fromEntries(A0.map(a=>[a.id,a]));
const hol=(o,t,k,l,p)=>({o,t,k,l,p}),gib=(o,t,k,p)=>({o,t,k,l:0,p}),job=(id,t,g,s,x={})=>({id,t,g,s,...x});
return[
job('paket','Paket zur Post',72,[hol('heim','Hol das Paket zu Hause ab','Paket einladen','paket'),gib('dhl',`Gib es ab: ${n('dhl')}`,'Paket abgeben')]),
job('einkauf','Einkaufen',36,[hol('netto',`Milch, Brot, Äpfel, Kaffee: ab zu ${n('netto')}`,'Einkaufen','einkauf'),gib('heim','Bring den Einkauf nach Hause','Ausladen')]),
job('brot','Frühstück liefern',42,[hol('baecker',`Hol frische Brötchen: ${n('baecker')}`,'Brötchen einladen','brot'),gib('park',`Frühstück für ${n('park')}, beeil dich`,'Brötchen abgeben',1)],{z:300}),
job('medizin','Medikamente ausliefern',84,[hol('apotheke',`Hol die Tüte: ${n('apotheke')}`,'Tüte einladen','medizin'),gib('vilm',`Ein Gast wartet: ${n('vilm')}`,'Übergeben',1)]),
job('hochzeit',`Hochzeitsfotos in ${name}`,200,[{o:'orangerie',t:`Fotografier das Brautpaar: ${n('orangerie')}`,k:'Kamera zücken',f:'foto',p:2},{o:'hafenhotel',t:`Nächstes Motiv: ${n('hafenhotel')}`,k:'Kamera zücken',f:'foto',p:2},{o:'kirche',t:`Letztes Motiv: ${n('kirche')}`,k:'Kamera zücken',f:'foto',p:2}]),
job('blumen','Brautstrauß liefern',54,[hol('blume',`Hol den Strauß: ${n('blume')}`,'Strauß einladen','blumen'),gib('orangerie',`Die Braut wartet: ${n('orangerie')}`,'Strauß übergeben',2)]),
job('eis','Eis, bevor es schmilzt',66,[hol('eis',`Hol das Eis: ${n('eis')}`,'Eis einladen','eis'),gib('rad',`Schnell zu ${n('rad')}`,'Eis abgeben',1)],{z:260}),
job('muell','Grünanlage aufräumen',60,[{o:'schwan',t:`Fahr zu ${n('schwan')}`,k:'Loslegen'},{f:'sammeln',um:[O.schwan[0],O.schwan[1],220],n:6,t:'Sammle den Müll auf den Wegen ein'}]),
job('fund','Geldbörse gefunden',48,[hol('affen',`Hier liegt eine Geldbörse: ${n('affen')}`,'Aufheben','boerse'),{o:'rathaus',t:`Gib sie ab: ${n('rathaus')}`,k:'Abgeben',l:0}]),
job('pausenbrot','Vergessenes Pausenbrot',42,[hol('heim','Hol die Brotdose von zu Hause','Einpacken','brot'),gib('schule',`Gleich klingelt es: ${n('schule')}`,'Übergeben',1)],{z:260}),
{...alt.werkstatt,s:[{o:'rad',t:`Fahr zu ${n('rad')}`,k:'Rad reparieren',f:'werkstatt'}]},
job('zeitung','Zeitungen austragen',66,[hol('kiosk',`Hol den Stapel: ${n('kiosk')}`,'Zeitungen einladen','zeitung'),{f:'werfen',um:[O.kiosk[0],O.kiosk[1],230],n:6,t:'Fahr nah an den Häusern vorbei, die Zeitung fliegt von selbst',l:0}],{n:1}),
job('briefe','Eilbriefe',78,[hol('rathaus',`Hol drei Eilbriefe: ${n('rathaus')}`,'Briefe einstecken','briefe'),{o:'apotheke',t:`Der erste geht an ${n('apotheke')}`,k:'Übergeben',p:1},{o:'uhren',t:`Weiter: ${n('uhren')}`,k:'Übergeben',p:1},gib('theater',`Der letzte: ${n('theater')}`,'Übergeben',1)],{n:1,z:'auto'}),
job('grossein','Großeinkauf',90,[hol('netto',`Getränke und Gemüse: ${n('netto')}`,'Einladen','einkauf'),hol('baecker',`Dazu Brot: ${n('baecker')}`,'Einladen','brot'),gib('park',`Alles zu ${n('park')}`,'Ausladen',1)],{n:1}),
job('gepaeck','Gepäck ins Hotel',96,[hol('bahnhof',`Hol den Koffer der Gäste: ${n('bahnhof')}`,'Koffer einladen','koffer',1),gib('hafenhotel',`Zum Hotel: ${n('hafenhotel')}`,'Koffer abgeben',1)],{n:1}),
job('torte','Hochzeitstorte, bloß nicht stürzen',120,[hol('baecker',`Hol die Torte: ${n('baecker')}`,'Torte einladen','torte'),gib('hafenhotel',`Heil zu ${n('hafenhotel')}, ein Sturz und sie ist Matsch`,'Torte übergeben',2)],{n:1,heil:'Die Torte ist hin'}),
job('hund','Ausgebüxter Hund',60,[hol('schwan',`Hier läuft ein Hund ohne Leine: ${n('schwan')}`,'In die Kiste locken','hund'),gib('tier',`Das Frauchen wartet: ${n('tier')}`,'Hund übergeben',1)],{n:1}),
job('sprint',`Sprint durch ${name}`,84,[{f:'tour',ueber:['theater','heim','park','dhl','rad','hafenhotel','kiosk'],t:'Sieben Punkte, so schnell du kannst'}],{n:1,z:'auto'}),
job('rallye',`Fotorallye ${name}`,180,['obelisk','theater','rathaus','kirche','bahnhof'].map((k,i)=>({o:k,t:`Motiv ${i+1} von 5: ${n(k)}`,k:'Kamera zücken',f:'foto',m:[O[k][0],O[k][1]+9,3,90]})),{n:1}),
job('flaschen','Pfandflaschen sammeln',54,[{f:'sammeln',um:[O.netto[0],O.netto[1],240],n:8,art:2,t:'Sammle Pfandflaschen rund um den Supermarkt'},{o:'netto',t:`Ab damit in den Automaten: ${n('netto')}`,k:'Pfand einlösen'}],{n:1}),
job('fisch','Räucherfisch ohne Papiere',180,[hol('kiosk',`Hol die Kiste: ${n('kiosk')}. Stell keine Fragen`,'Kiste einladen','fisch'),{f:'flucht',n:2,t:'Die Polizei weiß Bescheid! Häng sie über kleine Wege ab'},{o:'heim',t:'Bring den Fisch unbemerkt nach Hause',k:'Kiste ausladen',l:0}],{n:1})]}
