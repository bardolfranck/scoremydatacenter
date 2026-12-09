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
  },
};
