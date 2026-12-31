# Infinity · Chantal Largier · VIP-Videogruss

## Für Chantal

1. Im [Studio](https://www.salisepp.ch/chantal/atelier/) mit der privaten Zugangskarte anmelden. Den Schlüssel für dich behalten.
2. Unter **Videogruss** das eigene Schweizer Stripe-Konto verbinden. Die Anmeldung und Zustimmung zum Lese- und Schreibzugriff erfolgen bei Stripe. Die App fragt nie nach einem Stripe-Passwort oder API-Schlüssel. Prüfe, ob die angezeigte Kontokennung zu deinem Geschäft gehört.
3. Bei Bedarf unter **Öffentliche Angaben für TWINT** den vollständigen Firmennamen mit Rechtsform und Geschäftsadresse sowie den Link zu den Verkaufsbedingungen veröffentlichen. Die Bedingungen müssen auch die Lieferung und Rückerstattungen erklären. Die [Zahlungsarten](https://dashboard.stripe.com/settings/payment_methods) und Auszahlungen bei Stripe prüfen. TWINT kann eine eigene Prüfung erfordern. Danach in der App den Status aktualisieren.
4. Preis in CHF und Anzahl Tage bis zur Lieferung eingeben. Die Vorschau prüfen, Konto, Betrag und Frist bestätigen und **Videogruss veröffentlichen** wählen. Das Angebot hat kein festes Enddatum. Du kannst es pausieren. Die Konzertangebote bleiben unverändert.
5. [Den Videogruss aus Sicht deiner Fans öffnen](https://www.salisepp.ch/chantal/?view=360&angebot=vip). Prüfe auf der Zahlungsseite den Händler, den Betrag in CHF und die angebotenen Zahlungsarten. Zum Prüfen vor dem Bezahlen abbrechen.

### Schon mit eigenem Zahlungslink starten

Solange die direkte Kontoverbindung noch fehlt, kannst du in [Stripe](https://dashboard.stripe.com/payment-links) einen eigenen Zahlungslink für einen persönlichen Videogruss anlegen. Einmalig, genau ein Video, fixer CHF-Endpreis. Prüfe in deinem Dashboard, ob du bei erfolgreichen Zahlungen eine Benachrichtigung erhältst. Kontrolliere den Endpreis und beide Zahlungsarten auf der Zahlungsseite. Kopiere den öffentlichen Link aus dem Livebetrieb ins Studio, bestätige Preis und Lieferfrist und veröffentliche das Angebot.

Den Betrag für einen Zahlungslink verwaltest du bei Stripe. Bei Preiswechsel oder Pausierung auch den alten Link bei Stripe deaktivieren. Die App prüft die Form des Links. Den tatsächlichen Händler, Preis und Zahlungsstatus kannst nur du im zugehörigen Dashboard prüfen.

### Nach einem Verkauf

Bei Direktverkäufen erscheint der Auftrag im Studio unter **Bestellungen**, sobald Stripe die Zahlung bestätigt hat. Über **Zahlung bei Stripe** findest du die Kundenadresse. Bei VIP wählen Fans den Anlass in der Kasse. Den Namen und die persönliche Widmung vereinbarst du per E-Mail. Nach dem Kauf können Fans dafür direkt eine E-Mail mit der Kurznummer des Auftrags vorbereiten. Schicke das fertige Video innerhalb der zugesagten Frist. Markiere den Auftrag nach dem Versand als geliefert.

Käufe über einen eigenen Zahlungslink erscheinen im Stripe-Dashboard. Prüfe bei beiden Zahlungswegen vor der Lieferung den Zahlungseingang. Bei Rückerstattungen oder strittigen Zahlungen zuerst den Status klären. Der Videoversand erfolgt persönlich. Die öffentliche 360°-Ansicht ist eine Saalvorschau. Für Livekonzerte sind ein tatsächlicher Stream, das Datum und die Bereitstellung des Zugangs nötig.

## Einmalige Einrichtung durch den Betreiber

Das Studio ist für ein einzelnes bestehendes Stripe-Konto der Künstlerin ausgelegt. Der Kunde bezahlt direkt an die Künstlerin. Stripe berechnet ihr die Transaktionsgebühren. Die App erhebt keine Provision. Die QR-Rechnung für die Entwicklung ist davon unabhängig.

1. Bei der autorisierten Plattform [Stripe Connect](https://dashboard.stripe.com/settings/connect/onboarding-options/oauth) mit Preisgestaltung durch Stripe und vollständigem Dashboard der Verkäuferin einrichten. Die Plattform muss für OAuth freigegeben sein. Die Künstlerin verbindet ein eigenes bestehendes Konto. Die Plattform erstellt kein Konto in ihrem Namen. [OAuth für bestehende Konten](https://docs.stripe.com/connect/oauth-standard-accounts) ist eine Ausnahme, für die Stripe die [Accounts-v1-Schnittstelle](https://docs.stripe.com/connect/accounts-v2#limitations) vorsieht. Ein von einer anderen Plattform kontrolliertes Konto kann die Freigabe verhindern.
2. Als Rücksprungadresse exakt https://www.salisepp.ch/api/chantal/callback eintragen. Bei Verwendung der Domain ohne www zusätzlich https://salisepp.ch/api/chantal/callback eintragen. Für verbundene Konten in der [Standardkonfiguration](https://dashboard.stripe.com/settings/payment_methods/connected_accounts) Kartenzahlungen und TWINT erlauben.
3. In [Stripe Workbench](https://dashboard.stripe.com/webhooks) das bestehende Live-Ziel für **verbundene Konten** prüfen. Die Adresse lautet https://www.salisepp.ch/api/chantal/webhook. Snapshot-Ereignisse mit API-Version `2026-09-30.endive` verwenden. Benötigt werden `account.application.deauthorized`, `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded` und `charge.dispute.created`.
4. Im Produktionsprojekt von [Cloudflare Pages](https://dash.cloudflare.com/) die bestehende D1-Datenbank für Chantal beibehalten. Die drei folgenden Werte ausschliesslich serverseitig setzen. Änderungen anschliessend neu bereitstellen. Keine vertraulichen Werte an Dritte, über den Chat, im Studio oder in Git weitergeben.

| Name | Herkunft |
| --- | --- |
| CHANTAL_CONNECT_CLIENT_ID | Live-Client-ID aus den OAuth-Einstellungen von Stripe Connect |
| CHANTAL_CONNECT_RK | Als verschlüsseltes Secret speichern. Eingeschränkter Live-Schlüssel der Plattform mit Schreibrecht für Connect OAuth, Lesen der Kontoinformationen und Zahlungsmethodenkonfigurationen, Checkout Sessions lesen und anlegen, Payment Intents und Charges lesen, jeweils mit Zugriff auf das verbundene Konto. Keine Überweisungs- oder Auszahlungsrechte. |
| CHANTAL_CONNECT_WEBHOOK_SECRET | Als verschlüsseltes Secret speichern. Signaturschlüssel des oben genannten Ziels für verbundene Konten. |

Der OAuth-Rücksprung verwendet einen kurzlebigen, einmaligen und an die angemeldete Sitzung gebundenen Nachweis. Die Datenbank speichert die Konto-ID. Sie enthält keine OAuth-Tokens, geheimen Schlüssel oder persönlichen Widmungen. Die erste Kontoverbindung legt die Empfängerin fest. Ein anderes Konto kann sie nicht über das Studio ersetzen. Ein Entzug der Freigabe pausiert die Direktverkäufe. Bestehende externe Zahlungslinks müssen separat verwaltet werden. Für eine Trennung den App-Zugriff im Stripe-Dashboard widerrufen.

Optional kann der Betreiber durch Chantal bestätigte öffentliche Angaben mit `CHANTAL_SELLER` und `CHANTAL_TERMS_URL` vorbelegen. Sonst legt Chantal diese selbst im Studio fest. Die frühere manuelle Einzelkonto-Konfiguration mit `CHANTAL_STRIPE_ACCOUNT_ID`, `CHANTAL_STRIPE_RK` und `CHANTAL_STRIPE_WEBHOOK_SECRET` ist getrennt. Bei gesetzten Connect-Werten gibt es keinen automatischen Wechsel auf das alte Konto. Eine bereits festgelegte Konto-ID muss zur OAuth-Verbindung passen.

## Funktionsprüfung

Im Projekt mit Node 24 und Linkedom für die Oberflächentests ausführen.

```sh
node tests/chantal-commerce.mjs
node tests/chantal-connect.mjs
node tests/chantal-fans.mjs
for language in de en fr it
do
  LANG_TEST="$language" node tests/chantal-studio.mjs
done
```

Die Tests verwenden simulierte Antworten und eine temporäre SQLite-Datenbank. Sie belegen keine Freigabe durch Stripe. Nach dem Verbinden das Empfängerkonto und die tatsächlich sichtbaren Zahlungsarten prüfen. Für einen vollständigen Zahlungsnachweis sind ein autorisierter Verkauf, der signierte Zahlungseingang für dieses Konto und der zugehörige Eintrag im Studio erforderlich. Die Weiterleitung allein bestätigt keine Zahlung. Ein offener Bezahlvorgang kann bis zu einer Stunde nach dem Pausieren weiter bestehen.
