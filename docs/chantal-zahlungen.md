# Chantal Studio · Digitaler Verkauf

Die Einnahmen gehören auf das von Chantal freigegebene Händlerkonto. Die App zieht keine Plattformprovision ein. Stripe oder der Ticketshop berechnet die jeweils vereinbarten Zahlungsgebühren. Die zwei Entwicklungsraten und der Verkauf von Saaltickets bleiben getrennt.

## Verkauf über den eigenen Shop

Im [privaten Studio](https://www.salisepp.ch/chantal/atelier/) kann Chantal für jede Leistung eine eigene dauerhafte Shopseite oder einen [Stripe Payment Link](https://dashboard.stripe.com/payment-links) in CHF hinterlegen. Dazu gehören der genaue Titel mit Datum, der Endpreis und die Lieferzusage. Bei Live mit Replay gehört auch die Dauer des späteren Zugriffs dazu. Bei einem Videogruss muss klar sein, wie die Widmung vereinbart wird und wann er geliefert wird.

Vor dem Veröffentlichen in ihrem Shop die [Zahlungsarten](https://dashboard.stripe.com/settings/payment_methods), das Empfängerkonto, die Leistung, den Preis und die Bestellbenachrichtigung prüfen. Der Anbieter steuert den Checkout. Das Studio kann den Zahlungseingang eines externen Links nicht selbst feststellen. Dazu öffnet Chantal die Zahlung im Händler-Dashboard, prüft den Status und liefert an die dort hinterlegte E-Mail-Adresse. Eine Pause in der App blendet den Link aus. Auch den Link beim Anbieter beenden, wenn keine weiteren Verkäufe gewünscht sind.

## Integrierter Checkout über das eigene Schweizer Stripe-Konto

Dieser Weg kommt ohne Zahlungslinks aus. Für die Kundschaft gilt der Preis aus dem veröffentlichten Angebot. Die Anbindung benötigt die bestehende D1-Bindung der App sowie eigene, produktionsspezifische Werte in Cloudflare Pages. Der Vertrieb bleibt ohne diese Konfiguration ausgeschaltet. Es gibt keinen Rückgriff auf das Stripe-Konto eines anderen Projekts.

| Cloudflare Name | Bedeutung |
| --- | --- |
| CHANTAL_STRIPE_ACCOUNT_ID | Von der Händlerin bestätigte Stripe-Konto-ID |
| CHANTAL_STRIPE_RK | Verschlüsseltes Secret. Eingeschränkter Live-Schlüssel dieses Kontos für Kontoinformationen, Lesen der Zahlungsmethodenkonfigurationen, Checkout Sessions lesen und anlegen sowie Payment Intents und Charges lesen. Keine Auszahlungs- oder Überweisungsberechtigung. |
| CHANTAL_STRIPE_WEBHOOK_SECRET | Verschlüsseltes Secret für den Signaturschlüssel des folgenden Webhooks |
| CHANTAL_SELLER | Öffentlicher Firmenname, Rechtsform und vollständige Geschäftsadresse |
| CHANTAL_TERMS_URL | Öffentliche HTTPS-Seite der Händlerin mit Verkaufs-, Liefer- und Rückerstattungsbedingungen |

Die beiden Secrets ausschliesslich über die geschützte Hosting-Konfiguration hinterlegen. Keine Schlüssel in App, Git, Atelier, PDF oder Chat eingeben. Die öffentliche Kontaktadresse der App ist info@chantallargier.com.

In Stripe das Ziel `https://www.salisepp.ch/api/chantal/webhook` für Snapshot-Ereignisse des Händlerkontos mit API-Version `2026-12-16.endive` einrichten. Die Ereignisse sind `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded` und `charge.dispute.created`. Zustellung und Signatur nach der Einrichtung prüfen. Änderungen an Cloudflare-Bindungen durch eine erneute Bereitstellung übernehmen.

Die [Voraussetzungen für TWINT](https://docs.stripe.com/payments/twint) und die Standardkonfiguration des Kontos mit aktiver Kartenzahlung und TWINT müssen erfüllt sein. Stripe wählt die im jeweiligen Bezahlvorgang verfügbaren Methoden aus. Die App erstellt nur einmalige Zahlungen in CHF. Für direkte Zahlungen wird der Beginn eines Checkouts 35 Minuten vor dem angegebenen Verkaufsende gesperrt. Bereits geöffnete Kassen laufen spätestens zum Verkaufsende ab, auch wenn Chantal das Angebot zwischenzeitlich pausiert. Die Händlerangaben und Bedingungen müssen vor der ersten Aktivierung auf der öffentlichen Website sichtbar sein.

Bei bereitstehendem Konto im Studio den direkten Checkout auswählen. Zuerst eine bestätigte, lieferbare Leistung aktivieren. Vor Freigabe den Stripe-Checkout ohne Belastung bis zur Methodenwahl prüfen. Für einen echten Probeverkauf braucht es eine gesondert bewilligte Zahlung.

## Bestellungen

Eine Weiterleitung zur App löst keine Lieferung aus. Erst ein signiertes Ereignis mit bestätigtem Betrag, passender Bestellung und erneut bei Stripe abgefragter Zahlung setzt die Direktbestellung auf bezahlt. Die App speichert die Bestellnummern, Angebotsdaten, Betrag und Status in D1. Kontaktdaten bleiben bei Stripe. Unter «Direktverkäufe» den Stripe-Beleg und die E-Mail-Adresse prüfen, die persönliche Leistung senden und als geliefert markieren. Rückzahlungen und angefochtene Zahlungen werden zur Prüfung markiert. Gegebenenfalls den Zugang beim Streaminganbieter sperren. Der öffentliche Konzertsaal ist nur eine Vorschau. Die App hostet keinen privaten Stream und versendet keine E-Mails.

## Tests

`node tests/chantal-commerce.mjs` verwendet Node 24, eine lokale SQLite-Datenbank und einen simulierten Stripe-Dienst. `node tests/chantal-studio.mjs` verwendet zusätzlich Linkedom. Für die Sprachen `LANG_TEST` auf `de`, `en`, `fr` oder `it` setzen. Die Tests bestätigen keine Live-Freischaltung.

