/**
 * M12 FEATURES registry on mocks (TODO(contract): moves to contract/ with the types). FICTIONAL demo context.
 * "saves" never carries a figure that is not computed or sourced in docs/MARKET.md.
 */
import type { Feature } from "./types";

export const FEATURES: Feature[] = [
  { id: "onboarding", name: "Profil din câteva clicuri", what: "Un chestionar scurt pe rol: creator, firmă, videograf, artist, eveniment.", how: "O întrebare pe ecran; engagementul se calculează din aprecieri și comentarii, nu se declară.", saves: "Timp: nu scrieți un profil lung, alegeți din variante.", plan: "free", status: "live" },
  { id: "matching", name: "Potriviri instant", what: "Lista creatorilor, videografilor și artiștilor potriviți pentru un brief.", how: "Scor din engagement (primul criteriu), nișă, stil, oraș, public, rating și platformă.", saves: "Timp: nu mai căutați creatori de mână, profil cu profil.", plan: "free", status: "live" },
  { id: "m1", name: "Idei de campanie", what: "3 idei de campanie pentru fiecare creator din listă.", how: "Regulile aleg 5 tipuri potrivite, AI-ul alege 3 și explică de ce; cifrele estimate vin din formulă, nu din AI.", saves: "Timp: porniți de la idei gata făcute pentru firma voastră.", plan: "free", status: "demo" },
  { id: "m2", name: "Videograf", what: "Când aveți nevoie de conținut, nu de public: filmare de produs, eveniment, clipuri pentru reclame.", how: "Scor separat: locație, specialitate, preț, recenzii și rezultatele reclamelor.", saves: "Bani: plătiți filmarea, nu audiența, când nu vă trebuie audiența.", plan: "free", status: "demo" },
  { id: "m3", name: "Analiza afacerii", what: "Ce apreciază clienții, ce vă ține pe loc, persona clientului tipic.", how: "Din recenzii și prezența online; persona intră în scorul potrivirilor.", saves: "Imagine: alegeți creatori al căror public seamănă cu clienții voștri.", plan: "free", status: "demo" },
  { id: "m4", name: "Negociere între agenți AI", what: "Agentul firmei și agentul creatorului negociază prețul, în maximum 3 mesaje.", how: "Fiecare agent stă în limitele setate de om; nicio plată fără aprobarea voastră.", saves: "Timp: negocierea o fac agenții, voi doar aprobați.", plan: "free", status: "demo" },
  { id: "m5", name: "Rezultatele colaborării", what: "Vânzări cu codul, cost pe vânzare, cost pe interacțiune, apoi CPM.", how: "Cifre la 24 de ore, 7 și 30 de zile; calculul e același pentru fiecare colaborare.", saves: "Bani: vedeți cât v-a costat o vânzare, nu doar o afișare.", plan: "free", status: "demo" },
  { id: "m6", name: "Potrivire de stil", what: "Cât de bine se potrivește stilul creatorului cu ADN-ul brandului.", how: "Paletă, ton pe 6 axe, tipul de conținut; motivele vin din câmpuri, nu din „vectorul a zis”.", saves: "Risc: mai puține revizii și dispute la livrare.", plan: "free", status: "demo" },
  { id: "m7", name: "Centrul de comandă", what: "Ce aveți de făcut azi, 4 cifre și ce au făcut agenții.", how: "Fiecare cifră arată de unde vine: formula, datele și cât de sigură e.", saves: "Timp: deciziile zilei pe un singur ecran.", plan: "free", status: "demo" },
  { id: "m8", name: "Verificări înainte de plată", what: "3 verificări înainte de orice aprobare cu bani.", how: "Buget, preț minim și disponibilitate; dacă una pică, butonul de aprobare se blochează.", saves: "Risc: nicio plată peste buget sau sub prețul cuiva.", plan: "free", status: "demo" },
  { id: "m9", name: "Campania optimă", what: "Echipa de 2–5 profiluri cu cele mai multe vizualizări estimate în bugetul vostru.", how: "Căutare exactă prin toate combinațiile; comisionul intră în buget; „+200 lei” arată ce mai câștigați.", saves: "Bani: cele mai multe vizualizări pentru bugetul dat.", plan: "free", status: "demo" },
  { id: "precheck", name: "Verificare înainte de postare", what: "Creatorul încarcă clipul, AI-ul verifică brief-ul și marcajul de reclamă.", how: "Lista din brief: cod, mesaje obligatorii, ce nu aveți voie să promiteți, #reclamă.", saves: "Risc: postări fără marcaj de reclamă sau cu promisiuni interzise.", plan: "free", status: "demo" },
  { id: "payment", name: "Plată ținută până la livrare", what: "Firma plătește, Collably ține banii, creatorul îi primește după livrare.", how: "Simulat în demo; comisionul de 10 % îl plătește firma, creatorul primește tot prețul.", saves: "Risc: nimeni nu lucrează fără garanția plății.", plan: "free", status: "demo" },
  { id: "m10", name: "Conectori", what: "Google Business Profile, Meta și Instagram, cu acordul firmei, doar citire.", how: "În demo: date fictive cu aceeași formă ca API-urile reale.", saves: "Timp: analiza afacerii se completează singură.", plan: "pro", status: "soon" },
  { id: "m11", name: "Voce", what: "Vorbiți cu asistentul în loc să scrieți.", how: "Disponibil în planul Pro.", saves: "Timp: întrebați din mers, fără tastatură.", plan: "pro", status: "soon" },
];

export const featureById = (id: string) => FEATURES.find((f) => f.id === id);
