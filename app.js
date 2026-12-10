(function(){
"use strict";
// =====================================================================
//  TabletopTeamBerlin · Turnierplaner
//  Nur Terminplanung: Welche Turniere nimmt das Team wahr?
//  Termine aus tabletopturniere.de (Age of Sigmar), Abstimmung pro Person,
//  Ergebnis kommt automatisch aus dem Kalender, außer man stimmt selbst ab.
//  Speicher: localStorage dieses Browsers (Export/Import in der Verwaltung).
// =====================================================================
const STORE = "ttb_state_v1", ME_KEY = "ttb_me", PREF_KEY = "ttb_prefs";
// ---- Firebase: hier die Werte aus der Firebase-Konsole eintragen (Projekteinstellungen → Meine Apps → Web-App → Konfiguration).
// Leer gelassen läuft der Planer nur lokal in diesem Browser.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA0wZkoPzo7JV_lltmEzNoekZyTf61ahhI",
  authDomain: "unc-spielplanung.firebaseapp.com",
  projectId: "unc-spielplanung",
  storageBucket: "unc-spielplanung.firebasestorage.app",
  messagingSenderId: "483396227510",
  appId: "1:483396227510:web:163719b981262deaedf117"
};
const CLOUD = !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && window.firebase);
const T3 = "https://www.tabletopturniere.de/t3_tournament.php?tid=";
// Turniere von tabletopturniere.de/overview?gid=142 inkl. Details der Turnierseiten (Stand 08.12.2026)
const SEED_AT = "08.12.2026";
// Version der eingebauten Turnierliste: erhöhen, wenn die Liste aktualisiert wird. Die Datenbank merkt sich die Version,
// damit ältere, noch offene App-Versionen und neue sich nicht gegenseitig die Turnierdaten überschreiben (Flackern).
const SEED_VER = 4;
const SEED = [{"tid":"41956","date":"2026-12-12","name":"N³ Cup V - Warhammer Age of Sigmar","plz":"90411","city":"Nürnberg","slots":"34/30","venue":"Vereinsräume des Nerd Nexus Nürnberg e.V.","street":"Andernacher Str. 37, 1. OG","start":"08:00","end":"20:00","fee":"25 €","total":30,"booked":30,"pre":4,"geo":[49.49,11.10084],"geoQ":"Andernacher Str. 37, 1. OG|90411|Nürnberg"},{"tid":"41992","date":"2026-12-12","name":"Fumble Bowl VII -Age of Sigmar","plz":"53229","city":"Bonn","slots":"29/24","venue":"Dreizehn Linden","street":"Löwenburgstraße 39","start":"08:30","end":"19:30","fee":"40 €","total":24,"booked":22,"pre":7,"geo":[50.73423,7.18025],"geoQ":"Löwenburgstraße 39|53229|Bonn"},{"tid":"39893","date":"2026-12-12","name":"33th Blue and White Wolves Games Clash","plz":"39108","city":"Magdeburg","slots":"16/20","venue":"Blue and White Wolves Games","street":"Otto-von Guericke-Straße 88","start":"08:30","end":"20:30","fee":"20 €","total":20,"booked":15,"pre":0,"reg":"closed","geo":[52.13015,11.63184],"geoQ":"Otto-von Guericke-Straße 88|39108|Magdeburg"},{"tid":"41480","date":"2026-12-12","name":"34. Bedburger Scheunenrangeln","plz":"50181","city":"Bedburg","slots":"23/40","venue":"Clubräume der Bedburger Tabletop Freunde e.V.","street":"Meisenweg 1","start":"09:00","end":"20:00","fee":"25 €","total":40,"booked":12,"pre":11,"geo":[51.00036,6.57361],"geoQ":"Meisenweg 1|50181|Bedburg"},{"tid":"41918","date":"2026-12-19","name":"Age of Oheim IX","plz":"97508","city":"Obereuerheim","slots":"34/30","venue":"SC Obereuerheim 1947 e.V.","street":"Am Gänswasen 1","start":"09:00","end":"19:30","fee":"20 € (Abendkasse: 25 €)","total":30,"booked":22,"pre":12,"geo":[49.99847,10.36092],"geoQ":"Am Gänswasen 1|97508|Obereuerheim"},{"tid":"41221","date":"2026-12-20","name":"9. Würfelpech AoS-Hausturnier","plz":"06114","city":"Halle (Saale)","slots":"16/14","venue":"Würfelpech e.V. Vereinsheim","street":"Hardenbergstraße 23","start":"09:00","end":"19:30","fee":"5 € (Abendkasse: 10 €)","total":14,"booked":4,"pre":12,"geo":[51.49471,11.98116],"geoQ":"Hardenbergstraße 23|06114|Halle (Saale)"},{"tid":"41872","date":"2026-12-27","name":"Wir helfen Kindern","plz":"89075","city":"Ulm","slots":"12/14","venue":"Hexenhaus","street":"Mähringer Weg .75","start":"09:30","end":"18:00","close":"2026-12-23 23:59","fee":"20 €","total":14,"booked":3,"pre":9,"geo":[48.41054,9.9635],"geoQ":"Mähringer Weg .75|89075|Ulm"},{"tid":"41717","date":"2027-01-06","name":"8. AOS Turnier der Tabletop Knights","plz":"84489","city":"Burghausen","slots":"20/30","venue":"JUZ Burghausen","street":"Unghauser Str 20a","start":"09:00","end":"19:00","fee":"20 €","total":30,"booked":6,"pre":14,"geo":[48.16773,12.82444],"geoQ":"Unghauser Str 20a|84489|Burghausen"},{"tid":"41308","date":"2027-01-16","name":"6. AoS Hansecup (Lüneburg) a part of „The Gargoyle Games\"","plz":"21357","city":"Bardowick","slots":"17/18","venue":"Bewiker Hus","street":"Große Straße 16","start":"08:45","end":"19:45","fee":"25 €","total":18,"booked":0,"pre":17,"geo":[53.29395,10.39262],"geoQ":"Große Straße 16|21357|Bardowick"},{"tid":"42222","date":"2027-01-17","name":"Holoclash AoS Nr.2 / 2000pts Turnier","plz":"49835","city":"Wietmarschen","slots":"17/20","venue":"yvolve Nerd Store","street":"Raiffeisenstraße 8","start":"08:00","end":"20:15","fee":"25 €","total":20,"booked":0,"pre":17,"geo":[52.48298,7.22038],"geoQ":"Raiffeisenstraße 8|49835|Wietmarschen"},{"tid":"41644","date":"2027-01-23","name":"Baltic Bash GT 4","plz":"18107","city":"Rostock","slots":"27/40","venue":"Mehrgenerationenhaus Lütten Klein","street":"Danziger Str. 45d","start":"08:00","end":"17:00","endDate":"2027-01-24","fee":"80 €","total":40,"booked":11,"pre":16,"geo":[54.14502,12.05036],"geoQ":"Danziger Str. 45d|18107|Rostock"},{"tid":"38509","date":"2027-01-23","name":"HAMBURG MAJOR AOS 2027 (WCW/ITC)","plz":"22457","city":"Hamburg","cancelled":1,"venue":"Julius Leber Schule","street":"Halstenbeker Str. 41","start":"08:45","end":"20:45","endDate":"2027-01-24","fee":"79 €","geo":[53.62485,9.90385],"geoQ":"Halstenbeker Str. 41|22457|Hamburg"},{"tid":"41801","date":"2027-01-24","name":"AoS: Würfelhammer von Obersendling 10","plz":"81379","city":"München","slots":"30/24","venue":"Zamgwürfelt e.V.","street":"Hofmannstr. 54, 2te Etage","start":"08:30","end":"19:30","fee":"15 €","total":24,"booked":17,"pre":13,"geo":[48.09548,11.5271],"geoQ":"Hofmannstr. 54, 2te Etage|81379|München"},{"tid":"42004","date":"2027-01-30","name":"HSH Tabletop Brawl Vol1","plz":"13051","city":"Berlin","slots":"21/14","venue":"JFE Full House","street":"Ribnitzer Str. 30","start":"08:00","end":"20:00","fee":"20 € (Abendkasse: 25 €)","total":14,"booked":13,"pre":8,"geo":[52.56884,13.4936],"geoQ":"Ribnitzer Str. 30|13051|Berlin"},{"tid":"42414","date":"2027-01-30","name":"32. Würfelgötter AoS Turnier","plz":"45894","city":"Gelsenkirchen","slots":"5/32","venue":"Die Würfelgötter e.V.","street":"Rombergskamp 10","start":"09:00","end":"18:00","fee":"30 €","total":32,"booked":0,"pre":5,"geo":[51.58232,7.0402],"geoQ":"Rombergskamp 10|45894|Gelsenkirchen"},{"tid":"41885","date":"2027-01-31","name":"AOS Sauerland Series 2027 Vol. 1","plz":"59821","city":"Arnsberg","slots":"55/40","venue":"Caritasschule Mariannhill","street":"Mariannhillerweg 2","start":"08:00","end":"20:00","fee":"40 €","total":40,"booked":30,"pre":25,"geo":[51.4112,8.06285],"geoQ":"Mariannhillerweg 2|59821|Arnsberg"},{"tid":"42297","date":"2027-02-06","name":"Würfelsturm im Werratal - 2027 Edition","plz":"37214","city":"Witzenhausen","slots":"1/18","venue":"Werleshausen","street":"Schulviertel 15","start":"09:00","end":"20:00","fee":"30 €","total":18,"booked":0,"pre":1,"geo":[51.32934,9.91918],"geoQ":"Schulviertel 15|37214|Witzenhausen"},{"tid":"42224","date":"2027-02-06","name":"2. TBP Cup AOS","plz":"14473","city":"Potsdam","slots":"10/22","venue":"Freiland Potsdam","street":"Friedrich-Engels-Str. 22","start":"09:00","end":"20:30","fee":"25 € (Abendkasse: 30 €)","total":22,"booked":0,"pre":10,"geo":[52.38953,13.07783],"geoQ":"Friedrich-Engels-Str. 22|14473|Potsdam"},{"tid":"42371","date":"2027-02-13","name":"34th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20","venue":"Blue & White Wolves Games","street":"Otto-von-Guericke-Str. 88","start":"10:00","end":"20:00","fee":"20 € (Abendkasse: 23 €)","total":20,"booked":0,"pre":0,"regOpen":"2026-12-12 10:00","geo":[52.13015,11.63184],"geoQ":"Otto-von-Guericke-Str. 88|39104|Magdeburg"},{"tid":"42245","date":"2027-02-20","name":"Drachenfeuer 12","plz":"86733","city":"Alerheim","slots":"25/24","venue":"Alerheim Schützenheim","street":"Raiffeisenstraße 10","start":"08:45","end":"19:45","fee":"28 €","total":24,"booked":7,"pre":18,"geo":[48.84286,10.61669],"geoQ":"Raiffeisenstraße 10|86733|Alerheim"},{"tid":"42319","date":"2027-02-20","name":"17. AoS Eastside Clash","plz":"04315","city":"Leipzig","slots":"0/24","venue":"Tabletop Sachsen e.V.","street":"Konstantinstraße 13 (Eingang über Lutherstraße 13)","start":"09:00","end":"20:00","fee":"20 € (Abendkasse: 25 €)","total":24,"booked":0,"pre":0,"reg":"manual","geo":[51.34406,12.39739],"geoQ":"Konstantinstraße 13 (Eingang über Lutherstraße 13)|04315|Leipzig"},{"tid":"42082","date":"2027-02-20","name":"Grand Alliance Baden II","plz":"79110","city":"Freiburg Im Breisgau","slots":"29/20","venue":"Haus der Begegnung Freiburg-Landwasser e.V.","street":"Habichtweg 48","start":"09:00","end":"20:00","fee":"20 €","total":20,"booked":20,"pre":9,"geo":[48.02369,7.80805],"geoQ":"Habichtweg 48|79110|Freiburg Im Breisgau"},{"tid":"42434","date":"2027-02-20","name":"10. Kölner Dom Gemetzel","plz":"50676","city":"Köln","slots":"0/24","venue":"Top Tables Köln","street":"Sternengasse 1b","start":"10:00","end":"22:00","fee":"20 €","total":24,"booked":0,"pre":0,"geo":[50.93405,6.95577],"geoQ":"Sternengasse 1b|50676|Köln"},{"tid":"41742","date":"2027-02-27","name":"BAYERN MAJOR AOS 2027 (ITC/WCW)","plz":"93047","city":"Regensburg","slots":"52/50","venue":"Kongress- und Kulturzentrum Kolpinghaus Regensburg","street":"Adolph-Kolping-Straße 1","start":"08:00","end":"18:00","endDate":"2027-02-28","fee":"95 €","total":50,"booked":11,"pre":41,"geo":[49.01935,12.10203],"geoQ":"Adolph-Kolping-Straße 1|93047|Regensburg"},{"tid":"41900","date":"2027-02-27","name":"Excubito´s Spring Brawl","plz":"76149","city":"Karlsruhe-Nordstadt","slots":"31/24","venue":"NCO-Club","street":"Delawarestraße 21","start":"08:30","end":"20:30","fee":"15 €","total":24,"booked":24,"pre":7,"geo":[49.02856,8.38338],"geoQ":"Delawarestraße 21|76149|Karlsruhe-Nordstadt"},{"tid":"41158","date":"2027-03-05","name":"The Gargoyle Games (Age of Sigmar)","plz":"23554","city":"Lübeck","slots":"61/200","venue":"Kulturwerft Gollan","street":"Einsiedelstraße 6","start":"16:00","end":"18:00","endDate":"2027-03-07","fee":"185 €","total":200,"booked":16,"pre":46,"geo":[53.87734,10.68464],"geoQ":"Einsiedelstraße 6|23554|Lübeck"},{"tid":"42089","date":"2027-03-13","name":"6. Noris Cup AoS","plz":"91126","city":"Schwabach","slots":"11/18","venue":"Haus der Gemeinde","street":"Am Wasserschloß 5","start":"08:30","end":"20:00","fee":"30 €","total":18,"booked":1,"pre":10,"geo":[49.36138,11.02654],"geoQ":"Am Wasserschloß 5|91126|Schwabach"},{"tid":"42189","date":"2027-03-20","name":"9. AOS Turnier der Tabletop Knights (2-Täger)","plz":"84489","city":"Burghausen","slots":"11/32","venue":"JUZ Burghausen","street":"Unghauser Str 20a","start":"09:00","end":"19:00","endDate":"2027-03-21","fee":"40 €","total":32,"booked":2,"pre":9,"geo":[48.16773,12.82444],"geoQ":"Unghauser Str 20a|84489|Burghausen"},{"tid":"38510","date":"2027-04-10","name":"LEIPZIG MAJOR AOS 2027 - Caggtus-LAN Messe Leipzig","plz":"04356","city":"Leipzig","slots":"18/48","venue":"Messe Leipzig","street":"Messe Allee 1","start":"08:45","end":"18:30","endDate":"2027-04-11","fee":"89 €","total":48,"booked":4,"pre":14,"geo":[51.39647,12.40124],"geoQ":"Messe Allee 1|04356|Leipzig"},{"tid":"42372","date":"2027-04-10","name":"35th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20","venue":"Blue & White Wolves Games","street":"Otto-von-Guericke-Str. 88","start":"10:00","end":"20:00","fee":"20 € (Abendkasse: 23 €)","total":20,"booked":0,"pre":0,"regOpen":"2027-02-13 10:00","geo":[52.13015,11.63184],"geoQ":"Otto-von-Guericke-Str. 88|39104|Magdeburg"},{"tid":"41645","date":"2027-04-17","name":"Baltic Bash Team Edition 3","plz":"18107","city":"Rostock","slots":"7/42","venue":"Mehrgenerationenhaus Lütten Klein","street":"Danziger Str. 45d","start":"08:00","end":"17:00","endDate":"2027-04-18","fee":"180 €","mode":"Team (3 Spieler je Team)","total":42,"booked":2,"pre":5,"geo":[54.14502,12.05036],"geoQ":"Danziger Str. 45d|18107|Rostock"},{"tid":"41889","date":"2027-04-25","name":"AOS Sauerland Series 2027 Vol. 2","plz":"59821","city":"Arnsberg","slots":"6/40","venue":"Caritasschule Mariannhill","street":"Mariannhillerweg 2","start":"08:00","end":"20:00","fee":"40 €","total":40,"booked":0,"pre":6,"geo":[51.4112,8.06285],"geoQ":"Mariannhillerweg 2|59821|Arnsberg"},{"tid":"42241","date":"2027-05-01","name":"ExcubiCon 2027 - Age of Sigmar","plz":"76337","city":"Waldbronn","slots":"10/36","venue":"Eisporthalle Waldbronn","street":"Ermlis-Allee 1","start":"08:30","end":"20:00","endDate":"2027-05-02","fee":"65 €","total":36,"booked":3,"pre":7,"geo":[48.93256,8.47709],"geoQ":"Ermlis-Allee 1|76337|Waldbronn"},{"tid":"41753","date":"2027-05-15","name":"GERMAN SUPER MAJOR AOS 2027 (ITC/WCW)","plz":"38120","city":"Braunschweig","slots":"14/64","venue":"MEC Millenium Event Center","street":"Madamenweg 77","start":"08:00","end":"18:00","endDate":"2027-05-16","fee":"89 €","total":64,"booked":0,"pre":14,"geo":[52.2584,10.48307],"geoQ":"Madamenweg 77|38120|Braunschweig"},{"tid":"42323","date":"2027-05-15","name":"18. AoS Eastside Clash","plz":"04315","city":"Leipzig","slots":"0/24","venue":"Tabletop Sachsen e.V.","street":"Konstantinstraße 13 (Eingang über Lutherstraße 13)","start":"09:00","end":"20:00","fee":"20 € (Abendkasse: 25 €)","total":24,"booked":0,"pre":0,"reg":"manual","geo":[51.34406,12.39739],"geoQ":"Konstantinstraße 13 (Eingang über Lutherstraße 13)|04315|Leipzig"},{"tid":"41326","date":"2027-05-22","name":"Wicked Dice Tournament 2027 | AoS","plz":"82269","city":"Geltendorf","slots":"130/80","venue":"Schloss Kaltenberg","street":"Schlossstraße 10","start":"08:00","end":"17:30","endDate":"2027-05-23","fee":"keine","total":80,"booked":79,"pre":51,"geo":[48.13144,10.99278],"geoQ":"Schlossstraße 10|82269|Geltendorf"},{"tid":"42373","date":"2027-06-12","name":"36th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20","venue":"Blue & White Wolves Games","street":"Otto-von-Guericke-Str. 88","start":"10:00","end":"20:00","fee":"20 € (Abendkasse: 23 €)","total":20,"booked":0,"pre":0,"regOpen":"2027-04-10 10:00","geo":[52.13015,11.63184],"geoQ":"Otto-von-Guericke-Str. 88|39104|Magdeburg"},{"tid":"41770","date":"2027-06-19","name":"FRANKEN MAJOR AOS 2027 (WCW/ITC)","plz":"96117","city":"Memmelsdorf","slots":"26/50","venue":"Seehofhalle Memmelsdorf","street":"Pödeldorfer Str. 20A","start":"08:00","end":"18:00","endDate":"2027-06-20","fee":"79 €","total":50,"booked":0,"pre":26,"geo":[49.92986,10.95485],"geoQ":"Pödeldorfer Str. 20A|96117|Memmelsdorf"},{"tid":"41940","date":"2027-07-03","name":"Age of Sigmar Cup Volume 1","plz":"42489","city":"Wülfrath","slots":"4/18","venue":"Pinselschwert","street":"Wilhelmstr. 110","start":"09:00","end":"19:00","endDate":"2027-07-04","close":"2027-07-02 00:00","fee":"45 €","final":"Mit Bezahlung und Armeeliste","total":18,"booked":0,"pre":4,"geo":[51.28202,7.03423],"geoQ":"Wilhelmstr. 110|42489|Wülfrath"},{"tid":"41755","date":"2027-08-07","name":"KREFELD MAJOR AOS 2027 - WCW/ITC","plz":"47805","city":"Krefeld","slots":"11/48","venue":"VISAAL Eventlocation","street":"Obergath 154","start":"08:00","end":"18:00","endDate":"2027-08-08","fee":"119 €","total":48,"booked":0,"pre":11,"geo":[51.31319,6.56479],"geoQ":"Obergath 154|47805|Krefeld"},{"tid":"42374","date":"2027-08-14","name":"37th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20","venue":"Blue & White Wolves Games","street":"Otto-von-Guericke-Str. 88","start":"10:00","end":"20:00","fee":"20 € (Abendkasse: 23 €)","total":20,"booked":0,"pre":0,"regOpen":"2027-06-12 10:00","geo":[52.13015,11.63184],"geoQ":"Otto-von-Guericke-Str. 88|39104|Magdeburg"},{"tid":"41767","date":"2027-09-18","name":"HESSEN MAJOR AOS 2027 (WCW/ITC)","plz":"36251","city":"Bad Hersfeld","slots":"21/48","venue":"Schilde-Halle Bad Hersfeld","street":"Benno-Schilde-Platz 4","start":"08:00","end":"18:00","endDate":"2027-09-19","fee":"115 €","total":48,"booked":0,"pre":21,"geo":[50.87123,9.7075],"geoQ":"Benno-Schilde-Platz 4|36251|Bad Hersfeld"},{"tid":"42050","date":"2027-09-18","name":"4. Dresdner Festspiele (in AoS)","plz":"01307","city":"Dresden","slots":"6/32","venue":"Studentenclub Bärenzwinger","street":"Brühlscher Garten 1","start":"09:00","end":"18:00","endDate":"2027-09-19","fee":"60 €","total":32,"booked":0,"pre":6,"geo":[51.05245,13.74519],"geoQ":"Brühlscher Garten 1|01307|Dresden"},{"tid":"41646","date":"2027-09-25","name":"Baltic Bash Team Edition 4","plz":"18107","city":"Rostock","slots":"3/42","venue":"Mehrgenerationenhaus Lütten Klein","street":"Danziger Str. 45d","start":"08:00","end":"17:00","endDate":"2027-09-26","fee":"180 €","mode":"Team (3 Spieler je Team)","total":42,"booked":0,"pre":3,"geo":[54.14502,12.05036],"geoQ":"Danziger Str. 45d|18107|Rostock"},{"tid":"42270","date":"2027-09-25","name":"10. AOS Turnier der Tabletop Knights","plz":"84489","city":"Burghausen","slots":"2/50","venue":"JUZ Burghausen","street":"Unghauser Str 20a","start":"09:00","end":"19:00","fee":"20 €","total":50,"booked":0,"pre":2,"geo":[48.16773,12.82444],"geoQ":"Unghauser Str 20a|84489|Burghausen"},{"tid":"42431","date":"2027-09-25","name":"Hammers of Ortenau 7.0","plz":"77652","city":"Offenburg","slots":"0/30","venue":"Stadtteil- und Familienzentrum am Mühlbach","street":"Vogesenstraße 14","start":"09:00","end":"20:00","close":"2027-09-18 20:00","fee":"25 €","total":30,"booked":0,"pre":0,"geo":[48.47781,7.93802],"geoQ":"Vogesenstraße 14|77652|Offenburg"},{"tid":"42375","date":"2027-10-09","name":"38th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20","venue":"Blue & White Wolves Games","street":"Otto-von-Guericke-Str. 88","start":"10:00","end":"20:00","fee":"20 € (Abendkasse: 23 €)","total":20,"booked":0,"pre":0,"regOpen":"2027-08-14 10:00","geo":[52.13015,11.63184],"geoQ":"Otto-von-Guericke-Str. 88|39104|Magdeburg"},{"tid":"41892","date":"2027-10-17","name":"AOS Sauerland Series 2027 Vol. 3","plz":"59821","city":"Arnsberg","slots":"3/40","venue":"Caritasschule Mariannhill","street":"Mariannhillerweg 2","start":"08:00","end":"20:00","fee":"40 €","total":40,"booked":0,"pre":3,"geo":[51.4112,8.06285],"geoQ":"Mariannhillerweg 2|59821|Arnsberg"},{"tid":"42180","date":"2027-11-12","name":"Raccoon Rumble 2027: AOS | GW WM Qualifier","plz":"95030","city":"Hof","slots":"0/200","venue":"Freiheitshalle Hof","street":"Kulmbacher Str. 4","start":"15:30","end":"17:30","endDate":"2027-11-14","fee":"keine","total":200,"booked":0,"pre":0,"reg":"manual","geo":[50.32031,11.90368],"geoQ":"Kulmbacher Str. 4|95030|Hof"},{"tid":"41757","date":"2027-11-28","name":"LEIPZIG MAJOR TEAM AOS (WCW/ITC)","plz":"04435","city":"Schkeuditz","slots":"3/48","venue":"GloGlobana Messe & Event Campusbana","street":"Münchener Ring 2","start":"08:00","end":"18:00","endDate":"2027-11-29","fee":"269 €","mode":"Team (3 Spieler je Team)","total":48,"booked":0,"pre":3,"geo":[51.40036,12.19352],"geoQ":"Münchener Ring 2|04435|Schkeuditz"},{"tid":"42376","date":"2027-12-11","name":"39th Blue and White Wolves Games Clash","plz":"39104","city":"Magdeburg","slots":"0/20","venue":"Blue & White Wolves Games","street":"Otto-von-Guericke-Str. 88","start":"10:00","end":"20:00","fee":"20 € (Abendkasse: 23 €)","total":20,"booked":0,"pre":0,"regOpen":"2027-10-09 10:00","geo":[52.13015,11.63184],"geoQ":"Otto-von-Guericke-Str. 88|39104|Magdeburg"}];
const FACTIONS = ["Stormcast Eternals", "Cities of Sigmar", "Daughters of Khaine", "Fyreslayers", "Idoneth Deepkin", "Kharadron Overlords", "Lumineth Realm-lords", "Seraphon", "Sylvaneth",
  "Blades of Khorne", "Disciples of Tzeentch", "Hedonites of Slaanesh", "Maggotkin of Nurgle", "Skaven", "Slaves to Darkness", "Helsmiths of Hashut",
  "Flesh-eater Courts", "Nighthaunt", "Ossiarch Bonereapers", "Soulblight Gravelords",
  "Gloomspite Gitz", "Ironjawz", "Kruleboyz", "Bonesplitterz", "Ogor Mawtribes", "Sons of Behemat"];
const ST = { yes: "Ja", maybe: "Vielleicht", no: "Nein" };
const ico = (d, sw) => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2.6) + '" stroke-linecap="square" aria-hidden="true">' + d + '</svg>';
const ICO = {
  yes: ico('<path d="M4 12.5l5 5L20 6.5"/>', 3), no: ico('<path d="M5 5l14 14M19 5L5 19"/>', 3),
  maybe: ico('<path d="M7 8.5a5 5 0 1 1 7.6 4.2c-1.5.8-2.1 1.5-2.1 2.8"/><path d="M12.5 20.5v.01"/>', 2.8),
  ext: ico('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', 2.2), cal: ico('<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', 2.2),
  left: ico('<path d="M15 5l-7 7 7 7"/>'), right: ico('<path d="M9 5l7 7-7 7"/>'), x: ico('<path d="M6 6l12 12M18 6L6 18"/>'),
  plus: ico('<path d="M12 5v14M5 12h14"/>', 2.8), pin: ico('<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/>', 2.2)
};
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = p => p + "_" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, "0");
const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => iso(new Date());
const dOf = s => new Date(s + "T00:00:00");
const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const fmtDay = s => { const d = dOf(s); return WD[d.getDay()] + " " + pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "."; };
const fmtLong = s => { const d = dOf(s); return WD[d.getDay()] + ", " + pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear(); };

// ---------- Zustand ----------
// Filter sind persönlich und bleiben im Browser
const prefs = (() => { try { return Object.assign({ hideCancelled: true }, JSON.parse(localStorage.getItem(PREF_KEY) || "{}")); } catch (e) { return { hideCancelled: true }; } })();
const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} };
let state = CLOUD ? null : load();
function defaultState(){ return { players: [], tournaments: [], votes: {}, cal: {}, teamReg: {} }; }
// Team-Anmeldung von TTTB pro Turnier: "" (nichts) / "plan" (wollen uns anmelden) / "reg" (angemeldet)
const TEAMREG = { plan: "TTTB will sich anmelden", reg: "TTTB angemeldet" };
const teamReg = t => ((state && state.teamReg) || {})[t.id] || "";
function load(){
  let s = null; try { s = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) {}
  s = Object.assign(defaultState(), s || {});
  mergeSeed(s);
  return s;
}
// neue Turniere aus der mitgelieferten Liste ergänzen, bekannte (gleiche T³-ID) aktualisieren
function mergeSeed(s){
  if ((s.seedVer || 0) > SEED_VER) return;   // die Datenbank hat schon eine neuere Liste
  s.seedVer = SEED_VER;
  SEED.forEach(x => {
    const t = s.tournaments.find(y => y.tid === x.tid);
    if (!t) s.tournaments.push(Object.assign({ id: "t3_" + x.tid, src: "t3" }, x));
    else if (t.src === "t3" && !t.edited){ Object.assign(t, x); if (!x.cancelled) delete t.cancelled; }
  });
}
function save(){ if (CLOUD) return; try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { alert("Speichern fehlgeschlagen: " + e.message); } }
// Änderung: sofort lokal anzeigen; mit Firebase wird dieselbe Änderung in einer Transaktion auf den aktuellen
// Server-Stand angewendet. So gehen gleichzeitige Abstimmungen mehrerer Leute nicht verloren.
// Sicherheitsstopp: Eine normale Änderung darf höchstens eine Person bzw. ein Turnier entfernen und den Stand nicht
// stark verkleinern. Nur Import und Wiederherstellen (bewusste Aktionen mit Sicherung vorher) dürfen mehr.
function shrinkProblem(before, after){
  const pb = (before.players || []).length, pa = (after.players || []).length;
  const tb = (before.tournaments || []).length, ta = (after.tournaments || []).length;
  const vb = Object.values(before.votes || {}).reduce((n, v) => n + Object.keys(v || {}).length, 0);
  const va = Object.values(after.votes || {}).reduce((n, v) => n + Object.keys(v || {}).length, 0);
  const sb = JSON.stringify(before).length, sa = JSON.stringify(after).length;
  if (pa < pb - 1) return "Es würden " + (pb - pa) + " Spieler:innen auf einmal gelöscht.";
  if (ta < tb - 1) return "Es würden " + (tb - ta) + " Turniere auf einmal gelöscht.";
  if (pa === pb && vb > 10 && va < vb * 0.5) return "Mehr als die Hälfte aller Abstimmungen würde verschwinden.";
  if (sb > 5000 && sa < sb * 0.6) return "Der Team-Stand würde um mehr als 40 % kleiner.";
  return "";
}
let lastServer = null;
function mutate(fn, opts){
  if (!state) return;
  const allowShrink = !!(opts && opts.allowShrink);
  const before = JSON.parse(JSON.stringify(state));
  fn(state);
  const prob = allowShrink ? "" : shrinkProblem(before, state);
  if (prob){ state = before; render(); alert("Sicherheitsstopp – nichts gespeichert.\n" + prob); return; }
  render();
  if (!CLOUD){ save(); return; }
  fsDb.runTransaction(async tx => {
    const snap = await tx.get(dbRef);
    if (!snap.exists) throw new Error("Team-Stand nicht gefunden");
    const old = Object.assign(defaultState(), snap.data()), cur = JSON.parse(JSON.stringify(old));
    fn(cur);
    if (!Array.isArray(cur.players) || !Array.isArray(cur.tournaments)) throw new Error("ungültiger Stand");
    const p2 = allowShrink ? "" : shrinkProblem(old, cur);
    if (p2) throw new Error("Sicherheitsstopp: " + p2);
    tx.set(dbRef, JSON.parse(JSON.stringify(cur)));
  }).catch(e => {
    console.error(e); setSync("Speichern fehlgeschlagen: " + (e.code || e.message));
    if (lastServer){ state = JSON.parse(JSON.stringify(lastServer)); render(); }   // lokale Änderung zurücknehmen
    if (String(e.message || "").indexOf("Sicherheitsstopp") === 0) alert(e.message + "\nNichts gespeichert.");
  });
}
let fsDb = null, dbRef = null;
function setSync(t){ const el = document.getElementById("sync"); if (el) el.textContent = t || ""; }
const players = () => state.players.filter(p => !p.inactive);
const playerById = id => state.players.find(p => p.id === id);
function getMe(){ const id = localStorage.getItem(ME_KEY) || ""; return playerById(id) ? id : ""; }

// ---------- Kalender & Abstimmung ----------
// Kalendereinträge pro Person: { id, type: "free"|"block", start, end, note }
// Einzelne Tage gehen vor Zeiträumen, sonst gilt der zuletzt angelegte Eintrag.
function calStatus(pid, ds){
  const items = (state.cal[pid] || []).filter(i => ds >= i.start && ds <= (i.end || i.start));
  if (!items.length) return null;
  const single = items.filter(i => (i.end || i.start) === i.start);
  const win = (single.length ? single : items).slice(-1)[0];
  return { st: win.type === "free" ? "yes" : "no", item: win };
}
// Ergebnis pro Person: eigene Abstimmung geht vor, sonst Kalender, sonst offen
function effVote(t, pid){
  const v = (state.votes[t.id] || {})[pid];
  if (v) return { st: v, src: "manual" };
  const c = calStatus(pid, t.date);
  if (c) return { st: c.st, src: "cal", note: c.item.note || "" };
  return { st: "", src: "" };
}
function tally(t){
  const r = { yes: [], maybe: [], no: [], open: [] };
  players().forEach(p => { const v = effVote(t, p.id); (r[v.st] || r.open).push({ p: p, v: v }); });
  return r;
}
function setVote(tid, pid, st){
  mutate(s => { s.votes[tid] = s.votes[tid] || {}; if (!st || s.votes[tid][pid] === st) delete s.votes[tid][pid]; else s.votes[tid][pid] = st; });
}
const tUrl = t => t.url || (t.tid ? T3 + t.tid : "");
// Plätze: belegt (bezahlt), vorgemerkt (angemeldet, noch nicht bezahlt), frei
function placeInfo(t){
  if (t.total){ const b = t.booked || 0, p = t.pre || 0; return { b: b, p: p, n: t.total, free: Math.max(0, t.total - b), full: b >= t.total, over: b + p >= t.total }; }
  const m = /^(\d+)\/(\d+)$/.exec(t.slots || ""); return m ? { b: null, p: null, sum: +m[1], n: +m[2], full: +m[1] >= +m[2] } : null;
}
const fmtDT = s => { if (!s) return ""; const [d, tm] = s.split(" "); const x = dOf(d); return pad(x.getDate()) + "." + pad(x.getMonth() + 1) + "." + (tm ? " " + tm : ""); };
// Anmeldestatus: geschlossen / noch nicht offen / offen bis …
function regInfo(t){
  if (t.cancelled) return null;
  const now = new Date(), at = x => new Date(x.replace(" ", "T") + ":00");
  if (t.reg === "closed" || (t.close && at(t.close) < now)) return { k: "closed", txt: "Anmeldung geschlossen" };
  if (t.reg === "manual") return { k: "wait", txt: "Anmeldung noch nicht offen", long: "Wird vom Veranstalter von Hand eröffnet" };
  if (t.regOpen && at(t.regOpen) > now) return { k: "wait", txt: "Anmeldung ab " + fmtDT(t.regOpen), long: "Startet am " + fmtDT(t.regOpen) + " Uhr" };
  if (t.close) return { k: "open", txt: "Anmeldung bis " + fmtDT(t.close), long: "Offen bis " + fmtDT(t.close) + " Uhr" };
  return { k: "open", txt: "", long: "Offen" };
}
const daysLeft = s => Math.ceil((new Date(s.replace(" ", "T") + ":00") - new Date()) / 86400000);
function placesHtml(t, big){
  const pi = placeInfo(t); if (!pi) return "";
  if (pi.b == null) return '<span class="slots' + (pi.full ? " full" : "") + '" title="Anmeldungen / Plätze">' + pi.sum + '/' + pi.n + (pi.full ? ' · voll' : '') + '</span>';
  const w = x => Math.min(100, Math.round(x / pi.n * 100));
  const bar = '<span class="pbar" title="' + pi.b + ' belegt · ' + pi.p + ' vorgemerkt · ' + pi.free + ' frei (von ' + pi.n + ')"><i class="pb-b" style="width:' + w(pi.b) + '%"></i><i class="pb-p" style="width:' + Math.min(100 - w(pi.b), w(pi.p)) + '%"></i></span>';
  if (!big) return bar + '<span class="pnum"><b>' + pi.b + '</b>/' + pi.n + (pi.p ? ' <em>+' + pi.p + '</em>' : '') + (pi.full ? ' · <span class="bad">voll</span>' : '') + '</span>';
  return '<div class="pbig">' + bar + '<div class="pleg"><span class="lb"><i></i>' + pi.b + ' belegt</span><span class="lp"><i></i>' + pi.p + ' vorgemerkt</span><span class="lf"><i></i>' + pi.free + ' frei</span><span class="mut">von ' + pi.n + ' Plätzen</span></div></div>';
}
const slotInfo = t => { const m = /^(\d+)\/(\d+)$/.exec(t.slots || ""); return m ? { a: +m[1], b: +m[2], full: +m[1] >= +m[2] } : null; };
const nearBerlin = t => (!t.country || t.country === "de") && /^1[0-6]/.test(t.plz || "");
const COUNTRIES = { de: "Deutschland", at: "Österreich", ch: "Schweiz", nl: "Niederlande", be: "Belgien", lu: "Luxemburg", dk: "Dänemark", pl: "Polen", cz: "Tschechien", fr: "Frankreich", gb: "Großbritannien", it: "Italien", es: "Spanien", se: "Schweden", no: "Norwegen" };
const flag = c => c && c !== "de" ? String.fromCodePoint(...c.toUpperCase().split("").map(x => 127397 + x.charCodeAt(0))) + " " : "";
const isTeam = t => /team/i.test(t.mode || "");

// ---------- Kleinteile ----------
function avatar(p, cls){
  if (p.avatar) return '<span class="av ' + (cls || "") + '"><img src="' + esc(p.avatar) + '" alt=""></span>';
  const ini = (p.name || "?").trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  let h = 0; for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) % 360;
  return '<span class="av ' + (cls || "") + '" style="--h:' + h + '">' + esc(ini) + '</span>';
}
const srcLabel = v => v.src === "manual" ? "selbst abgestimmt" : v.src === "cal" ? "aus dem Kalender" + (v.note ? " (" + v.note + ")" : "") : "noch offen";

// ---------- Turnierliste ----------
const UIS = { open: null, showPast: false };
function visibleTournaments(){
  return state.tournaments.filter(t => !(prefs.hideCancelled && t.cancelled)).sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
}
function renderMain(){
  const me = getMe(), td = today(), all = visibleTournaments();
  const up = all.filter(t => t.date >= td), past = all.filter(t => t.date < td);
  const yesAny = up.filter(t => tally(t).yes.length);
  let h = '<section class="hero">' +
    '<div><h1>Turniere<a class="h1-link" href="https://www.tabletopturniere.de/overview?gid=142" target="_blank" rel="noopener" title="Alle Age-of-Sigmar-Turniere auf tabletopturniere.de">tabletopturniere.de ' + ICO.ext + '</a></h1><p class="lead">Age of Sigmar · ' + up.length + ' anstehende Termine' + (yesAny.length ? ' · <b>' + yesAny.length + '</b> mit Zusagen' : '') + '</p></div>' +
    '<div class="filters">' +
      ['fCancel|hideCancelled|Abgesagte ausblenden', 'fYes|onlyYes|Nur mit Zusagen', 'fNear|onlyNear|Nur Berlin & Umgebung'].map(x => { const [id, k, l] = x.split("|");
        return '<label class="fchip' + (prefs[k] ? " on" : "") + '"><input type="checkbox" id="' + id + '"' + (prefs[k] ? " checked" : "") + '><span class="fbox">' + ICO.yes + '</span>' + esc(l) + '</label>'; }).join("") +
    '</div><div class="sortbar">' +
      '<span class="sb-l">Format</span><div class="seg">' + [["", "Alle"], ["single", "Einzel"], ["team", "Team"]].map(o => '<button type="button" class="' + ((prefs.fmt || "") === o[0] ? "on" : "") + '" data-fmt="' + o[0] + '">' + o[1] + '</button>').join("") + '</div>' +
      '<span class="sb-l">Sortieren</span><div class="seg">' + [["date", "Datum"], ["dist", "Entfernung"]].map(o => '<button type="button" class="' + ((prefs.sort || "date") === o[0] ? "on" : "") + '" data-sort="' + o[0] + '">' + o[1] + '</button>').join("") + '</div>' +
    '</div></section>';
  if (!players().length) h += '<div class="note">Noch keine Spieler:innen angelegt. <a href="#manage">In der Verwaltung hinzufügen</a>, dann kann abgestimmt werden.</div>';
  else if (!me) h += '<div class="note">Oben rechts auswählen, wer du bist – dann kannst du abstimmen.</div>';
  let list = up.filter(t => (!prefs.onlyYes || tally(t).yes.length) && (!prefs.onlyNear || nearBerlin(t)) &&
    (prefs.fmt === "team" ? isTeam(t) : prefs.fmt === "single" ? !isTeam(t) : true));
  const byDist = prefs.sort === "dist";
  if (byDist) list = list.slice().sort((a, b) => (a.geo ? kmFromBerlin(a.geo) : 1e6) - (b.geo ? kmFromBerlin(b.geo) : 1e6) || a.date.localeCompare(b.date));
  h += '<div class="tlist' + (byDist ? ' bydist' : '') + '">' + listHtml(list, me, false, byDist) + '</div>';
  if (past.length){
    h += '<button type="button" class="linkbtn past-t" data-past>' + (UIS.showPast ? "▾" : "▸") + ' Vergangene Turniere (' + past.length + ')</button>';
    if (UIS.showPast) h += '<div class="tlist past">' + listHtml(past.slice().reverse(), me, true) + '</div>';
  }
  return h;
}
function listHtml(list, me, isPast, flat){
  if (!list.length) return '<p class="empty">Keine Turniere für diese Auswahl.</p>';
  let h = "", lastM = "";
  list.forEach(t => {
    const m = t.date.slice(0, 7);
    if (m !== lastM && !isPast && !flat){ lastM = m; h += '<div class="mhead">' + MONTHS[+m.slice(5) - 1] + ' ' + m.slice(0, 4) + '</div>'; }
    h += rowHtml(t, me, isPast);
  });
  return h;
}
function rowHtml(t, me, isPast){
  const tl = tally(t), si = slotInfo(t), mv = me ? effVote(t, me) : null, open = UIS.open === t.id;
  const url = tUrl(t);
  const meBtns = me && !isPast ? '<div class="vote" role="group" aria-label="Meine Abstimmung">' + ["yes", "maybe", "no"].map(k =>
      '<button type="button" class="vb vb-' + k + (mv.st === k ? (mv.src === "cal" ? " on cal" : " on") : "") + '" data-vote="' + k + '" data-t="' + t.id + '" title="' + ST[k] + (mv.st === k && mv.src === "cal" ? " – aus deinem Kalender, klicken zum Bestätigen" : "") + '">' + ICO[k] + '</button>').join("") + '</div>' : '<div class="vote"></div>';
  let h = '<div class="trow' + (t.cancelled ? " cancelled" : "") + (tl.yes.length ? " has-yes" : "") + (open ? " open" : "") + '" data-row="' + t.id + '">' +
    '<div class="t-date"><b>' + fmtDay(t.date).slice(3) + '</b><span>' + fmtDay(t.date).slice(0, 2) + (prefs.sort === "dist" ? ' ' + t.date.slice(0, 4) : '') + '</span></div>' +
    '<div class="t-main"><div class="t-name">' + (teamReg(t) ? '<span class="treg treg-' + teamReg(t) + '" title="' + TEAMREG[teamReg(t)] + '">' + (teamReg(t) === "reg" ? ICO.yes + 'angemeldet' : 'geplant') + '</span>' : '') + esc(t.name) + (url ? ' <a class="t-ext" href="' + esc(url) + '" target="_blank" rel="noopener" title="Auf tabletopturniere.de öffnen">' + ICO.ext + '</a>' : '') + '</div>' +
      // feste Spalten: Ort | km | Uhrzeit | Plätze | Hinweise – damit alles untereinander steht
      '<div class="t-meta">' +
        '<button type="button" class="m-loc t-loc" data-map="' + t.id + '" title="Auf der Karte zeigen">' + ICO.pin + '<span>' + flag(t.country) + esc((t.plz ? t.plz + " " : "") + (t.city || "")) + '</span></button>' +
        '<span class="m-km">' + (t.geo ? kmFromBerlin(t.geo) + ' km' : '') + '</span>' +
        '<span class="m-time">' + (t.start ? t.start + (t.end ? '–' + t.end : '') : '') + '</span>' +
        '<span class="m-pl">' + (t.cancelled ? '' : placesHtml(t)) + '</span>' +
        '<span class="m-tags">' + (nearBerlin(t) ? '<span class="tag near">nah</span>' : '') + (isTeam(t) ? '<span class="tag team" title="' + esc(t.mode) + '">Team' + ((/(\d+)\s*Spieler/.exec(t.mode) || [])[1] ? ' · ' + /(\d+)\s*Spieler/.exec(t.mode)[1] + 'er' : '') + '</span>' : '') + (t.endDate ? '<span class="tag">' + (Math.round((dOf(t.endDate) - dOf(t.date)) / 86400000) + 1) + ' Tage</span>' : '') +
        (t.cancelled ? '<span class="tag bad">abgesagt</span>' : '') +
        ((ri => !ri ? '' : ri.k === "closed" ? '<span class="tag bad">Anmeldung geschlossen</span>' : ri.k === "wait" ? '<span class="tag soon" title="' + esc(ri.long) + '">' + esc(ri.txt) + '</span>' :
          (t.close && daysLeft(t.close) <= 21 ? '<span class="tag warn" title="Anmeldeschluss ' + fmtDT(t.close) + '">' + esc(ri.txt) + '</span>' : ''))(regInfo(t))) +
        (t.src !== "t3" ? '<span class="tag">eigener Termin</span>' : '') + '</span></div></div>' +
    '<button type="button" class="t-team" data-team="' + t.id + '" aria-expanded="' + open + '">' +
      '<span class="cnt c-yes">' + ICO.yes + tl.yes.length + '</span><span class="cnt c-maybe">' + ICO.maybe + tl.maybe.length + '</span><span class="cnt c-no">' + ICO.no + tl.no.length + '</span>' +
      '</button>' + meBtns + '</div>';
  if (open) h += detailHtml(t, me, isPast);
  return h;
}
function detailHtml(t, me, isPast){
  const tl = tally(t);
  const grp = (k, lbl) => tl[k].length ? '<div class="dgrp d-' + k + '"><h4>' + lbl + ' · ' + tl[k].length + '</h4>' + tl[k].map(x =>
    '<div class="dp">' + avatar(x.p, "sm") + '<span class="dn">' + esc(x.p.name) + '</span><span class="ds">' + esc(srcLabel(x.v)) + '</span>' +
    '</div>').join("") + '</div>' : '';
  const info = [];
  const when = fmtLong(t.date) + (t.start ? ', ' + t.start + ' Uhr' : '') + (t.endDate ? ' – ' + fmtLong(t.endDate) : '') + (t.end ? (t.endDate ? ', ' : ' – ') + t.end + ' Uhr' : '');
  info.push(['Zeit', esc(when)]);
  info.push(['Ort', '<button type="button" class="t-loc big" data-map="' + t.id + '">' + ICO.pin + '<span>' + (t.venue ? '<b>' + esc(t.venue) + '</b><br>' : '') + (t.street ? esc(t.street) + '<br>' : '') + esc(((t.plz || "") + " " + (t.city || "")).trim()) + '</span></button>']);
  if (!t.cancelled && placeInfo(t)) info.push(['Plätze', placesHtml(t, true)]);
  const ri = regInfo(t);
  if (ri) info.push(['Anmeldung', ri.k === "closed" ? '<span class="bad">Geschlossen</span>' : ri.k === "wait" ? '<span class="soonc">' + esc(ri.long) + '</span>' : 'Offen']);
  if (t.close) info.push(['Anmeldeschluss', esc(fmtDT(t.close)) + ' Uhr' + (daysLeft(t.close) >= 0 ? ' <span class="mut">(noch ' + daysLeft(t.close) + ' Tag' + (daysLeft(t.close) === 1 ? '' : 'e') + ')</span>' : ' <span class="bad">(vorbei)</span>')]);
  if (t.fee) info.push(['Startgebühr', esc(t.fee)]);
  info.push(['Modus', esc(t.mode || "Einzelspieler") + (t.final ? ' · ' + esc(t.final) : '')]);
  info.unshift(['Team TTTB', '<select class="tregsel" data-treg="' + t.id + '"' + (getMe() ? '' : ' disabled title="Zum Ändern oben rechts anmelden"') + '>' +
    [["", "– nicht angemeldet –"], ["plan", "Wir wollen uns anmelden"], ["reg", "Wir sind angemeldet"]].map(o => '<option value="' + o[0] + '"' + (teamReg(t) === o[0] ? " selected" : "") + '>' + o[1] + '</option>').join("") + '</select>']);
  const infoHtml = '<div class="tinfo">' + info.map(x => '<div class="ti"><span class="til">' + x[0] + '</span><span class="tiv">' + x[1] + '</span></div>').join("") +
    (tUrl(t) ? '<div class="ti"><span class="til"></span><span class="tiv"><a href="' + esc(tUrl(t)) + '" target="_blank" rel="noopener">Turnierseite auf tabletopturniere.de ' + ICO.ext + '</a></span></div>' : '') + '</div>';
  return '<div class="tdetail" data-detail="' + t.id + '">' + infoHtml + '<div class="dgrid">' + grp("yes", "Ja") + grp("maybe", "Vielleicht") + grp("no", "Nein") + grp("open", "Noch offen") + '</div>' +
    '<p class="dhint">' + fmtLong(t.date) + '. „Aus dem Kalender“ wird automatisch übernommen, eine eigene Abstimmung überschreibt es. Ein zweiter Klick auf die eigene Auswahl nimmt sie zurück.</p></div>';
}
// Tooltip beim Drüberfahren (Desktop)
function popFor(btn){
  const t = state.tournaments.find(x => x.id === btn.dataset.team); if (!t) return;
  const tl = tally(t), pop = document.getElementById("pop");
  const line = (k, lbl) => tl[k].length ? '<div class="pl pl-' + k + '"><b>' + lbl + ':</b> ' + tl[k].map(x => esc(x.p.name) + (x.v.src === "cal" ? '<i>¹</i>' : '')).join(", ") + '</div>' : '';
  pop.innerHTML = line("yes", "Ja") + line("maybe", "Vielleicht") + line("no", "Nein") + line("open", "Offen") + (players().some(p => effVote(t, p.id).src === "cal") ? '<div class="pfoot">¹ aus dem Kalender</div>' : '') || "Noch niemand im Team.";
  const r = btn.getBoundingClientRect(); pop.hidden = false;
  const w = pop.offsetWidth; pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px"; pop.style.top = (r.bottom + window.scrollY + 6) + "px";
}

// ---------- Karte: Klick auf PLZ/Ort öffnet ein Fenster mit Karte und Pin ----------
const BERLIN = [52.5200, 13.4050];
function kmFromBerlin(g){
  const R = 6371, rad = x => x * Math.PI / 180, dLa = rad(g[0] - BERLIN[0]), dLo = rad(g[1] - BERLIN[1]);
  const a = Math.sin(dLa / 2) ** 2 + Math.cos(rad(BERLIN[0])) * Math.cos(rad(g[0])) * Math.sin(dLo / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}
// Koordinaten zur PLZ über OpenStreetMap (Nominatim); einmal gefunden, werden sie am Turnier gespeichert
async function geocode(t){
  const key = [t.street, t.plz, t.city].join("|");
  if (t.geo && (t.geoQ === key || (!t.street && !t.geoQ))) return t.geo;
  const base = "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=" + (t.country || "de") + "&accept-language=de";
  const tries = [];
  if (t.street && t.plz) tries.push(base + "&street=" + encodeURIComponent(cleanStreet(t.street)) + "&postalcode=" + encodeURIComponent(t.plz));
  if (t.plz) tries.push(base + "&postalcode=" + encodeURIComponent(t.plz));
  if (t.city) tries.push(base + "&q=" + encodeURIComponent(((t.plz || "") + " " + t.city).trim()));
  for (const u of tries){
    try { const j = await (await fetch(u, { headers: { Accept: "application/json" } })).json();
      if (j && j[0]){ const g = [+(+j[0].lat).toFixed(5), +(+j[0].lon).toFixed(5)]; const id = t.id; mutate(s => { const x = s.tournaments.find(y => y.id === id); if (x){ x.geo = g; x.geoQ = key; } }); return g; } } catch (e) {}
  }
  return null;
}
// Straße für Navigation/Suche säubern: Zusätze wie „(Eingang …)“, „, 1. OG“ weg, „.75“ → „75“
const cleanStreet = st => String(st || "").split(" · ")[0].replace(/\(.*?\)/g, "").replace(/,.*$/, "").replace(/\s\.(\d)/, " $1").replace(/\s+/g, " ").trim();
// genaue Zieladresse für Google Maps (Route/Suche): Straße, PLZ Ort – ohne Straße nur PLZ Ort
const navAddr = t => [cleanStreet(t.street), ((t.plz || "") + " " + (t.city || "")).trim()].filter(Boolean).join(", ") + ", " + (COUNTRIES[t.country || "de"] || "");
let leafletP = null;
function loadLeaflet(){
  if (window.L) return Promise.resolve(window.L);
  if (leafletP) return leafletP;
  leafletP = new Promise((res, rej) => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(css);
    const js = document.createElement("script"); js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    js.onload = () => window.L ? res(window.L) : rej(new Error("Leaflet fehlt")); js.onerror = () => { leafletP = null; rej(new Error("Karte konnte nicht geladen werden")); };
    document.head.appendChild(js);
  });
  return leafletP;
}
const PIN_SVG = '<svg viewBox="0 0 32 44" width="32" height="44" aria-hidden="true"><path d="M16 1C8 1 2 7.2 2 15c0 10.5 14 27 14 27s14-16.5 14-27C30 7.2 24 1 16 1z" fill="#c9a24a" stroke="#1a1408" stroke-width="2"/><circle cx="16" cy="15" r="5.5" fill="#1a1408"/></svg>';
let mapObj = null;
function closeModal(){ const m = document.getElementById("modal"); m.hidden = true; if (mapObj){ mapObj.remove(); mapObj = null; } document.getElementById("modalBox").innerHTML = ""; }
async function openMap(tid){
  const t = state.tournaments.find(x => x.id === tid); if (!t) return;
  const addr = [t.venue, t.street, ((t.plz || "") + " " + (t.city || "")).trim()].filter(Boolean).join(", "), q = encodeURIComponent(navAddr(t)), url = tUrl(t);
  const box = document.getElementById("modalBox"), m = document.getElementById("modal");
  box.innerHTML = '<div class="mb-h"><div><h3>' + esc(t.name) + '</h3><div class="mb-sub">' + fmtLong(t.date) + ' · ' + ICO.pin + ' ' + esc(addr) + '<span id="mapKm"></span></div></div><button type="button" class="ib" data-close title="Schließen">' + ICO.x + '</button></div>' +
    '<div class="mapbox" id="mapBox"><div class="map-msg">Karte wird geladen …</div></div>' +
    '<div class="mb-f"><a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=' + q + '" target="_blank" rel="noopener">In Google Maps öffnen</a>' +
    '<a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&origin=Berlin&destination=' + q + '" target="_blank" rel="noopener">Route ab Berlin</a>' +
    (url ? '<a class="btn" href="' + esc(url) + '" target="_blank" rel="noopener">Zum Turnier ' + ICO.ext + '</a>' : '') + '</div>';
  m.hidden = false;
  const g = await geocode(t), mb = document.getElementById("mapBox"); if (!mb || m.hidden) return;
  if (!g){ mb.innerHTML = '<div class="map-msg">Ort nicht gefunden. Über „In Google Maps öffnen“ geht es trotzdem.</div>'; return; }
  const km = document.getElementById("mapKm"); if (km) km.textContent = " · ca. " + kmFromBerlin(g) + " km Luftlinie von Berlin";
  try {
    const L = await loadLeaflet(); if (m.hidden) return;
    mb.innerHTML = ""; mapObj = L.map(mb, { zoomControl: true, scrollWheelZoom: true }).setView(g, 7);
    // Dunkle Esri-Karte (ohne API-Key) plus Ortsnamen; den Messington gibt ein CSS-Filter
    const esri = n => "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/" + n + "/MapServer/tile/{z}/{y}/{x}";
    L.tileLayer(esri("World_Dark_Gray_Base"), { maxZoom: 16, attribution: 'Karte &copy; Esri, HERE, Garmin, &copy; OpenStreetMap' }).addTo(mapObj);
    L.tileLayer(esri("World_Dark_Gray_Reference"), { maxZoom: 16 }).addTo(mapObj);
    L.marker(g, { icon: L.divIcon({ className: "gpin", html: PIN_SVG, iconSize: [32, 44], iconAnchor: [16, 43] }), title: t.name }).addTo(mapObj);
    // Berlin immer mit im Bild: kleiner Punkt, gestrichelte Linie zum Turnierort, Ausschnitt passend auf beide
    L.marker(BERLIN, { icon: L.divIcon({ className: "bpin", html: '<span></span><b>Berlin</b>', iconSize: [12, 12], iconAnchor: [6, 6] }), title: "Berlin", keyboard: false }).addTo(mapObj);
    L.polyline([BERLIN, g], { color: "#e0bd66", weight: 2, opacity: .8, dashArray: "6 7" }).addTo(mapObj);
    const fit = () => { if (!mapObj) return; mapObj.invalidateSize(); mapObj.fitBounds(L.latLngBounds([BERLIN, g]), { padding: [60, 60], maxZoom: 9 }); };
    fit(); setTimeout(fit, 60);
  } catch (e) {
    // Ersatz ohne Bibliothek: OpenStreetMap-Karte als eingebettete Seite
    const d = .06;
    mb.innerHTML = '<iframe class="map-frame" title="Karte" src="https://www.openstreetmap.org/export/embed.html?bbox=' + (g[1] - d * 1.6) + '%2C' + (g[0] - d) + '%2C' + (g[1] + d * 1.6) + '%2C' + (g[0] + d) + '&layer=mapnik&marker=' + g[0] + '%2C' + g[1] + '"></iframe>';
  }
}

// ---------- Kalender ----------
const CALS = { y: 0, m: 0, who: "", team: false, pop: null };
(function(){ const d = new Date(); CALS.y = d.getFullYear(); CALS.m = d.getMonth(); })();
function renderCalendar(){
  const me = getMe(); if (!CALS.who || !playerById(CALS.who)) CALS.who = me || (players()[0] || {}).id || "";
  const p = playerById(CALS.who);
  let h = '<section class="hero"><div><h1>Kalender</h1><p class="lead">Trag ein, wann du kannst oder nicht kannst. Bei Turnieren an diesen Tagen wird das automatisch übernommen, solange du nicht selbst abstimmst.</p></div></section>';
  if (!players().length) return h + '<div class="note">Noch keine Spieler:innen angelegt. <a href="#manage">Verwaltung</a></div>';
  h += '<div class="calbar"><div class="calnav"><button type="button" class="ib" data-cm="-1">' + ICO.left + '</button><b>' + MONTHS[CALS.m] + ' ' + CALS.y + '</b><button type="button" class="ib" data-cm="1">' + ICO.right + '</button><button type="button" class="linkbtn" data-cm="0">Heute</button></div>' +
    '<div class="seg"><button type="button" class="' + (!CALS.team ? "on" : "") + '" data-cteam="0">Person</button><button type="button" class="' + (CALS.team ? "on" : "") + '" data-cteam="1">Ganzes Team</button></div>' +
    (!CALS.team ? '<select id="calWho">' + players().map(x => '<option value="' + x.id + '"' + (x.id === CALS.who ? " selected" : "") + '>' + esc(x.name) + (x.id === me ? " (ich)" : "") + '</option>').join("") + '</select>' : '') + '</div>';
  if (!me) h += '<div class="note">Du bist nicht angemeldet: Der Kalender ist nur zum Ansehen. Oben rechts über das Konto-Symbol anmelden.</div>';
  else if (!CALS.team && CALS.who !== me) h += '<div class="note">Du siehst den Kalender von ' + esc((p || {}).name || "") + '. Ändern kannst du nur deinen eigenen.</div>';
  h += '<p class="calhelp">Mit der Maus über einen Tag fahren (am Handy antippen): dort ' + (CALS.team ? 'siehst du, wer kann, und stimmst für die Turniere ab.' : 'setzt du <span class="lg lg-free">kann</span> / <span class="lg lg-block">kann nicht</span> und stimmst direkt für die Turniere des Tages ab. Für Urlaub o. Ä. unten einen Zeitraum eintragen.') + '</p>';
  const first = new Date(CALS.y, CALS.m, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const tByDay = {}; visibleTournaments().forEach(t => { (tByDay[t.date] = tByDay[t.date] || []).push(t); });
  h += '<div class="cal"><div class="cal-wd">' + ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(x => '<span>' + x + '</span>').join("") + '</div><div class="cal-grid">';
  for (let i = 0; i < 42; i++){
    const d = new Date(start); d.setDate(start.getDate() + i); const ds = iso(d), inM = d.getMonth() === CALS.m;
    if (i === 35 && !inM) break;
    const ts = tByDay[ds] || [];
    let cls = "cd" + (inM ? "" : " out") + (ds === today() ? " today" : "") + (d.getDay() % 6 === 0 ? " we" : "");
    let inner = '<span class="cdn">' + d.getDate() + '</span>';
    if (!CALS.team && p){ const c = calStatus(p.id, ds); if (c){ cls += c.st === "yes" ? " free" : " block"; if (c.item.note) inner += '<span class="cnote">' + esc(c.item.note) + '</span>'; } }
    if (CALS.team){ inner += '<span class="cteam">' + players().map(x => { const c = calStatus(x.id, ds); return c ? '<i class="' + (c.st === "yes" ? "f" : "b") + '" title="' + esc(x.name + ": " + (c.st === "yes" ? "kann" : "kann nicht") + (c.item.note ? " (" + c.item.note + ")" : "")) + '">' + esc((x.name || "?").slice(0, 2)) + '</i>' : ''; }).join("") + '</span>'; }
    if (ts.length) inner += '<span class="cts">' + ts.slice(0, 2).map(t => { const y = tally(t).yes.length; return '<span class="ct' + (y ? " y" : "") + '" title="' + esc(t.name + " · " + t.city + (y ? " · " + y + "× Ja" : "")) + '">' + esc(t.name) + '</span>'; }).join("") + (ts.length > 2 ? '<span class="ct more">+' + (ts.length - 2) + ' weitere</span>' : '') + '</span>';
    h += '<div class="' + cls + (CALS.pop === ds ? " hot" : "") + '" data-day="' + ds + '" tabindex="0">' + inner + '</div>';
  }
  h += '</div></div>';
  if (!CALS.team && p && p.id === me){
    const items = (state.cal[p.id] || []).slice().sort((a, b) => a.start.localeCompare(b.start));
    h += '<div class="card calform"><h3>Zeitraum eintragen</h3><div class="row">' +
      '<label>Von<input type="date" id="cfFrom"></label><label>Bis<input type="date" id="cfTo"></label>' +
      '<label>Art<select id="cfType"><option value="block">kann nicht</option><option value="free">kann</option></select></label>' +
      '<label class="grow">Notiz<input type="text" id="cfNote" placeholder="z. B. Urlaub" maxlength="40"></label>' +
      '<button type="button" class="btn" id="cfAdd">' + ICO.plus + ' Eintragen</button></div>';
    const fut = items.filter(i => (i.end || i.start) >= today());
    h += fut.length ? '<div class="clist">' + fut.map(i => '<div class="ci ' + (i.type === "free" ? "free" : "block") + '"><b>' + (i.type === "free" ? "kann" : "kann nicht") + '</b><span>' + fmtLong(i.start) + ((i.end && i.end !== i.start) ? " – " + fmtLong(i.end) : "") + '</span><span class="cin">' + esc(i.note || "") + '</span><button type="button" class="ib" data-cdel="' + i.id + '" title="Löschen">' + ICO.x + '</button></div>').join("") + '</div>'
      : '<p class="empty">Noch keine anstehenden Einträge.</p>';
    h += '</div>';
  }
  return h;
}
// Tagesfenster im Kalender: Verfügbarkeit setzen und für die Turniere des Tages abstimmen
function calPopHtml(ds){
  const me = getMe(), who = CALS.team ? me : CALS.who, p = playerById(who), ts = visibleTournaments().filter(t => t.date === ds);
  const edit = !!me && who === me;   // ändern nur für sich selbst, andere nur ansehen
  let h = '<div class="cp-h">' + fmtLong(ds) + '</div>';
  if (!CALS.team && p && !edit){
    const c = calStatus(p.id, ds);
    h += '<div class="cp-sec"><span class="cp-l">' + esc(p.name) + '</span>' + (c ? '<span class="cp-tp ' + (c.st === "yes" ? "f" : "b") + '">' + (c.st === "yes" ? "kann" : "kann nicht") + (c.item.note ? " · " + esc(c.item.note) : "") + '</span>' : '<span class="mut">nichts eingetragen</span>') + '</div>';
  }
  if (!CALS.team && p && edit){
    const c = calStatus(p.id, ds), single = (state.cal[p.id] || []).find(i => i.start === ds && (i.end || i.start) === ds);
    const cur = single ? single.type : "";
    h += '<div class="cp-sec"><span class="cp-l">' + (who === getMe() ? "Ich" : esc(p.name)) + '</span><div class="cp-av">' +
      [["free", "kann"], ["block", "kann nicht"], ["", "leer"]].map(x => '<button type="button" class="cpb cp-' + (x[0] || "none") + (cur === x[0] ? " on" : "") + '" data-cset="' + x[0] + '" data-pid="' + p.id + '" data-ds="' + ds + '">' + x[1] + '</button>').join("") + '</div>' +
      (!single && c ? '<div class="cp-note">aus Zeitraum: ' + (c.st === "yes" ? "kann" : "kann nicht") + (c.item.note ? " (" + esc(c.item.note) + ")" : "") + '</div>' : '') + '</div>';
  }
  if (CALS.team){
    const rows = players().map(x => { const c = calStatus(x.id, ds); return c ? '<span class="cp-tp ' + (c.st === "yes" ? "f" : "b") + '">' + esc(x.name) + '</span>' : ''; }).join("");
    h += '<div class="cp-sec">' + (rows || '<span class="mut">Niemand hat etwas eingetragen.</span>') + '</div>';
  }
  if (ts.length){
    h += ts.map(t => { const v = p ? effVote(t, p.id) : { st: "" }, tl = tally(t);
      return '<div class="cp-t"><div class="cp-tn"><b>' + esc(t.name) + '</b><span>' + esc(t.city || "") + ' · ' + tl.yes.length + '× Ja' + (t.cancelled ? ' · abgesagt' : '') + '</span></div>' +
        (p && edit ? '<div class="vote">' + ["yes", "maybe", "no"].map(k => '<button type="button" class="vb vb-' + k + (v.st === k ? (v.src === "cal" ? " on cal" : " on") : "") + '" data-vote="' + k + '" data-t="' + t.id + '" data-pid="' + p.id + '" title="' + ST[k] + '">' + ICO[k] + '</button>').join("") + '</div>' : '') + '</div>'; }).join("");
  } else h += '<div class="cp-sec mut">Kein Turnier an diesem Tag.</div>';
  if (!me) h += '<div class="cp-sec mut">Oben rechts anmelden, um einzutragen und abzustimmen.</div>';
  else if (!edit) h += '<div class="cp-sec mut">Du siehst den Kalender von ' + esc(p ? p.name : "") + '. Ändern kann jede Person nur ihren eigenen.</div>';
  return h;
}
let calHideT = null, calSwitchT = null;
// Mausspur der letzten ~120 ms: zeigt die Bewegung auf das offene Fenster?
const calTrail = [];
document.addEventListener("mousemove", e => { const t = performance.now(); calTrail.push([e.clientX, e.clientY, t]); while (calTrail.length > 2 && t - calTrail[0][2] > 120) calTrail.shift(); }, { passive: true });
function calAiming(){
  const pop = document.getElementById("calPop"); if (!pop || pop.hidden || calTrail.length < 2) return false;
  const a = calTrail[0], b = calTrail[calTrail.length - 1], dx = b[0] - a[0], dy = b[1] - a[1];
  if (Math.hypot(dx, dy) < 3) return false;
  const r = pop.getBoundingClientRect();
  // Strahl von der aktuellen Position in Bewegungsrichtung: trifft er das Fenster (innerhalb von 400 px)?
  for (let k = 1; k <= 20; k++){ const x = b[0] + dx / Math.hypot(dx, dy) * k * 20, y = b[1] + dy / Math.hypot(dx, dy) * k * 20;
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true; }
  return false;
}
function showCalPop(ds){
  const cell = document.querySelector('.cd[data-day="' + ds + '"]'), pop = document.getElementById("calPop"); if (!cell || !pop) return;
  clearTimeout(calHideT); CALS.pop = ds;
  document.querySelectorAll(".cd.hot").forEach(x => x.classList.remove("hot")); cell.classList.add("hot");
  pop.innerHTML = calPopHtml(ds); pop.hidden = false;
  const r = cell.getBoundingClientRect(), w = pop.offsetWidth, hh = pop.offsetHeight;
  let x = r.right - 2; if (x + w > window.innerWidth - 8) x = r.left - w + 2; if (x < 8) x = Math.max(8, Math.min(window.innerWidth - w - 8, r.left));
  let y = r.top; if (y + hh > window.innerHeight - 8) y = Math.max(8, window.innerHeight - hh - 8);
  pop.style.left = x + "px"; pop.style.top = y + "px";
}
function hideCalPop(now){
  clearTimeout(calHideT);
  const go = () => { CALS.pop = null; const pop = document.getElementById("calPop"); if (pop) pop.hidden = true; document.querySelectorAll(".cd.hot").forEach(x => x.classList.remove("hot")); };
  if (now) go(); else calHideT = setTimeout(go, 180);
}
function calSetDay(pid, ds, type){
  mutate(s => {
    const list = s.cal[pid] = (s.cal[pid] || []).filter(x => !(x.start === ds && (x.end || x.start) === ds));
    if (type) list.push({ id: uid("c"), type: type, start: ds, end: ds, note: "" });
  });
}
function calCycleDay(pid, ds){
  mutate(s => {
    const list = s.cal[pid] = s.cal[pid] || [];
    const i = list.findIndex(x => x.start === ds && (x.end || x.start) === ds);
    const cur = i >= 0 ? list[i].type : null;
    if (i >= 0) list.splice(i, 1);
    // Reihenfolge: leer → kann → kann nicht → leer (liegt ein Zeitraum darunter, geht es danach wieder auf ihn zurück)
    const next = cur === null ? "free" : cur === "free" ? "block" : null;
    if (next) list.push({ id: uid("c"), type: next, start: ds, end: ds, note: "" });
  });
}

// ---------- Profil ----------
function renderPlayers(){
  const td = today(), me = getMe();
  let h = '<section class="hero"><div><h1>Spieler</h1><p class="lead">' + players().length + ' im Team</p></div></section><div class="pgrid">';
  h += players().map(p => { const n = state.tournaments.filter(t => t.date >= td && effVote(t, p.id).st === "yes").length;
    return '<a class="pcard' + (p.id === me ? " me" : "") + '" href="#player/' + encodeURIComponent(p.id) + '">' + avatar(p, "lg") + '<div><b>' + esc(p.name) + (p.id === me ? ' <span class="tag ok">ich</span>' : '') + '</b><span>' + esc(p.faction || "Fraktion offen") + '</span><span class="mut">' + n + ' Turnier' + (n === 1 ? '' : 'e') + ' zugesagt</span></div></a>'; }).join("");
  return h + '</div>' + (players().length ? '' : '<div class="note">Noch keine Spieler:innen. <a href="#manage">Verwaltung</a></div>');
}
function renderPlayer(id){
  const p = playerById(id); if (!p) return '<div class="note">Profil nicht gefunden.</div>';
  const me = getMe(), all = players(), i = all.findIndex(x => x.id === id);
  const prev = all.length > 1 ? all[(i - 1 + all.length) % all.length] : null, next = all.length > 1 ? all[(i + 1) % all.length] : null;
  const td = today(), mine = state.tournaments.filter(t => t.date >= td).sort((a, b) => a.date.localeCompare(b.date)).map(t => ({ t: t, v: effVote(t, p.id) })).filter(x => x.v.st === "yes" || x.v.st === "maybe");
  let h = '<div class="pnav"><a class="back" href="#players">' + ICO.left + ' Alle Spieler</a><div class="pchips">' +
    all.map(x => '<a class="pchip' + (x.id === id ? " on" : "") + '" href="#player/' + encodeURIComponent(x.id) + '" title="' + esc(x.name) + '">' + avatar(x, "sm") + '<span>' + esc(x.name) + '</span></a>').join("") + '</div>' +
    (prev ? '<div class="pnx"><a class="ib" href="#player/' + encodeURIComponent(prev.id) + '" title="' + esc(prev.name) + '">' + ICO.left + '</a><a class="ib" href="#player/' + encodeURIComponent(next.id) + '" title="' + esc(next.name) + '">' + ICO.right + '</a></div>' : '') + '</div>';
  const own = p.id === me;
  h += '<section class="profile card" data-pid="' + p.id + '">' + (own ? '<label class="avup" title="Profilbild ändern">' + avatar(p, "xl") + '<input type="file" accept="image/*" data-avatar hidden></label>' : avatar(p, "xl")) +
    '<div class="pinfo"><h1>' + esc(p.name) + (own ? ' <span class="tag ok">ich</span>' : '') + '</h1>' +
    (own ? '<input type="text" data-pf="faction" value="' + esc(p.faction || "") + '" placeholder="Fraktion" list="facList2"><datalist id="facList2">' + FACTIONS.map(f => '<option value="' + esc(f) + '">').join("") + '</datalist>' : (p.faction ? '<p class="lead">' + esc(p.faction) + '</p>' : '<p class="lead">Fraktion offen</p>')) + '</div></section>';
  h += '<div class="card"><h3>Zugesagte Turniere</h3>' + (mine.length ? mine.map(x => '<div class="mini"><b>' + fmtDay(x.t.date) + '</b><span>' + esc(x.t.name) + '</span><span class="mut">' + esc(x.t.city || "") + '</span><span class="tag ' + (x.v.st === "yes" ? "ok" : "") + '">' + ST[x.v.st] + '</span></div>').join("") : '<p class="empty">Noch keine Zusagen.</p>') + '</div>';
  h += '<div class="card soon"><h3>Match-History & Armeeliste</h3><p class="empty">Kommt später.</p></div>';
  return h;
}
// ---------- Konto-Menü (wie im UNC-Planer) ----------
const USER_ICO = ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', 2);
function renderMe(){
  const me = playerById(getMe()), btn = document.getElementById("meBtn"), menu = document.getElementById("meMenu");
  btn.innerHTML = me ? avatar(me, "sm") : USER_ICO;
  btn.title = me ? me.name : "Anmelden";
  menu.innerHTML = '<div class="mm-h">' + (me ? esc(me.name) : "Nicht angemeldet") + '</div>' +
    (me ? '<a class="mm-i" href="#player/' + encodeURIComponent(me.id) + '" data-mm>Mein Profil</a><button type="button" class="mm-i" data-logout>Abmelden</button>' : '') +
    '<div class="mm-s">' + (me ? "Nutzer wechseln" : "Wer bist du?") + '</div>' +
    players().map(p => '<button type="button" class="mm-i mm-u' + (me && p.id === me.id ? " on" : "") + '" data-login="' + p.id + '">' + avatar(p, "sm") + '<span>' + esc(p.name) + '</span></button>').join("") +
    (players().length ? '' : '<div class="mm-i mut">Noch keine Spieler:innen.</div>');
}
// ---------- Verwaltung ----------
function renderManage(){
  let h = '<section class="hero"><div><h1>Verwaltung</h1></div></section><div class="mgrid">';
  h += '<div class="card"><h3>Team</h3><p class="mut">TabletopTeamBerlin</p><h4>Spieler:innen</h4>' + state.players.map(p =>
    '<div class="prow' + (p.inactive ? " inactive" : "") + '" data-pid="' + p.id + '">' +
      '<label class="avup" title="Profilbild ändern">' + avatar(p) + '<input type="file" accept="image/*" data-avatar hidden></label>' +
      '<input type="text" data-pf="name" value="' + esc(p.name) + '" placeholder="Name">' +
      '<input type="text" data-pf="faction" value="' + esc(p.faction || "") + '" placeholder="Fraktion" list="facList">' +
      '<a class="ib" href="#player/' + encodeURIComponent(p.id) + '" title="Profil">' + ICO.right + '</a>' +
      '<button type="button" class="linkbtn" data-pinact>' + (p.inactive ? "aktivieren" : "deaktivieren") + '</button>' +
      '<button type="button" class="ib" data-pdel title="Löschen">' + ICO.x + '</button></div>').join("") +
    '<datalist id="facList">' + FACTIONS.map(f => '<option value="' + esc(f) + '">').join("") + '</datalist>' +
    '<button type="button" class="btn" id="addPlayer">' + ICO.plus + ' Spieler:in hinzufügen</button></div>';
  const own = state.tournaments.filter(t => t.src !== "t3").sort((a, b) => a.date.localeCompare(b.date));
  h += '<div class="card"><h3>Turniere</h3><p class="mut">Die Turniere von tabletopturniere.de sind eingebaut (Stand ' + SEED_AT + '). Fehlt ein Termin, hier selbst eintragen.</p>' +
    '<h4>Eigenen Termin hinzufügen</h4><div class="row"><label>Datum<input type="date" id="ntDate"></label><label class="grow">Name<input type="text" id="ntName"></label></div>' +
    '<div class="row"><label>Land<select id="ntCountry">' + Object.keys(COUNTRIES).map(c => '<option value="' + c + '">' + COUNTRIES[c] + '</option>').join("") + '</select></label><label class="grow">Straße<input type="text" id="ntStreet" placeholder="optional, für Karte und Route"></label></div>' +
    '<div class="row"><label class="grow">PLZ und Ort<input type="text" id="ntCity" placeholder="z. B. 10115 Berlin oder 1010 Wien"></label><label class="grow">Link<input type="text" id="ntUrl" placeholder="optional"></label><button type="button" class="btn" id="ntAdd">' + ICO.plus + ' Hinzufügen</button></div>' +
    (own.length ? own.map(t => '<div class="mini"><b>' + fmtDay(t.date) + '</b><span>' + esc(t.name) + '</span><span class="mut">' + esc(t.city || "") + '</span><button type="button" class="ib" data-tdel="' + t.id + '" title="Löschen">' + ICO.x + '</button></div>').join("") : '') +
    '</div>';
  h += '<div class="card"><h3>Daten</h3><p class="mut">' + (CLOUD ? 'Gespeichert in der Team-Datenbank (Firebase), jeden Tag wird automatisch eine Sicherung angelegt. Export als zusätzliche Sicherung.' : 'Ohne Firebase liegt alles nur in diesem Browser. Zum Sichern oder Weitergeben exportieren und auf dem anderen Gerät importieren.') + '</p>' +
    (CLOUD ? '<div class="row"><button type="button" class="btn ghost" id="bkList">Sicherungen anzeigen</button><button type="button" class="btn ghost" id="bkNow">Jetzt sichern</button></div><div id="bkBox"></div>' : '') +
    '<div class="row"><button type="button" class="btn" id="expBtn">Exportieren</button><label class="btn">Importieren<input type="file" accept="application/json,.json" id="impFile" hidden></label></div></div>';
  return h + '</div>';
}

// ---------- Rendern & Routing ----------
function route(){ const h = location.hash || ""; const m = /^#player\/(.+)$/.exec(h); if (m) return { v: "player", id: decodeURIComponent(m[1]) }; if (h === "#players") return { v: "players" }; if (h === "#calendar") return { v: "calendar" }; if (h === "#manage") return { v: "manage" }; return { v: "main" }; }
function render(){
  if (!state){ document.getElementById("view").innerHTML = '<p class="empty">Lade Team-Daten …</p>'; return; }
  const r = route(), el = document.getElementById("view"), y = window.scrollY;
  document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === r.v));
  document.querySelectorAll("[data-nav]").forEach(a => { if (a.dataset.nav === "players" && r.v === "player") a.classList.add("on"); });
  renderMe();
  el.innerHTML = r.v === "calendar" ? renderCalendar() : r.v === "manage" ? renderManage() : r.v === "player" ? renderPlayer(r.id) : r.v === "players" ? renderPlayers() : renderMain();
  if (r.v === "calendar" && CALS.pop) showCalPop(CALS.pop); else { const cp = document.getElementById("calPop"); if (cp) cp.hidden = true; }
  window.scrollTo(0, y);
}
window.addEventListener("hashchange", () => { UIS.open = null; render(); window.scrollTo(0, 0); });
const meWrap = document.getElementById("meWrap");
document.getElementById("meBtn").addEventListener("click", e => {
  e.stopPropagation(); meWrap.classList.toggle("open");
  // Menü immer vollständig im Bild halten (am Handy rutscht der Knopf sonst an den Rand)
  const m = document.getElementById("meMenu"), r = e.currentTarget.getBoundingClientRect();
  m.style.top = (r.bottom + 8) + "px"; m.style.right = Math.max(8, window.innerWidth - r.right) + "px"; m.style.left = "auto";
  if (window.innerWidth < 520){ m.style.left = "8px"; m.style.right = "8px"; }
});
document.addEventListener("click", e => { if (!meWrap.contains(e.target)) meWrap.classList.remove("open"); });

document.addEventListener("click", e => {
  const g = s => e.target.closest(s);
  let b;
  if ((b = g("[data-login]"))){ localStorage.setItem(ME_KEY, b.dataset.login); CALS.who = b.dataset.login; meWrap.classList.remove("open"); render(); return; }
  if (g("[data-logout]")){ localStorage.removeItem(ME_KEY); CALS.who = ""; hideCalPop(true); meWrap.classList.remove("open"); render(); return; }
  if (g("[data-mm]")){ meWrap.classList.remove("open"); return; }
  if ((b = g("[data-vote]"))){ const me = getMe(); if (me) setVote(b.dataset.t, me, b.dataset.vote); return; }
  if ((b = g("[data-cset]"))){ const me = getMe(); if (me && b.dataset.pid === me) calSetDay(me, b.dataset.ds, b.dataset.cset); return; }
  if ((b = g("[data-map]"))){ openMap(b.dataset.map); return; }
  if (g("[data-close]") || e.target.id === "modal"){ closeModal(); return; }
  if ((b = g("[data-row]")) && !g("button,a,input,select,label")){ UIS.open = UIS.open === b.dataset.row ? null : b.dataset.row; document.getElementById("pop").hidden = true; render(); return; }
  if ((b = g("[data-team]"))){ UIS.open = UIS.open === b.dataset.team ? null : b.dataset.team; document.getElementById("pop").hidden = true; render(); return; }
  if ((b = g("[data-fmt]"))){ prefs.fmt = b.dataset.fmt; savePrefs(); render(); return; }
  if ((b = g("[data-sort]"))){ prefs.sort = b.dataset.sort; savePrefs(); render(); return; }
  if (g("[data-past]")){ UIS.showPast = !UIS.showPast; render(); return; }
  if ((b = g("[data-cm]"))){ const k = +b.dataset.cm; if (!k){ const d = new Date(); CALS.y = d.getFullYear(); CALS.m = d.getMonth(); } else { CALS.m += k; if (CALS.m < 0){ CALS.m = 11; CALS.y--; } if (CALS.m > 11){ CALS.m = 0; CALS.y++; } } render(); return; }
  if ((b = g("[data-cteam]"))){ CALS.team = b.dataset.cteam === "1"; render(); return; }
  if ((b = g("[data-day]"))){ if (CALS.pop === b.dataset.day && !matchMedia("(hover: hover)").matches) hideCalPop(true); else showCalPop(b.dataset.day); return; }
  if (CALS.pop && !g("#calPop")) hideCalPop(true);
  if ((b = g("[data-cdel]"))){ if (CALS.who !== getMe()) return; const id = b.dataset.cdel; mutate(s => { s.cal[CALS.who] = (s.cal[CALS.who] || []).filter(x => x.id !== id); }); return; }
  if (g("#cfAdd")){ if (!getMe() || CALS.who !== getMe()) return;
    const f = document.getElementById("cfFrom").value, t = document.getElementById("cfTo").value || f;
    if (!f){ alert("Bitte ein Startdatum wählen."); return; }
    const a = f <= t ? f : t, z = f <= t ? t : f;
    mutate(s => { (s.cal[CALS.who] = s.cal[CALS.who] || []).push({ id: uid("c"), type: document.getElementById("cfType").value, start: a, end: z, note: document.getElementById("cfNote").value.trim() }); });
    return;
  }
  if (g("#addPlayer")){ mutate(s => { s.players.push({ id: uid("p"), name: "Neue Person " + (s.players.length + 1), faction: "" }); }); return; }
  if ((b = g("[data-pinact]"))){ const id = b.closest("[data-pid]").dataset.pid; mutate(s => { const p = s.players.find(x => x.id === id); p.inactive = !p.inactive; }); return; }
  if ((b = g("[data-pdel]"))){ const id = b.closest("[data-pid]").dataset.pid, p = playerById(id); if (!confirm((p.name || "Person") + " mit allen Abstimmungen und Kalendereinträgen löschen?")) return;
    mutate(s => { s.players = s.players.filter(x => x.id !== id); delete s.cal[id]; Object.keys(s.votes).forEach(k => delete s.votes[k][id]); }); return; }
  if (g("#ntAdd")){
    const d = document.getElementById("ntDate").value, n = document.getElementById("ntName").value.trim(); if (!d || !n){ alert("Bitte Datum und Name eintragen."); return; }
    const c = document.getElementById("ntCity").value.trim(), m = /^([A-Z]{0,2}-?\d{4,5}(?:\s?[A-Z]{2})?)\s+(.*)$/i.exec(c), country = document.getElementById("ntCountry").value, street = document.getElementById("ntStreet").value.trim();
    mutate(s => { const x = { id: uid("t"), src: "own", date: d, name: n, plz: m ? m[1] : "", city: m ? m[2] : c, url: document.getElementById("ntUrl").value.trim() }; if (country !== "de") x.country = country; if (street) x.street = street; s.tournaments.push(x); });
    return;
  }
  if ((b = g("[data-tdel]"))){ if (!confirm("Termin löschen?")) return; const id = b.dataset.tdel; mutate(s => { s.tournaments = s.tournaments.filter(x => x.id !== id); delete s.votes[id]; }); return; }
  if (g("#bkNow")){ writeBackup(stamp(), "von Hand").then(ok => alert(ok ? "Gesichert." : "Sicherung fehlgeschlagen.")); return; }
  if (g("#bkList")){
    const box = document.getElementById("bkBox"); box.innerHTML = '<p class="mut">Lade …</p>';
    listBackups().then(list => {
      window.__bk = list;
      box.innerHTML = list.length ? '<div class="bklist">' + list.slice(0, 40).map((b, i) => { let n = "?"; try { const d = JSON.parse(b.data); n = d.players.length + " Spieler · " + Object.values(d.votes || {}).reduce((a, v) => a + Object.keys(v).length, 0) + " Stimmen"; } catch (e) {}
        return '<div class="mini"><b>' + esc(new Date(b.at).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })) + '</b><span>' + esc(b.note) + ' · ' + esc(n) + '</span><button type="button" class="linkbtn" data-bkres="' + i + '">Wiederherstellen</button></div>'; }).join("") + '</div>' : '<p class="empty">Noch keine Sicherungen.</p>';
    }).catch(e => { box.innerHTML = '<p class="bad">Konnte Sicherungen nicht laden: ' + esc(e.code || e.message) + '</p>'; });
    return;
  }
  if ((b = g("[data-bkres]"))){
    const bk = (window.__bk || [])[+b.dataset.bkres]; if (!bk) return;
    let ns; try { ns = Object.assign(defaultState(), JSON.parse(bk.data)); } catch (e) { alert("Sicherung beschädigt."); return; }
    if (!confirm("Stand vom " + new Date(bk.at).toLocaleString("de-DE") + " wiederherstellen?\nDer aktuelle Stand wird vorher gesichert.")) return;
    replaceAll(ns, "Wiederherstellen"); return;
  }
  if (g("#expBtn")){
    const blob = new Blob([JSON.stringify(state, null, 1)], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "ttb-turnierplaner-" + today() + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); return;
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && !document.getElementById("modal").hidden) closeModal(); });
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "fCancel" || t.id === "fYes" || t.id === "fNear"){ const k = { fCancel: "hideCancelled", fYes: "onlyYes", fNear: "onlyNear" }[t.id]; prefs[k] = t.checked; savePrefs(); render(); return; }
  if (t.dataset && t.dataset.treg !== undefined && t.matches("select")){ if (!getMe()) return; const id = t.dataset.treg, v = t.value; mutate(s => { s.teamReg = s.teamReg || {}; if (v) s.teamReg[id] = v; else delete s.teamReg[id]; }); return; }
  if (t.id === "calWho"){ CALS.who = t.value; render(); return; }
  if (t.dataset.pf){ const id = t.closest("[data-pid]").dataset.pid; mutate(s => { s.players.find(x => x.id === id)[t.dataset.pf] = t.value.trim(); }); return; }
  if (t.hasAttribute("data-avatar") && t.files[0]){
    const id = t.closest("[data-pid]").dataset.pid, fr = new FileReader();
    fr.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement("canvas"), z = 96; c.width = c.height = z; const k = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, z, z); mutate(s => { s.players.find(x => x.id === id).avatar = c.toDataURL("image/jpeg", .85); }); }; img.src = fr.result; };
    fr.readAsDataURL(t.files[0]); return;
  }
  if (t.id === "impFile" && t.files[0]){
    const fr = new FileReader(); fr.onload = () => { try { const s = JSON.parse(fr.result); if (!s || !Array.isArray(s.players) || !Array.isArray(s.tournaments)) throw new Error("Datei passt nicht.");
      if (!confirm("Alle Daten durch die Datei ersetzen?")) return; const ns = Object.assign(defaultState(), s); delete ns.prefs; mergeSeed(ns);
      if (CLOUD) replaceAll(ns, "Import"); else { state = ns; save(); render(); } } catch (err) { alert("Import fehlgeschlagen: " + err.message); } };
    fr.readAsText(t.files[0]);
  }
});
document.addEventListener("mouseover", e => {
  if (!e.target.closest || !matchMedia("(hover: hover)").matches) return;
  const d = e.target.closest(".cd[data-day]"), cp = e.target.closest("#calPop");
  // Wechsel sofort – nur wenn die Maus gerade auf das offene Fenster zusteuert, kurz abwarten (wie bei Menüs üblich)
  if (d){
    clearTimeout(calHideT); clearTimeout(calSwitchT);
    if (CALS.pop !== d.dataset.day){ const ds = d.dataset.day; if (!CALS.pop || !calAiming()) showCalPop(ds); else calSwitchT = setTimeout(() => { if (!calAiming()) showCalPop(ds); else calSwitchT = setTimeout(() => showCalPop(ds), 120); }, 90); }
  }
  else if (cp){ clearTimeout(calHideT); clearTimeout(calSwitchT); }
  else if (CALS.pop){ clearTimeout(calSwitchT); hideCalPop(); }
});
// Abstimmungs-Tooltip: erscheint erst nach kurzem Verweilen (kein Aufblitzen beim Drüberfahren über die Liste)
let popCur = null, popT = null;
document.addEventListener("mouseover", e => {
  const b = e.target.closest && e.target.closest("[data-team]");
  if (!b || !matchMedia("(hover: hover)").matches || b === popCur) return;
  popCur = b; clearTimeout(popT); popT = setTimeout(() => { if (popCur === b && document.body.contains(b)) popFor(b); }, 280);
});
document.addEventListener("mouseout", e => {
  const b = e.target.closest && e.target.closest("[data-team]");
  if (b && !b.contains(e.relatedTarget)){ clearTimeout(popT); popCur = null; document.getElementById("pop").hidden = true; }
});
// ---------- Start ----------
if (!CLOUD){ save(); render(); }
else {
  render();
  firebase.initializeApp(FIREBASE_CONFIG);
  fsDb = firebase.firestore(); dbRef = fsDb.collection("ttb").doc("state");
  setSync("verbinde …");
  firebase.auth().signInAnonymously().then(() => {
    let created = false, backedUp = false, seedPushed = false, lastSnapTxt = "";
    dbRef.onSnapshot(snap => {
      if (snap.exists){
        const raw = snap.data(), s = Object.assign(defaultState(), raw); delete s.prefs;
        // eingebaute Turnierliste nur einmal pro Listenversion in die Datenbank übernehmen (nie hin und her schreiben)
        const needSeed = (raw.seedVer || 0) < SEED_VER && !seedPushed;
        if ((raw.seedVer || 0) <= SEED_VER) mergeSeed(s);
        const txt = JSON.stringify(s);
        lastServer = JSON.parse(txt);
        if (txt !== lastSnapTxt){ lastSnapTxt = txt; state = s; render(); }
        setSync("");
        if (needSeed){ seedPushed = true; mutate(cur => mergeSeed(cur)); }
        if (!backedUp){ backedUp = true; dailyBackup(); }
      } else if (!snap.metadata.fromCache && !created){
        // Nur anlegen, wenn der Server sicher sagt, dass es noch nichts gibt – niemals einen vorhandenen Stand überschreiben
        created = true; const seed = defaultState(); mergeSeed(seed);
        fsDb.runTransaction(async tx => { const cur = await tx.get(dbRef); if (!cur.exists) tx.set(dbRef, JSON.parse(JSON.stringify(seed))); }).catch(e => setSync("Anlegen fehlgeschlagen: " + (e.code || e.message)));
      }
    }, e => setSync("Keine Verbindung zur Datenbank: " + (e.code || e.message)));
  }).catch(e => setSync("Anmeldung fehlgeschlagen: " + (e.code || e.message) + " (Anonyme Anmeldung in Firebase aktiviert?)"));
}
// Tägliche Sicherung (einmal pro Tag, wird nie überschrieben): ttb/backup_JJJJ-MM-TT
async function dailyBackup(){
  if (!state || !state.players.length) return;
  await writeBackup(today());
}
// Sicherung anlegen (wird nie überschrieben – die Regeln erlauben nur Anlegen)
async function writeBackup(suffix, note){
  try {
    const ref = fsDb.collection("ttb").doc("backup_" + suffix);
    if ((await ref.get()).exists) return true;
    await ref.set({ at: Date.now(), note: note || "täglich", data: JSON.stringify(lastServer || state) });
    return true;
  } catch (e) { console.warn("Sicherung fehlgeschlagen", e); return false; }
}
const stamp = () => { const d = new Date(); return today() + "_" + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()); };
async function listBackups(){
  const FP = firebase.firestore.FieldPath.documentId();
  const q = await fsDb.collection("ttb").where(FP, ">=", "backup_").where(FP, "<", "backup`").get();
  return q.docs.map(d => ({ id: d.id, at: (d.data() || {}).at || 0, note: (d.data() || {}).note || "", data: (d.data() || {}).data || "" })).sort((a, b) => b.at - a.at);
}
// Stand aus Sicherung oder Datei übernehmen – vorher wird der aktuelle Stand gesichert
async function replaceAll(ns, why){
  if (CLOUD){ const ok = await writeBackup(stamp(), "vor " + why); if (!ok && !confirm("Die Sicherung des aktuellen Stands hat nicht geklappt. Trotzdem fortfahren?")) return; }
  // restoredAt ändert sich nur hier – nur dann lassen auch die Firestore-Regeln ein starkes Verkleinern zu
  const at = Date.now();
  mutate(cur => { Object.keys(cur).forEach(k => delete cur[k]); Object.assign(cur, JSON.parse(JSON.stringify(ns))); cur.restoredAt = at; }, { allowShrink: true });
}
})();
