# Immobilienbestellungen

Die öffentliche Bestellseite liegt unter `/bestellen/`. Die drei Paketpreise werden serverseitig aus der Paketkennung bestimmt. Die aktuelle Fassung der Bestellbedingungen ist `2026-12-03-2` und erlaubt Buchungen aus der ganzen Schweiz; allfällige zusätzliche Anfahrtskosten werden separat vereinbart.

## Bestelleingang

`functions/api/immobilien-bestellung.js` ist eine Cloudflare Pages Function. Sie prüft HTTPS, Herkunft, Eingaben, Umfang, Bedingungen und feste Paketpreise. Anschliessend übermittelt sie die Bestellung serverseitig an die bestehende private Auftragsverwaltung:

`https://salisepp-group-control-center.biottoslaedeli.chatgpt.site/api/property-orders`

Die Auftragsverwaltung bleibt ausschliesslich für den Eigentümer zugänglich. Sie speichert einzelne Bestellungen dauerhaft und idempotent in ihrem vorhandenen R2-Speicher. Die öffentliche Antwort enthält nur Bestellnummer, Betrag und den offenen Zahlungsstatus. Kunden- und Adressdaten werden nicht öffentlich abrufbar gemacht. FormSubmit wird für diese Bestellstrecke nicht verwendet; die allgemeinen Anfrageformulare sind unabhängig davon.

## Notwendige Laufzeitverbindung

Im Cloudflare-Pages-Projekt `salisepp-ch` muss in der **Production**-Umgebung ein verschlüsseltes Secret namens `SALISEPP_ORDERS_SERVICE_TOKEN` eingerichtet sein. Sein Wert ist der von Sites für genau die private Salisepp-Auftragsverwaltung bereitgestellte Servicezugang. Der Token gehört ausschliesslich in diese verschlüsselte Serverkonfiguration, niemals ins Repository, die Browserkonfiguration, Dokumente oder Logs.

Cloudflare: Workers & Pages → salisepp-ch → Settings → Variables and Secrets → Add → Encrypt → Save. Anschliessend die Website neu bereitstellen, damit die Laufzeitkonfiguration gilt. Bestehende Variablen und Vorschau-Einstellungen erhalten.

Ohne dieses Secret meldet die öffentliche Statusabfrage `acceptingOrders: false`, und das Formular nimmt keine Bestellungen an. Eine positive Statusabfrage bestätigt die vorhandene Konfiguration; vor Freigabe muss zusätzlich eine klar als TEST gekennzeichnete Bestellung bis zur privaten Speicherung und Zahlungsanleitung geprüft werden.

## Zahlung

Die Swiss-QR-Zahlung nutzt die bereits auf der bestehenden Zahlungsseite veröffentlichten Empfängerangaben. Der Betrag und die Bestellnummer werden lokal in den QR-Code geschrieben. Der Status bleibt offen, bis der tatsächliche Bankeingang geprüft ist. Weder eine Bestellbestätigung noch ein QR-Code gilt als Zahlungseingang.

TWINT bleibt in `dist/bestellen/payment-config.mjs` deaktiviert, bis das zugehörige Live-Händlerkonto TWINT tatsächlich anbietet und die passenden CHF-Zahlungslinks verifiziert sind. Der aktuelle Server nimmt ausschliesslich E-Banking-Bestellungen an. Die Aktivierung muss Frontend und Server gemeinsam berücksichtigen.

## Prüfung

`node --test tests/property-order-proxy.test.mjs` prüft die öffentliche Schnittstelle vollständig ohne Netzwerkanfragen oder Zahlungen. Die private Speicherung besitzt eigene Tests im Control-Center-Projekt. Technische Testbestellungen beginnen im Namen mit `TEST` und werden dort separat angezeigt; sie sind keine Kundenaufträge und keine Einnahmen.
