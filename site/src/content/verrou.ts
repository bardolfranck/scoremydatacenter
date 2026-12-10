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
};

export const VERROU: Record<LangueDeclaree, TextesVerrou> = {
  fr: {
    titre: "Valeurs mesurées et sources réservées aux inscrits",
    corps: "Gratuit. Entrez votre e-mail pour recevoir un lien de connexion. Vous restez ensuite connecté sur cet appareil.",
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
  },
  en: {
    titre: "Measured values and sources are for registered users",
    corps: "Free. Enter your email to receive a sign-in link. You then stay signed in on this device.",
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
  },
  nl: {
    titre: "Gemeten waarden en bronnen alleen voor geregistreerde gebruikers",
    corps: "Gratis. Vul uw e-mailadres in om een inloglink te ontvangen. Daarna blijft u op dit apparaat ingelogd.",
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
  },
  de: {
    titre: "Messwerte und Quellen nur für registrierte Nutzer",
    corps: "Kostenlos. Geben Sie Ihre E-Mail-Adresse ein, um einen Anmeldelink zu erhalten. Danach bleiben Sie auf diesem Gerät angemeldet.",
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
  },
};

/** Nom de l'élément qui enveloppe une valeur verrouillée. Lu par la fiche, l'extracteur
 * (scripts/verrou_extraire.py), le contrôle de déploiement et le Worker : le changer ici
 * impose de le changer là-bas (les tests le vérifient). */
export const BALISE_VERROU = "smdc-v";
