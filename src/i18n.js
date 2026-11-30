/*I18N*/
const LANGS=[['it','Italiano'],['en','English'],['es','Español'],['fr','Français'],['de','Deutsch'],['pt','Português']];
const UI_NEW={
 it:{USE:'USA',TRACKSEL:'SCHEMA',CHOOSE:'Scegli lo schema',RANKS:'CLASSIFICA',P_DAY:'Oggi',P_WEEK:'Settimana',P_ALL:'Sempre',M_ALL:'Tutti',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Carico la classifica…',LB_EMPTY:'Nessun tempo ancora: sii il primo!',LB_OFF:'Classifica non disponibile adesso. Riprova più tardi.',YOU:'Tu',YOURPOS:'La tua posizione',
   DAYRANK:'Classifica di oggi',NEWREC:'Nuovo record!',BEST:'Record',NOREC:'Nessun record',TRK_lab:'Laboratorio Gelatina',TRK_fab:'Fabbrica di Caramelle',
   TD_lab:'Il classico: pozzo da risalire a rimbalzi e grandi dondoli con la corda.',TD_fab:'Pieno di incroci: sopra o sotto? Tunnel basso, scorciatoie e pozzo.',ON:'di'},
 en:{USE:'USE',TRACKSEL:'TRACK',CHOOSE:'Choose a track',RANKS:'RANKING',P_DAY:'Today',P_WEEK:'This week',P_ALL:'All time',M_ALL:'All',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Loading ranking…',LB_EMPTY:'No times yet: be the first!',LB_OFF:'Ranking not available right now. Try again later.',YOU:'You',YOURPOS:'Your position',
   DAYRANK:"Today's ranking",NEWREC:'New record!',BEST:'Best',NOREC:'No record',TRK_lab:'Jelly Lab',TRK_fab:'Candy Factory',
   TD_lab:'The classic: bounce up the shaft and take big rope swings.',TD_fab:'Full of crossroads: over or under? Low tunnel, shortcuts and a shaft.',ON:'of'},
 es:{USE:'USAR',CHARACTERS:'PERSONAJES',OUTFITS:'ROPA',PRIZES:'PREMIOS',PLAY:'JUGAR',PAUSE:'PAUSA',RESUME:'SEGUIR',OPTIONS:'OPCIONES',UNLOCK:'DESBLOQUEAR',NEED:'Necesitas',
   OWNED:'Tuyo',SELECTED:'En uso',LOCKED:'Bloqueado',FREE:'Gratis',NONE:'Ninguno',DAILY:'Regalo diario',DAY:'Día',CLAIM:'COGER',COMEBACK:'¡Vuelve mañana!',
   VIDEO:'Vídeo premio',VIDEO_T:'Mira un vídeo y recibe',WAIT:'En breve',MISSIONS:'Misiones del día',TROPHIES:'Trofeos',DONE:'HECHO',
   PLAYERS:'Jugadores',RIVALS:'Rivales',ITEMBTN:'Botón de objeto',AUDIO:'Audio',LANGUAGE:'Idioma',HOWTO:'Cómo se juega',LEFT:'Izquierda',CENTER:'Centro',RIGHT:'Derecha',
   A_ALL:'Todo',A_SFX:'Solo efectos',A_OFF:'Silencio',EASY:'Fáciles',NORMAL:'Normales',HARD:'Duros',SLIMES:'slimes',LAPS:'3 vueltas',RECORD:'récord',
   EARNED:'Gotas ganadas',DOUBLE:'DOBLAR',AGAIN:'OTRA VEZ',PLACE:'Puesto',RACE:'carrera',FALLS:'caídas',NOFALL:'Sin caídas',HITS:'Impactos',
   TIME:'Tiempo',RACING:'en carrera',WIN:'¡Victoria gelatinosa!',PODIUM:'¡En el podio!',RETRY:'¡Inténtalo otra vez, tú puedes!',BOUGHT:'¡Desbloqueado!',GOT:'Has recibido',
   H1:'<b>Toca</b> para saltar: tu slime corre solo.',H2:'<b>Mantén pulsado</b> en el aire: lanzas la cuerda al techo y te balanceas. ¡Suelta para volar!',
   H3:'Contra una <b>pared</b>, toca para rebotar a la de enfrente: así subes los pozos en zigzag.',H4:'Coge las cajas <b>?</b> y usa el objeto con el botón amarillo (o E / Shift).',
   STYLE_A:'Acróbata',ONLINE:'ONLINE',CONNECTING:'Conectando…',SEARCHING:'Buscando jugadores…',NONET:'Online no disponible ahora. ¡Juega con los bots!',FOUND:'Jugadores',STARTS:'empieza en',
   BOTSPLAY:'JUGAR CON BOTS',CANCEL:'CANCELAR',NICK:'Tu nombre online',ONLINEAGAIN:'OTRA ONLINE',HUMAN:'online',STYLE_M:'Mixto',STYLE_C:'Corredor',LAP:'VUELTA',FINALLAP:'¡ÚLTIMA VUELTA!',
   FINISH:'¡META!',GO:'¡YA!',TRACKSEL:'CIRCUITO',CHOOSE:'Elige el circuito',RANKS:'RANKING',P_DAY:'Hoy',P_WEEK:'Semana',P_ALL:'Siempre',M_ALL:'Todos',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Cargando ranking…',LB_EMPTY:'Aún no hay tiempos: ¡sé el primero!',LB_OFF:'Ranking no disponible ahora. Inténtalo más tarde.',YOU:'Tú',YOURPOS:'Tu posición',
   DAYRANK:'Ranking de hoy',NEWREC:'¡Nuevo récord!',BEST:'Récord',NOREC:'Sin récord',TRK_lab:'Laboratorio Gelatina',TRK_fab:'Fábrica de Caramelos',
   TD_lab:'El clásico: sube el pozo rebotando y haz grandes balanceos con la cuerda.',TD_fab:'Lleno de cruces: ¿arriba o abajo? Túnel bajo, atajos y pozo.',ON:'de'},
 fr:{USE:'UTILISE',CHARACTERS:'PERSOS',OUTFITS:'TENUES',PRIZES:'PRIX',PLAY:'JOUER',PAUSE:'PAUSE',RESUME:'REPRENDRE',OPTIONS:'OPTIONS',UNLOCK:'DÉBLOQUER',NEED:'Il faut',
   OWNED:'À toi',SELECTED:'Utilisé',LOCKED:'Verrouillé',FREE:'Gratuit',NONE:'Aucun',DAILY:'Cadeau du jour',DAY:'Jour',CLAIM:'PRENDRE',COMEBACK:'Reviens demain !',
   VIDEO:'Vidéo bonus',VIDEO_T:'Regarde une vidéo et reçois',WAIT:'Bientôt',MISSIONS:'Missions du jour',TROPHIES:'Trophées',DONE:'FAIT',
   PLAYERS:'Joueurs',RIVALS:'Adversaires',ITEMBTN:'Bouton objet',AUDIO:'Audio',LANGUAGE:'Langue',HOWTO:'Comment jouer',LEFT:'Gauche',CENTER:'Centre',RIGHT:'Droite',
   A_ALL:'Tout',A_SFX:'Effets seuls',A_OFF:'Muet',EASY:'Faciles',NORMAL:'Normaux',HARD:'Coriaces',SLIMES:'slimes',LAPS:'3 tours',RECORD:'record',
   EARNED:'Gouttes gagnées',DOUBLE:'DOUBLER',AGAIN:'REJOUER',PLACE:'Place',RACE:'course',FALLS:'chutes',NOFALL:'Sans chute',HITS:'Touchés',
   TIME:'Temps',RACING:'en course',WIN:'Victoire gélatineuse !',PODIUM:'Sur le podium !',RETRY:'Réessaie, tu peux le faire !',BOUGHT:'Débloqué !',GOT:'Tu as reçu',
   H1:'<b>Touche</b> pour sauter : ton slime court tout seul.',H2:'<b>Maintiens</b> en l\'air : tu lances la corde au plafond et tu te balances. Lâche pour t\'envoler !',
   H3:'Contre un <b>mur</b>, touche pour rebondir sur celui d\'en face : c\'est comme ça qu\'on monte les puits.',H4:'Attrape les boîtes <b>?</b> et utilise l\'objet avec le bouton jaune (ou E / Shift).',
   STYLE_A:'Acrobate',ONLINE:'EN LIGNE',CONNECTING:'Connexion…',SEARCHING:'Recherche de joueurs…',NONET:'Le jeu en ligne n\'est pas disponible. Joue avec les bots !',FOUND:'Joueurs',STARTS:'départ dans',
   BOTSPLAY:'JOUER AVEC LES BOTS',CANCEL:'ANNULER',NICK:'Ton nom en ligne',ONLINEAGAIN:'ENCORE EN LIGNE',HUMAN:'en ligne',STYLE_M:'Mixte',STYLE_C:'Coureur',LAP:'TOUR',FINALLAP:'DERNIER TOUR !',
   FINISH:'ARRIVÉE !',GO:'PARTEZ !',TRACKSEL:'CIRCUIT',CHOOSE:'Choisis le circuit',RANKS:'CLASSEMENT',P_DAY:'Aujourd\'hui',P_WEEK:'Semaine',P_ALL:'Toujours',M_ALL:'Tous',M_SOLO:'Solo',M_ONLINE:'En ligne',
   LB_LOAD:'Chargement du classement…',LB_EMPTY:'Aucun temps pour l\'instant : sois le premier !',LB_OFF:'Classement indisponible. Réessaie plus tard.',YOU:'Toi',YOURPOS:'Ta position',
   DAYRANK:'Classement du jour',NEWREC:'Nouveau record !',BEST:'Record',NOREC:'Pas de record',TRK_lab:'Labo Gélatine',TRK_fab:'Usine à Bonbons',
   TD_lab:'Le classique : remonte le puits en rebondissant et balance-toi à la corde.',TD_fab:'Plein de croisements : dessus ou dessous ? Tunnel bas, raccourcis et puits.',ON:'sur'},
 de:{USE:'NUTZEN',CHARACTERS:'FIGUREN',OUTFITS:'OUTFITS',PRIZES:'PREISE',PLAY:'SPIELEN',PAUSE:'PAUSE',RESUME:'WEITER',OPTIONS:'OPTIONEN',UNLOCK:'FREISCHALTEN',NEED:'Du brauchst',
   OWNED:'Deins',SELECTED:'Aktiv',LOCKED:'Gesperrt',FREE:'Gratis',NONE:'Keins',DAILY:'Tagesgeschenk',DAY:'Tag',CLAIM:'HOLEN',COMEBACK:'Komm morgen wieder!',
   VIDEO:'Video-Bonus',VIDEO_T:'Schau ein Video und erhalte',WAIT:'Gleich',MISSIONS:'Tagesmissionen',TROPHIES:'Trophäen',DONE:'ERLEDIGT',
   PLAYERS:'Spieler',RIVALS:'Gegner',ITEMBTN:'Item-Taste',AUDIO:'Audio',LANGUAGE:'Sprache',HOWTO:'So wird gespielt',LEFT:'Links',CENTER:'Mitte',RIGHT:'Rechts',
   A_ALL:'Alles',A_SFX:'Nur Effekte',A_OFF:'Stumm',EASY:'Leicht',NORMAL:'Normal',HARD:'Knallhart',SLIMES:'Slimes',LAPS:'3 Runden',RECORD:'Rekord',
   EARNED:'Tropfen verdient',DOUBLE:'VERDOPPELN',AGAIN:'NOCHMAL',PLACE:'Platz',RACE:'Rennen',FALLS:'Stürze',NOFALL:'Ohne Sturz',HITS:'Treffer',
   TIME:'Zeit',RACING:'im Rennen',WIN:'Glibber-Sieg!',PODIUM:'Auf dem Podest!',RETRY:'Versuch es nochmal, du schaffst das!',BOUGHT:'Freigeschaltet!',GOT:'Du hast erhalten',
   H1:'<b>Tippe</b> zum Springen: dein Slime läuft von allein.',H2:'<b>Halte gedrückt</b> in der Luft: du schießt ein Seil an die Decke und schwingst. Loslassen zum Fliegen!',
   H3:'An einer <b>Wand</b> tippen, um zur gegenüberliegenden zu springen: so kletterst du Schächte hoch.',H4:'Schnapp dir die <b>?</b>-Kisten und nutze das Item mit der gelben Taste (oder E / Shift).',
   STYLE_A:'Akrobat',ONLINE:'ONLINE',CONNECTING:'Verbinde…',SEARCHING:'Suche Spieler…',NONET:'Online gerade nicht verfügbar. Spiel mit Bots!',FOUND:'Spieler',STARTS:'Start in',
   BOTSPLAY:'MIT BOTS SPIELEN',CANCEL:'ABBRECHEN',NICK:'Dein Online-Name',ONLINEAGAIN:'NOCHMAL ONLINE',HUMAN:'online',STYLE_M:'Gemischt',STYLE_C:'Läufer',LAP:'RUNDE',FINALLAP:'LETZTE RUNDE!',
   FINISH:'ZIEL!',GO:'LOS!',TRACKSEL:'STRECKE',CHOOSE:'Wähle die Strecke',RANKS:'RANGLISTE',P_DAY:'Heute',P_WEEK:'Woche',P_ALL:'Immer',M_ALL:'Alle',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Lade Rangliste…',LB_EMPTY:'Noch keine Zeiten: sei der Erste!',LB_OFF:'Rangliste gerade nicht verfügbar. Versuch es später.',YOU:'Du',YOURPOS:'Deine Position',
   DAYRANK:'Rangliste heute',NEWREC:'Neuer Rekord!',BEST:'Rekord',NOREC:'Kein Rekord',TRK_lab:'Glibber-Labor',TRK_fab:'Bonbonfabrik',
   TD_lab:'Der Klassiker: Schacht hochspringen und große Seilschwünge.',TD_fab:'Voller Kreuzungen: oben oder unten? Niedriger Tunnel, Abkürzungen und Schacht.',ON:'von'},
 pt:{USE:'USAR',CHARACTERS:'PERSONAGENS',OUTFITS:'ROUPAS',PRIZES:'PRÊMIOS',PLAY:'JOGAR',PAUSE:'PAUSA',RESUME:'CONTINUAR',OPTIONS:'OPÇÕES',UNLOCK:'DESBLOQUEAR',NEED:'Precisa de',
   OWNED:'Seu',SELECTED:'Em uso',LOCKED:'Bloqueado',FREE:'Grátis',NONE:'Nenhum',DAILY:'Presente do dia',DAY:'Dia',CLAIM:'PEGAR',COMEBACK:'Volte amanhã!',
   VIDEO:'Vídeo prêmio',VIDEO_T:'Veja um vídeo e ganhe',WAIT:'Em breve',MISSIONS:'Missões do dia',TROPHIES:'Troféus',DONE:'FEITO',
   PLAYERS:'Jogadores',RIVALS:'Rivais',ITEMBTN:'Botão do item',AUDIO:'Áudio',LANGUAGE:'Idioma',HOWTO:'Como jogar',LEFT:'Esquerda',CENTER:'Centro',RIGHT:'Direita',
   A_ALL:'Tudo',A_SFX:'Só efeitos',A_OFF:'Mudo',EASY:'Fáceis',NORMAL:'Normais',HARD:'Durões',SLIMES:'slimes',LAPS:'3 voltas',RECORD:'recorde',
   EARNED:'Gotas ganhas',DOUBLE:'DOBRAR',AGAIN:'DE NOVO',PLACE:'Posição',RACE:'corrida',FALLS:'quedas',NOFALL:'Sem quedas',HITS:'Acertos',
   TIME:'Tempo',RACING:'correndo',WIN:'Vitória gelatinosa!',PODIUM:'No pódio!',RETRY:'Tente de novo, você consegue!',BOUGHT:'Desbloqueado!',GOT:'Você recebeu',
   H1:'<b>Toque</b> para pular: seu slime corre sozinho.',H2:'<b>Segure</b> no ar: lance a corda no teto e balance. Solte para voar!',
   H3:'Contra uma <b>parede</b>, toque para quicar na da frente: assim você sobe os poços.',H4:'Pegue as caixas <b>?</b> e use o item com o botão amarelo (ou E / Shift).',
   STYLE_A:'Acrobata',ONLINE:'ONLINE',CONNECTING:'Conectando…',SEARCHING:'Procurando jogadores…',NONET:'Online indisponível agora. Jogue com os bots!',FOUND:'Jogadores',STARTS:'começa em',
   BOTSPLAY:'JOGAR COM BOTS',CANCEL:'CANCELAR',NICK:'Seu nome online',ONLINEAGAIN:'ONLINE DE NOVO',HUMAN:'online',STYLE_M:'Misto',STYLE_C:'Corredor',LAP:'VOLTA',FINALLAP:'ÚLTIMA VOLTA!',
   FINISH:'CHEGADA!',GO:'JÁ!',TRACKSEL:'PISTA',CHOOSE:'Escolha a pista',RANKS:'RANKING',P_DAY:'Hoje',P_WEEK:'Semana',P_ALL:'Sempre',M_ALL:'Todos',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Carregando ranking…',LB_EMPTY:'Nenhum tempo ainda: seja o primeiro!',LB_OFF:'Ranking indisponível agora. Tente mais tarde.',YOU:'Você',YOURPOS:'Sua posição',
   DAYRANK:'Ranking de hoje',NEWREC:'Novo recorde!',BEST:'Recorde',NOREC:'Sem recorde',TRK_lab:'Laboratório Gelatina',TRK_fab:'Fábrica de Doces',
   TD_lab:'O clássico: suba o poço quicando e faça grandes balanços com a corda.',TD_fab:'Cheio de cruzamentos: por cima ou por baixo? Túnel baixo, atalhos e poço.',ON:'de'}};
for(const l in UI_NEW){UI[l]=Object.assign(UI[l]||{},UI_NEW[l])}

// missioni e trofei: [es, fr, de, pt] nello stesso ordine
const MIS_X=[['Termina 2 carreras','Termine 2 courses','Beende 2 Rennen','Termine 2 corridas'],['Sube al podio','Monte sur le podium','Komm aufs Podest','Suba ao pódio'],
 ['Gana una carrera','Gagne une course','Gewinne ein Rennen','Vença uma corrida'],['Usa 5 objetos','Utilise 5 objets','Nutze 5 Items','Use 5 itens'],
 ['Golpea a 3 slimes con bombas','Touche 3 slimes avec des bombes','Triff 3 Slimes mit Bomben','Acerte 3 slimes com bombas'],['Haz 25 rebotes en paredes','Fais 25 rebonds sur les murs','Mach 25 Wandsprünge','Faça 25 quiques nas paredes'],
 ['Lanza la cuerda 30 veces','Lance la corde 30 fois','Schwing 30 Mal am Seil','Lance a corda 30 vezes'],['Coge 8 cajas ?','Attrape 8 boîtes ?','Schnapp dir 8 ?-Kisten','Pegue 8 caixas ?'],
 ['Termina una carrera sin caer','Termine une course sans tomber','Beende ein Rennen ohne Sturz','Termine uma corrida sem cair']];
const TRO_X=[['Primera victoria','Première victoire','Erster Sieg','Primeira vitória'],['10 victorias','10 victoires','10 Siege','10 vitórias'],['50 victorias','50 victoires','50 Siege','50 vitórias'],
 ['25 carreras','25 courses','25 Rennen','25 corridas'],['500 lanzamientos de cuerda','500 lancers de corde','500 Seilschwünge','500 lances de corda'],['300 rebotes en paredes','300 rebonds sur les murs','300 Wandsprünge','300 quiques nas paredes'],
 ['25 bombas acertadas','25 bombes réussies','25 Bombentreffer','25 bombas certeiras'],['5 personajes desbloqueados','5 persos débloqués','5 Figuren freigeschaltet','5 personagens desbloqueados'],
 ['5 trajes desbloqueados','5 tenues débloquées','5 Outfits freigeschaltet','5 roupas desbloqueadas'],['20 podios','20 podiums','20 Podestplätze','20 pódios']];
const LX={es:0,fr:1,de:2,pt:3};
const misT=m=>LANG==='it'?m[3]:LANG==='en'?m[4]:MIS_X[MISSIONS.indexOf(m)][LX[LANG]];
const troT=t=>LANG==='it'?t[3]:LANG==='en'?t[4]:TRO_X[TROPHIES.indexOf(t)][LX[LANG]];

// frasi del gioco (chiave = testo italiano), in ordine: es | fr | de | pt
const PHR=`Ops!|¡Uy!|Oups !|Hoppla!|Opa!
Ehm...|Ehm...|Euh...|Ähm...|Hum...
Ups!|¡Ups!|Oups !|Ups!|Ops!
Mannaggia!|¡Jolín!|Zut !|Mist!|Droga!
Wiii!|¡Yuju!|Youpi !|Juhu!|Uhuu!
Yuhuu!|¡Yujuu!|Youhou !|Juhuu!|Iuhuu!
Olè!|¡Olé!|Olé !|Olé!|Olé!
Ahia!|¡Ay!|Aïe !|Autsch!|Ai!
Nooo!|¡Nooo!|Nooon !|Neeein!|Nãooo!
Primo!|¡Primero!|Premier !|Erster!|Primeiro!
Fatto!|¡Hecho!|Fini !|Geschafft!|Feito!
Si vola!|¡A volar!|Je vole !|Ich fliege!|Voando!
Noo!|¡Noo!|Noon !|Neein!|Nãoo!
Dai!|¡Venga!|Allez !|Los!|Vai!
Vai così!|¡Así se hace!|Continue !|Weiter so!|Isso aí!
Ancora!|¡Otra!|Encore !|Nochmal!|De novo!
Evvai!|¡Bien!|Ouais !|Juhu!|Eba!
Podio!|¡Podio!|Podium !|Podest!|Pódio!
Uffa...|Jo...|Pff...|Menno...|Afe...
Ciao ciao!|¡Adiós!|Bye bye !|Tschüssi!|Tchau tchau!
Marameo!|¡Chincha!|Nananère !|Ätsch!|Bem feito!
Permesso!|¡Con permiso!|Pardon !|Platz da!|Licença!
Troppo lento!|¡Muy lento!|Trop lent !|Zu langsam!|Muito lento!
Ehi!|¡Eh!|Hé !|Hey!|Ei!
Uffa!|¡Jo!|Pff !|Menno!|Afe!
Sorpasso!|¡Adelantado!|Dépassé !|Überholt!|Ultrapassei!
Ciao!|¡Chao!|Salut !|Tschüss!|Tchau!
Ah ah!|¡Ja ja!|Ha ha !|Ha ha!|Ha ha!
Bomba|Bomba|Bombe|Bombe|Bomba
Frizz|Burbuja|Pétillant|Brause|Efervescente
Bolla scudo|Burbuja escudo|Bulle bouclier|Schutzblase|Bolha escudo
Pozza di colla|Charco de pegamento|Flaque de colle|Klebepfütze|Poça de cola
Tremarella|Temblequeo|Tremblote|Wackelbeben|Tremedeira
Mal di pancia|Dolor de barriga|Mal de ventre|Bauchweh|Dor de barriga
Corda annodata|Cuerda anudada|Corde nouée|Verknotetes Seil|Corda com nó
Prendi!|¡Toma!|Tiens !|Nimm das!|Toma!
Regalino!|¡Regalito!|Petit cadeau !|Geschenkchen!|Presentinho!
Tiè!|¡Toma ya!|Et toc !|Bätsch!|Toma essa!
Attenti!|¡Cuidado!|Attention !|Achtung!|Cuidado!
Scivoloso!|¡Resbala!|Ça glisse !|Rutschig!|Escorregadio!
Hihihi|Jijiji|Hihihi|Hihihi|Hihihi
Bleah...|Puaj...|Beurk...|Bäh...|Eca...
La mia corda!|¡Mi cuerda!|Ma corde !|Mein Seil!|Minha corda!
Scudo!|¡Escudo!|Bouclier !|Schild!|Escudo!
Bum!|¡Bum!|Boum !|Bumm!|Bum!
Che botta!|¡Qué golpe!|Quel choc !|Was ein Schlag!|Que pancada!
Ooh, un regalo!|¡Oh, un regalo!|Oh, un cadeau !|Oh, ein Geschenk!|Oh, um presente!
Cosa sarà?|¿Qué será?|Qu'est-ce que c'est ?|Was ist das?|O que será?
Mio!|¡Mío!|À moi !|Meins!|Meu!
Vedo le stelle...|Veo estrellas...|Je vois des étoiles...|Ich seh Sterne...|Vendo estrelas...
Ziiiip!|¡Ziiiip!|Ziiiip !|Ziiiip!|Ziiiip!
Turbooo!|¡Turbooo!|Turbooo !|Turbooo!|Turbooo!
Frizzante!|¡Burbujeante!|Pétillant !|Prickelnd!|Borbulhante!
Wiiiiii!|¡Yujuuuu!|Youhouuu !|Juhuuuu!|Uhuuuu!
Sono Tarzan!|¡Soy Tarzán!|Je suis Tarzan !|Ich bin Tarzan!|Sou o Tarzan!
Che volo!|¡Qué vuelo!|Quel vol !|Was ein Flug!|Que voo!
Su, su, su!|¡Arriba, arriba!|Monte, monte !|Hoch, hoch, hoch!|Sobe, sobe, sobe!
Boing boing!|¡Boing boing!|Boing boing !|Boing boing!|Boing boing!
Quasi in cima!|¡Casi arriba!|Presque en haut !|Fast oben!|Quase no topo!
Che stretto!|¡Qué estrecho!|C'est étroit !|So eng!|Que apertado!
Mi schiaccio!|¡Me aplasto!|Je m'écrase !|Ich werd zerquetscht!|Tô amassado!
Permesso...|Con permiso...|Pardon...|Darf ich...|Com licença...
Sono primo!|¡Voy primero!|Je suis premier !|Ich bin Erster!|Sou o primeiro!
Nessuno mi prende!|¡Nadie me pilla!|Personne ne m'attrape !|Mich kriegt keiner!|Ninguém me pega!
Prendetemi!|¡Pilladme!|Attrapez-moi !|Fangt mich!|Me peguem!
Aspettatemi!|¡Esperadme!|Attendez-moi !|Wartet auf mich!|Me esperem!
Arrivo arrivo!|¡Ya voy, ya voy!|J'arrive, j'arrive !|Ich komme!|Tô chegando!
Ultimo giro!|¡Última vuelta!|Dernier tour !|Letzte Runde!|Última volta!
Dai dai dai!|¡Vamos, vamos!|Allez allez !|Los los los!|Vai vai vai!
Tutto o niente!|¡Todo o nada!|Tout ou rien !|Alles oder nichts!|Tudo ou nada!
Sono gelatina!|¡Soy gelatina!|Je suis en gelée !|Ich bin Glibber!|Sou gelatina!
Gnam!|¡Ñam!|Miam !|Mampf!|Nham!
Che bello!|¡Qué guay!|Trop bien !|Wie toll!|Que legal!
Tremolo tutto!|¡Tiemblo entero!|Je tremblote !|Ich wackel!|Tô tremendo!
Sono morbidoso|Soy blandito|Je suis tout mou|Ich bin knautschig|Sou molinho
Pronto!|¡Listo!|Prêt !|Bereit!|Pronto!
Ci sono!|¡Aquí estoy!|Je suis là !|Bin da!|Tô aqui!
Sono carico!|¡A tope!|À fond !|Voll motiviert!|Tô animado!
Mmh...|Mmm...|Mmh...|Mmh...|Hmm...
Via via via!|¡Vamos vamos!|Go go go !|Los los los!|Vai vai vai!
Andiamo!|¡Vamos!|C'est parti !|Auf geht's!|Vamos!
Vai!|¡Ya!|Go !|Los!|Vai!
Si parte!|¡Allá vamos!|On y va !|Es geht los!|Lá vamos nós!
Viaaa!|¡Vamooos!|Gooo !|Looos!|Vaaai!
EVVAI!|¡BIEN!|OUAIS !|JUHU!|EBA!
SÌÌÌ!|¡SÍÍÍ!|OUIII !|JAAA!|SIIIM!
GRANDE!|¡GENIAL!|GÉNIAL !|SUPER!|DEMAIS!
TREMA!|¡TIEMBLA!|TREMBLE !|BEBEN!|TREME!
Scusa!|¡Perdón!|Pardon !|Sorry!|Desculpa!
Ehi tu!|¡Eh, tú!|Hé, toi !|Hey du!|Ei, você!
Coccole!|¡Mimos!|Câlins !|Kuscheln!|Abraços!
DONDOLA|BALANCÉATE|BALANCE-TOI|SCHWING|BALANCE
QUI!|¡AQUÍ!|ICI !|HIER!|AQUI!
PASSAGGIO|PASO|PASSAGE|NIEDRIGER|PASSAGEM
BASSO|BAJO|BAS|DURCHGANG|BAIXA
TOCCA E|TOCA Y|TOUCHE ET|TIPPEN UND|TOQUE E
RIMBALZA|REBOTA|REBONDIS|ABPRALLEN|QUIQUE
SALTA!|¡SALTA!|SAUTE !|SPRING!|PULE!
SOPRA O|¿ARRIBA O|DESSUS OU|OBEN ODER|EM CIMA OU
SOTTO?|ABAJO?|DESSOUS ?|UNTEN?|EMBAIXO?
SALTA O|¿SALTAS O|SAUTE OU|SPRINGEN|PULA OU
SCENDI?|BAJAS?|DESCENDS ?|ODER RUNTER?|DESCE?
FORMULA|FÓRMULA|FORMULE|GLIBBER|FÓRMULA
GELATINA|GELATINA|GÉLATINE|FORMEL|GELATINA
Fragola|Fresa|Fraise|Erdbeere|Morango
Menta|Menta|Menthe|Minze|Menta
Limone|Limón|Citron|Zitrone|Limão
Mirtillo|Arándano|Myrtille|Blaubeere|Mirtilo
Arancia|Naranja|Orange|Orange|Laranja
Uva|Uva|Raisin|Traube|Uva
Micio|Gatito|Minou|Kätzchen|Gatinho
Diavoletto|Diablillo|Diablotin|Teufelchen|Diabinho
Angioletto|Angelito|Angelot|Engelchen|Anjinho
Pirata|Pirata|Pirate|Pirat|Pirata
Re Budino|Rey Flan|Roi Flan|König Pudding|Rei Pudim
Unicorno|Unicornio|Licorne|Einhorn|Unicórnio
Fragolina|Fresita|Fraisette|Beerchen|Moranguinho
Bollicina|Burbujita|Bulle|Bläschen|Bolhinha
Zombino|Zombito|Zombinet|Zombiechen|Zumbizinho
Apetta|Abejita|Abeille|Bienchen|Abelhinha
Astronauta|Astronauta|Astronaute|Astronaut|Astronauta
Ranocchio|Ranita|Grenouille|Fröschchen|Sapinho
Galattico|Galáctico|Galactique|Galaktisch|Galáctico
Tocca per saltare · TIENI PREMUTO in aria per la corda · prendi le scatole ?|Toca para saltar · MANTÉN PULSADO en el aire para la cuerda · coge las cajas ?|Touche pour sauter · MAINTIENS en l'air pour la corde · prends les boîtes ?|Tippen zum Springen · in der Luft GEDRÜCKT HALTEN fürs Seil · schnapp dir die ?-Kisten|Toque para pular · SEGURE no ar para a corda · pegue as caixas ?
Il pozzo si sale rimbalzando: TOCCA ogni volta che tocchi un muro!|El pozo se sube rebotando: ¡TOCA cada vez que toques una pared!|On monte le puits en rebondissant : TOUCHE à chaque mur !|Den Schacht hoch springst du: TIPPE bei jeder Wand!|Sobe-se o poço quicando: TOQUE sempre que bater numa parede!
Contro il muro TOCCA subito per rimbalzare in alto!|¡Contra la pared TOCA enseguida para rebotar hacia arriba!|Contre le mur, TOUCHE vite pour rebondir vers le haut !|An der Wand sofort TIPPEN, um hochzuspringen!|Na parede TOQUE logo para quicar para cima!
Sei sul muro: TOCCA per rimbalzare sul muro di fronte e salire|Estás en la pared: TOCA para rebotar a la de enfrente y subir|Tu es sur le mur : TOUCHE pour rebondir sur celui d'en face et monter|Du hängst an der Wand: TIPPE, um zur anderen Wand zu springen|Você está na parede: TOQUE para quicar na da frente e subir
Lascia al momento giusto per farti lanciare in avanti!|¡Suelta en el momento justo para salir lanzado!|Lâche au bon moment pour être propulsé !|Lass im richtigen Moment los, um nach vorn zu fliegen!|Solte na hora certa para ser lançado!
Hai un oggetto! Usalo con E / Shift o con il pulsante giallo|¡Tienes un objeto! Úsalo con E / Shift o con el botón amarillo|Tu as un objet ! Utilise-le avec E / Shift ou le bouton jaune|Du hast ein Item! Nutze es mit E / Shift oder der gelben Taste|Você tem um item! Use com E / Shift ou o botão amarelo
Fiocco|Lazo|Nœud|Schleife|Laço
Occhiali da sole|Gafas de sol|Lunettes de soleil|Sonnenbrille|Óculos de sol
Cappellino|Gorra|Casquette|Kappe|Boné
Cuffie|Auriculares|Casque audio|Kopfhörer|Fones
Sciarpa|Bufanda|Écharpe|Schal|Cachecol
Papillon|Pajarita|Nœud papillon|Fliege|Gravata-borboleta
Baffi|Bigote|Moustache|Schnurrbart|Bigode
Cilindro|Chistera|Haut-de-forme|Zylinder|Cartola
Fascia|Cinta|Bandeau|Stirnband|Faixa
Occhialini|Gafitas|Lunettes|Brille|Oculinhos
Fiorellino|Florecita|Petite fleur|Blümchen|Florzinha
Nessuno|Ninguno|Aucun|Keins|Nenhum`;
const PH={es:{},fr:{},de:{},pt:{}};
PHR.split('\n').forEach(l=>{const a=l.split('|');if(a.length!==5)return;PH.es[a[0]]=a[1];PH.fr[a[0]]=a[2];PH.de[a[0]]=a[3];PH.pt[a[0]]=a[4]});
Object.assign(EN,{'SOPRA O':'OVER OR','SOTTO?':'UNDER?','SALTA O':'JUMP OR','SCENDI?':'DROP?'});
/*ENDI18N*/
