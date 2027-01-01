// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Franck Bardol and contributors — ScoreMyDataCenter
// https://scoremydatacenter.org · independent data center acceptability-risk score
//
// Textes de la connexion par lien e-mail, UNE TABLE PAR LANGUE (pas de `lang === "fr"`).
// 🔴 PROPOSITIONS en attente de validation par Franck (lot 1). Une langue déclarée dans
// src/content/langues.ts sans entrée ici fait échouer acces.test.ts.
import type { LangueDeclaree } from "../../src/content/langues.ts";

export type TextesAcces = {
  // E-mail
  sujet: string;
  titre: string;
  intro: string;
  bouton: string;
  validite: string;
  ignorer: string;
  pied: string;
  // Pages d'arrivée
  confirmTitre: string;
  confirmCorps: string;
  expireTitre: string;
  expireCorps: string;
  expireAction: string;
  retourAccueil: string;
  // Lot 4 (Franck 2026-12-10). `{n}` = quota MAX_SHEET.
  quota: string;
  historique: string;
  bloqueTitre: string;
  bloqueCorps: string;
};

export const TEXTES_ACCES: Record<LangueDeclaree, TextesAcces> = {
  fr: {
    sujet: "Votre lien de connexion à ScoreMyDataCenter",
    titre: "Connexion à ScoreMyDataCenter",
    intro: "Cliquez sur le bouton ci-dessous pour vous connecter et accéder aux fiches techniques.",
    bouton: "Me connecter",
    validite: "Ce lien est valable 15 minutes et ne sert qu'une fois.",
    ignorer: "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message : aucun compte ne sera créé.",
    pied: "Vous recevez ce message car votre adresse a été saisie sur scoremydatacenter.org.",
    confirmTitre: "Connexion",
    confirmCorps: "Cliquez pour terminer votre connexion sur cet appareil.",
    expireTitre: "Lien expiré",
    expireCorps: "Ce lien de connexion a expiré ou a déjà été utilisé. Redemandez-en un depuis la fiche que vous consultiez.",
    expireAction: "Redemander un lien",
    retourAccueil: "Retour à l'accueil",
    quota: "Gratuit : {n} fiches techniques par mois. Votre adresse n'est jamais revendue ni partagée.",
    historique: "Pour le décompte, nous gardons la liste des fiches que vous ouvrez, 13 mois au plus ; elle est supprimée avec votre compte.",
    bloqueTitre: "Accès suspendu",
    bloqueCorps: "L'accès de cette adresse aux fiches techniques est suspendu. Pour en parler : contact@scoremydatacenter.org",
  },
  en: {
    sujet: "Your ScoreMyDataCenter sign-in link",
    titre: "Sign in to ScoreMyDataCenter",
    intro: "Click the button below to sign in and access the technical sheets.",
    bouton: "Sign me in",
    validite: "This link is valid for 15 minutes and works only once.",
    ignorer: "If you didn't request this, just ignore this message: no account will be created.",
    pied: "You received this because your address was entered on scoremydatacenter.org.",
    confirmTitre: "Sign in",
    confirmCorps: "Click to finish signing in on this device.",
    expireTitre: "Link expired",
    expireCorps: "This sign-in link has expired or has already been used. Request a new one from the sheet you were reading.",
    expireAction: "Request a new link",
    retourAccueil: "Back to home",
    quota: "Free: {n} technical sheets per month. Your address is never sold or shared.",
    historique: "To count them, we keep the list of sheets you open for 13 months at most; it is deleted with your account.",
    bloqueTitre: "Access suspended",
    bloqueCorps: "This address's access to technical sheets is suspended. To discuss it: contact@scoremydatacenter.org",
  },
  nl: {
    sujet: "Uw inloglink voor ScoreMyDataCenter",
    titre: "Inloggen bij ScoreMyDataCenter",
    intro: "Klik op de knop hieronder om in te loggen en de technische fiches te bekijken.",
    bouton: "Inloggen",
    validite: "Deze link is 15 minuten geldig en werkt maar één keer.",
    ignorer: "Heeft u dit niet aangevraagd? Negeer dan dit bericht: er wordt geen account aangemaakt.",
    pied: "U ontvangt dit bericht omdat uw adres is ingevuld op scoremydatacenter.org.",
    confirmTitre: "Inloggen",
    confirmCorps: "Klik om het inloggen op dit apparaat af te ronden.",
    expireTitre: "Link verlopen",
    expireCorps: "Deze inloglink is verlopen of al gebruikt. Vraag een nieuwe aan vanaf de fiche die u bekeek.",
    expireAction: "Nieuwe link aanvragen",
    retourAccueil: "Terug naar de homepage",
    quota: "Gratis: {n} technische fiches per maand. Uw adres wordt nooit verkocht of gedeeld.",
    historique: "Voor de telling bewaren we de lijst van fiches die u opent, maximaal 13 maanden; ze wordt met uw account verwijderd.",
    bloqueTitre: "Toegang opgeschort",
    bloqueCorps: "De toegang van dit adres tot de technische fiches is opgeschort. Neem contact op: contact@scoremydatacenter.org",
  },
  de: {
    sujet: "Ihr Anmeldelink für ScoreMyDataCenter",
    titre: "Anmeldung bei ScoreMyDataCenter",
    intro: "Klicken Sie auf die Schaltfläche unten, um sich anzumelden und die technischen Datenblätter aufzurufen.",
    bouton: "Anmelden",
    validite: "Dieser Link ist 15 Minuten gültig und nur einmal verwendbar.",
    ignorer: "Falls Sie diese Anfrage nicht gestellt haben, ignorieren Sie diese Nachricht: Es wird kein Konto angelegt.",
    pied: "Sie erhalten diese Nachricht, weil Ihre Adresse auf scoremydatacenter.org eingegeben wurde.",
    confirmTitre: "Anmeldung",
    confirmCorps: "Klicken Sie, um die Anmeldung auf diesem Gerät abzuschließen.",
    expireTitre: "Link abgelaufen",
    expireCorps: "Dieser Anmeldelink ist abgelaufen oder wurde bereits verwendet. Fordern Sie auf dem Datenblatt, das Sie gelesen haben, einen neuen an.",
    expireAction: "Neuen Link anfordern",
    retourAccueil: "Zurück zur Startseite",
    quota: "Kostenlos: {n} technische Datenblätter pro Monat. Ihre Adresse wird niemals verkauft oder weitergegeben.",
    historique: "Für die Zählung speichern wir die Liste der von Ihnen geöffneten Datenblätter höchstens 13 Monate; sie wird mit Ihrem Konto gelöscht.",
    bloqueTitre: "Zugang gesperrt",
    bloqueCorps: "Der Zugang dieser Adresse zu den technischen Datenblättern ist gesperrt. Kontakt: contact@scoremydatacenter.org",
  },
  // Espagnol (2027-01-01, lot C de `echange-es`) : rédigé par l'agent natif. Pas servi tant
  // que l'espagnol n'est pas VIVANT : `langueDe` (acces.ts) rend alors `en` pour « es ».
  es: {
    sujet: "Su enlace de acceso a ScoreMyDataCenter",
    titre: "Iniciar sesión en ScoreMyDataCenter",
    intro: "Haga clic en el botón de abajo para iniciar sesión y acceder a las fichas técnicas.",
    bouton: "Iniciar sesión",
    validite: "Este enlace es válido durante 15 minutos y solo sirve una vez.",
    ignorer: "Si usted no ha hecho esta solicitud, ignore este mensaje: no se creará ninguna cuenta.",
    pied: "Recibe este mensaje porque su dirección se introdujo en scoremydatacenter.org.",
    confirmTitre: "Inicio de sesión",
    confirmCorps: "Haga clic para terminar de iniciar sesión en este dispositivo.",
    expireTitre: "Enlace caducado",
    expireCorps: "Este enlace de acceso ha caducado o ya se ha utilizado. Pida uno nuevo desde la ficha que estaba consultando.",
    expireAction: "Pedir un nuevo enlace",
    retourAccueil: "Volver a la portada",
    quota: "Gratis: {n} fichas técnicas al mes. Su dirección no se revende ni se comparte nunca.",
    historique: "Para el recuento, guardamos la lista de las fichas que usted abre, 13 meses como máximo; se elimina con su cuenta.",
    bloqueTitre: "Acceso suspendido",
    bloqueCorps: "El acceso de esta dirección a las fichas técnicas está suspendido. Para hablarlo: contact@scoremydatacenter.org",
  },
};
