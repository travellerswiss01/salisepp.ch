# Herkunft der Bilder in der öffentlichen Frankreich-Demo

Die JPEG-Dateien in `entrance/`, `living/` und `kitchen/` wurden für diese Demo am 7. Dezember 2026 auf dem Acer mit Blender Cycles gerendert. Die drei Standpunkte befinden sich im selben eigens modellierten, fiktiven Gebäude. Einrichtung, Bilder an der Wand, Vegetation, Materialien und Licht sind prozedural erstellt. Es wurden keine Fotografien, Vorlagen einer tatsächlichen Immobilie oder extern bezogenen Texturen verwendet.

## Standpunkte und reale Durchgänge des Modells

Koordinaten in Metern. Die Kamera liegt jeweils auf 1,55 m Höhe. Positive Y-Richtung entspricht der Vorderseite, positive X-Richtung der rechten Seite. Für einen Wegweiser auf 1 m Höhe wird der horizontalen Distanz ein Höhenunterschied von −0,55 m gegenübergestellt.

| Blick von | Standort (X, Y) | Durchgang nach | Mitte des Durchgangs (X, Y) | Yaw | Pitch |
| --- | --- | --- | --- | ---: | ---: |
| Eingang | (0, −2,80) | Wohnzimmer | (0, 0) | 0° | −11,1° |
| Wohnzimmer | (0, 2,20) | Eingang | (0, 0) | 180° | −14,0° |
| Wohnzimmer | (0, 2,20) | Küche | (2,70, 2,20) | 90° | −11,5° |
| Küche | (5,35, 2,20) | Wohnzimmer | (2,70, 2,20) | −90° | −11,7° |

Jede Kamera erzeugt sechs quadratische Bilder mit genau 90° Bildwinkel. `f` zeigt nach +Y, `r` nach +X, `b` nach −Y, `l` nach −X, `u` zur Decke und `d` zum Boden. Der obere Rand der Deckenseite liegt in Richtung −Y, der obere Rand der Bodenseite in Richtung +Y. `poster.jpg` ist eine zusätzliche perspektivische Ansicht vom jeweiligen Standpunkt.
