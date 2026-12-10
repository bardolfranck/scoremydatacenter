// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// FICHE TECHNIQUE SOUS INSCRIPTION — lot 3 (Franck 2026-12-09, liste validée sur maquette MRS4).
//
// Sous 🔒 : le TEXTE de la synthèse (ses titres restent publics), les colonnes valeur, lecture
// et SOURCE ENTIÈRE du tableau des indicateurs, la valeur de l'empreinte ESG (IEF). Tout le
// reste de la fiche reste public — y compris la carte annotée, la colonne de gauche et le bloc
// « ce qui pèse » (décisions de Franck du même jour).
//
// 🔴 FAIL-CLOSED. La fiche enveloppe chaque élément verrouillé dans <smdc-v k="…">. Après
// `astro build`, scripts/verrou_extraire.py VIDE ces éléments dans dist/ et range leur
// contenu hors de dist/ (KV). Le Worker ne le réinsère que pour une session valide — ou pour
// tous tant que ACCES_ACTIF est éteint. Une page servie sans Worker (`…/index.html`) n'a donc
// rien à laisser fuir, et scripts/check_verrou_servi.py bloque le déploiement si un seul
// <smdc-v> part plein.
//
// Une table par langue (jamais de `lang === "fr"`) : une langue déclarée sans entrée ici ne
// compile pas.
import type { LangueDeclaree } from "./langues";

export type TextesVerrou = {
  /** Encadré d'inscription, en tête du tableau des indicateurs. */
  titre: string;
  corps: string;
  champ: string;
  champAria: string;
  bouton: string;
  envoye: string;
  erreurEmail: string;
  erreurTrop: string;
  erreur: string;
  /** À la place du texte de la synthèse. */
  lecture: string;
  /** Lien sous le titre de la synthèse, vers l'encadré. */
  appelSynthese: string;
  /** Cellule verrouillée (lu par les lecteurs d'écran ; l'œil voit 🔒). */
  cellule: string;
  /** Une fois connecté : la ligne qui remplace l'encadré. */
  connecte: string;
  deconnexion: string;
  /** Lot 4 (Franck 2026-12-10). `{n}` = quota (MAX_SHEET), `{max}` idem, `{date}` = remise à
   * zéro (« 1er janvier »). Infobulle ⓘ de l'encadré : UNE phrase. */
  infobulle: string;
  /** Pastille de la ligne « connecté » : texte au survol. */
  quotaBulle: string;
  quotaAria: string;
  /** Admin (GARDE_ADMINS) : non compté. */
  quotaAdmin: string;
  /** Quota atteint : remplace l'encadré sur une fiche nouvelle. */
  quotaTitre: string;
  quotaCorps: string;
  quotaPro: string;
  proMerci: string;
  proErreur: string;
};

export const VERROU: Record<LangueDeclaree, TextesVerrou> = {
  fr: {
    titre: "Valeurs mesurées et sources réservées aux inscrits",
    corps: "Gratuit : {n} fiches techniques par mois. Entrez votre e-mail pour recevoir un lien de connexion. Votre adresse n'est jamais revendue ni partagée.",
    champ: "votre@email.fr",
    champAria: "Votre adresse e-mail",
    bouton: "Recevoir le lien",
    envoye: "Lien envoyé. Ouvrez l'e-mail que nous venons de vous adresser pour vous connecter.",
    erreurEmail: "Cette adresse e-mail ne semble pas valide.",
    erreurTrop: "Trop de demandes. Réessayez dans une heure.",
    erreur: "L'envoi a échoué. Réessayez dans quelques minutes.",
    lecture: "Lecture détaillée réservée aux inscrits",
    appelSynthese: "Inscription gratuite pour lire l'analyse",
    cellule: "Réservé aux inscrits",
    connecte: "Connecté : valeurs mesurées et sources affichées.",
    deconnexion: "Se déconnecter",
    infobulle: "Un seul cookie de session est déposé, sans publicité ni traceur tiers ; vous pouvez le révoquer à tout moment en vous déconnectant.",
    quotaBulle: "Vous avez consulté {n} fiches techniques ce mois-ci, sur {max}. Compteur remis à zéro le {date}.",
    quotaAria: "Fiches techniques consultées ce mois-ci",
    quotaAdmin: "admin : non compté",
    quotaTitre: "Vous avez utilisé vos {max} fiches techniques du mois.",
    quotaCorps: "Elles se rechargent le {date}. Les fiches déjà ouvertes ce mois-ci restent lisibles.",
    quotaPro: "Besoin de plus ? Offre Pro →",
    proMerci: "Demande enregistrée. Nous revenons vers vous par e-mail.",
    proErreur: "La demande n'a pas pu être enregistrée. Écrivez-nous : contact@scoremydatacenter.org",
  },
  en: {
    titre: "Measured values and sources are for registered users",
    corps: "Free: {n} technical sheets per month. Enter your email to receive a sign-in link. Your address is never sold or shared.",
    champ: "you@example.com",
    champAria: "Your email address",
    bouton: "Send me the link",
    envoye: "Link sent. Open the email we just sent you to sign in.",
    erreurEmail: "This email address does not look valid.",
    erreurTrop: "Too many requests. Try again in an hour.",
    erreur: "Sending failed. Try again in a few minutes.",
    lecture: "Detailed reading for registered users",
    appelSynthese: "Free sign-up to read the analysis",
    cellule: "For registered users",
    connecte: "Signed in: measured values and sources shown.",
    deconnexion: "Sign out",
    infobulle: "We set a single session cookie, with no advertising or third-party tracker; you can revoke it at any time by signing out.",
    quotaBulle: "You have opened {n} of your {max} technical sheets this month. The counter resets on {date}.",
    quotaAria: "Technical sheets opened this month",
    quotaAdmin: "admin: not counted",
    quotaTitre: "You have used your {max} technical sheets for this month.",
    quotaCorps: "They renew on {date}. The sheets you already opened this month stay readable.",
    quotaPro: "Need more? Pro offer →",
    proMerci: "Request received. We will get back to you by email.",
    proErreur: "Your request could not be saved. Write to us: contact@scoremydatacenter.org",
  },
  nl: {
    titre: "Gemeten waarden en bronnen alleen voor geregistreerde gebruikers",
    corps: "Gratis: {n} technische fiches per maand. Vul uw e-mailadres in om een inloglink te ontvangen. Uw adres wordt nooit verkocht of gedeeld.",
    champ: "u@voorbeeld.nl",
    champAria: "Uw e-mailadres",
    bouton: "Stuur mij de link",
    envoye: "Link verstuurd. Open de e-mail die we u net hebben gestuurd om in te loggen.",
    erreurEmail: "Dit e-mailadres lijkt niet geldig.",
    erreurTrop: "Te veel aanvragen. Probeer het over een uur opnieuw.",
    erreur: "Verzenden mislukt. Probeer het over enkele minuten opnieuw.",
    lecture: "Gedetailleerde analyse alleen voor geregistreerde gebruikers",
    appelSynthese: "Gratis registreren om de analyse te lezen",
    cellule: "Alleen voor geregistreerde gebruikers",
    connecte: "Ingelogd: gemeten waarden en bronnen worden getoond.",
    deconnexion: "Uitloggen",
    infobulle: "We plaatsen één sessiecookie, zonder advertenties of trackers van derden; u kunt hem op elk moment intrekken door uit te loggen.",
    quotaBulle: "U hebt deze maand {n} van uw {max} technische fiches geopend. De teller wordt op {date} op nul gezet.",
    quotaAria: "Technische fiches geopend deze maand",
    quotaAdmin: "admin: niet geteld",
    quotaTitre: "U hebt uw {max} technische fiches voor deze maand gebruikt.",
    quotaCorps: "Ze worden op {date} aangevuld. De fiches die u deze maand al opende, blijven leesbaar.",
    quotaPro: "Meer nodig? Pro-aanbod →",
    proMerci: "Aanvraag ontvangen. We nemen per e-mail contact met u op.",
    proErreur: "Uw aanvraag kon niet worden opgeslagen. Schrijf ons: contact@scoremydatacenter.org",
  },
  de: {
    titre: "Messwerte und Quellen nur für registrierte Nutzer",
    corps: "Kostenlos: {n} technische Datenblätter pro Monat. Geben Sie Ihre E-Mail-Adresse ein, um einen Anmeldelink zu erhalten. Ihre Adresse wird niemals verkauft oder weitergegeben.",
    champ: "sie@beispiel.de",
    champAria: "Ihre E-Mail-Adresse",
    bouton: "Link zusenden",
    envoye: "Link versendet. Öffnen Sie die E-Mail, die wir Ihnen gerade geschickt haben, um sich anzumelden.",
    erreurEmail: "Diese E-Mail-Adresse scheint ungültig zu sein.",
    erreurTrop: "Zu viele Anfragen. Versuchen Sie es in einer Stunde erneut.",
    erreur: "Der Versand ist fehlgeschlagen. Versuchen Sie es in einigen Minuten erneut.",
    lecture: "Ausführliche Analyse nur für registrierte Nutzer",
    appelSynthese: "Kostenlos registrieren, um die Analyse zu lesen",
    cellule: "Nur für registrierte Nutzer",
    connecte: "Angemeldet: Messwerte und Quellen werden angezeigt.",
    deconnexion: "Abmelden",
    infobulle: "Wir setzen ein einziges Sitzungscookie, ohne Werbung und ohne Tracker Dritter; Sie können es jederzeit widerrufen, indem Sie sich abmelden.",
    quotaBulle: "Sie haben diesen Monat {n} von {max} technischen Datenblättern geöffnet. Der Zähler wird am {date} zurückgesetzt.",
    quotaAria: "Diesen Monat geöffnete technische Datenblätter",
    quotaAdmin: "Admin: nicht gezählt",
    quotaTitre: "Sie haben Ihre {max} technischen Datenblätter für diesen Monat aufgebraucht.",
    quotaCorps: "Sie werden am {date} erneuert. Die diesen Monat bereits geöffneten Datenblätter bleiben lesbar.",
    quotaPro: "Mehr benötigt? Pro-Angebot →",
    proMerci: "Anfrage erhalten. Wir melden uns per E-Mail bei Ihnen.",
    proErreur: "Ihre Anfrage konnte nicht gespeichert werden. Schreiben Sie uns: contact@scoremydatacenter.org",
  },
};

/** Nom de l'élément qui enveloppe une valeur verrouillée. Lu par la fiche, l'extracteur
 * (scripts/verrou_extraire.py), le contrôle de déploiement et le Worker : le changer ici
 * impose de le changer là-bas (les tests le vérifient). */
export const BALISE_VERROU = "smdc-v";

/** Quota par défaut (fiches techniques distinctes par mois et par compte) : celui qu'affiche
 * la page construite. La valeur EN VIGUEUR est le réglage MAX_SHEET du Worker, qui réécrit
 * le chiffre de l'encadré ([data-quota-max]) s'il diffère. Jamais de quota en dur ailleurs. */
export const MAX_SHEET_DEFAUT = 10;
