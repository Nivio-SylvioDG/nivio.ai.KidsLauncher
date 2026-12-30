# KidsLauncher

[English](README.en.md) · [Handleiding voor ouders](HANDLEIDING.md) · [Privacy](PRIVACY.md) · [Meewerken](CONTRIBUTING.md)

![Startscherm](docs/start.png)

Android-launcher voor kinderen van 2 tot 6 jaar: 44 leerspelletjes, een Spelhal met 8 spelletjes van 99 levels, en alleen de apps die een ouder toelaat. Speeltijd, bedtijd en apps stel je per kind in. De app werkt volledig offline.

**Ben je ouder?** Lees de [handleiding](HANDLEIDING.md). Deze pagina is voor wie de app bouwt of aanpast.

> **Status:** de launcher werkt op een Samsung Galaxy Tab A9+ (Android 16): startscherm, menu, een app openen en terugkeren vanuit de instellingen en recente apps. Het vanzelf sluiten van een app als de tijd op is, is nog niet op een toestel getest.

| | |
|---|---|
| ![Letters leren schrijven](docs/schrijven.png) | ![Kleurplaat](docs/kleuren.png) |
| ![Spelhal](docs/spelhal.png) | ![Mijn apps](docs/apps.png) |

## Snel bekijken

Open `index.html` in Chrome. Je ziet de spelletjes en een demo van de ouderzone. De echte ouderzone, tijdslimieten en apps zitten in het Android-deel en werken alleen op een toestel.

## Bouwen en installeren

Nodig: Android Studio (met JDK 17 of nieuwer), Android SDK 35 en een toestel met Android 12 of nieuwer.

```sh
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"   # macOS
export ANDROID_HOME="$HOME/Library/Android/sdk"

./gradlew testDebugUnitTest assembleDebug
adb install -r build/outputs/apk/debug/KidsLauncher-debug.apk
```

`install -r` werkt de app bij en behoudt de voortgang. Zet op het toestel eerst **USB-foutopsporing** aan bij de ontwikkelaarsopties. Volg daarna [Snel starten](HANDLEIDING.md#snel-starten).

## Testen

```sh
python3 scripts/test.py            # alle browsertests, heeft Google Chrome nodig
python3 scripts/test.py kleuren    # alleen de tests met "kleuren" in de naam
./gradlew testDebugUnitTest        # tijdregels
```

Staat Chrome niet op de standaardplaats van macOS, geef het pad dan mee met `CHROME=/pad/naar/chrome`. De geluidstest (`geluid.browser.test.js`) zit niet in het script, omdat Chrome zonder venster die niet betrouwbaar afwerkt.

## Hoe het in elkaar zit

De spelletjes draaien in een WebView zonder netwerk. Java beheert alles wat veilig moet zijn: oudercode, tijd, profielen en apps.

| Bestand | Inhoud |
|---|---|
| `index.html` | Startscherm, vormgeving, voortgang en de eerste 32 leerspelletjes |
| `src/main/assets/geluid.js` | Muziek, neuriën en geluidjes |
| `src/main/assets/spelhal.js` | De acht spelletjes van de Spelhal |
| `src/main/assets/schrijven.js` | Schrijfspelletjes (nummers 32 tot 39) |
| `src/main/assets/kleuren.js` | Kleurspelletjes (nummers 40 tot 43) en 100 tekeningen |
| `src/main/assets/apps.js` | Menu **Mijn apps** |
| `src/main/assets/native.js` | Brug tussen WebView en Android |
| `Home.java` | Speelscherm en ouderzone |
| `Kiosk.java` | Startscherm, rechten en het openen van apps |
| `Watch.java` | Houdt de tijd bij in apps en brengt het kind terug |
| `TimeBar.java` | Zwevend balkje boven een app |
| `Rules.java`, `Store.java`, `Pin.java` | Tijdregels, opslag en oudercode |
| `mockups/` | Losse ontwerpen, geen deel van de app |

De Java-bestanden staan in `src/main/java/app/kidslauncher/`.

**Brug:** JavaScript roept Android aan met `kids:<actie>`, bijvoorbeeld `kids:apps` of `kids:open:<pakket>`. Android roept JavaScript aan met functies zoals `attachLauncher(...)`, `showTime(...)` en `appMenu(...)`.

### Regels bij aanpassingen
- **Voeg spelletjes alleen achteraan toe** in `games`, `fromAge` en `groups` in `index.html`. Voortgang wordt per nummer bewaard; van plaats wisselen mengt de sterren door elkaar.
- **Laat `validProfile` ook de oude aantallen spelletjes aanvaarden**, anders verliezen bestaande kinderen hun voortgang.
- **Een nieuw script** hoort als `<script>`-regel in `index.html` én in de lijst met onderdelen in `Home.java`.
- **Test op 1442 × 901**, de schermmaat waarop `overlap` controleert of knoppen elkaar raken.

### Rechten

| Recht | Waarvoor |
|---|---|
| `SYSTEM_ALERT_WINDOW` | Tijdbalk boven apps |
| `PACKAGE_USAGE_STATS` | Zien welke app openstaat |
| `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE` | Tijd bijhouden terwijl een app openstaat |
| `RECEIVE_BOOT_COMPLETED` | Starten na herstart op een volledig beheerd toestel |

Er is geen `INTERNET`-recht.

### Volledig beheerd toestel (optioneel)
De app ondersteunt ook Android-apparaatbeheer (device owner), dat strenger vergrendelt. Dat is bedoeld voor een toestel zonder accounts en is voor gewoon gebruik niet nodig. Verwijderen kan bij **Tablet beheren > Volledig kinderslot verwijderen**. Deze route is nog niet op een toestel getest.

## Een release maken

> **De APK bij Releases heeft geen officiële releasesleutel.** Hij is getekend met de standaard testsleutel van Android, omdat Android een app zonder handtekening niet installeert. Die handtekening bewijst niet wie de app gemaakt heeft. Download de APK dus alleen van deze projectpagina en vergelijk de SHA-256 bij de release, of bouw de app zelf.
>
> Krijgt een latere versie een andere sleutel, dan moet je de oude app eerst verwijderen. Alle voortgang gaat dan verloren.

`./gradlew assembleRelease` maakt `build/outputs/apk/release/KidsLauncher-release.apk`. Zonder `keystore.properties` gebruikt de bouw de testsleutel van je eigen computer.

**Met een eigen sleutel:** maak eenmalig een sleutel met `keytool` en zet de gegevens in `keystore.properties` (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`). Verhoog bij elke release `versionCode` in `build.gradle`.

**Bewaar de sleutel veilig en buiten de repository.** Zonder die sleutel kun je geen updates meer uitbrengen.

## Geen garantie en aansprakelijkheid

KidsLauncher wordt gratis aangeboden **zoals het is ("as is")**, zonder enige garantie. Je gebruikt de app op eigen risico. Voor zover de wet dat toelaat, zijn de makers en bijdragers niet aansprakelijk voor schade door het gebruik of het niet kunnen gebruiken van de app, zoals:

- verlies van voortgang, tekeningen, instellingen of andere gegevens;
- schade aan of storingen op je toestel, of een toestel waar je niet meer in kunt;
- een kind dat toch in andere apps, instellingen of op internet terechtkomt, aankopen doet of ongeschikte inhoud ziet;
- tijdslimieten, bedtijden of blokkeringen die niet of niet op tijd werken;
- apps, diensten en inhoud van anderen;
- aangepaste versies die anderen verspreiden.

**De app vervangt geen toezicht door een volwassene** en is geen gecertificeerd beveiligings-, medisch of onderwijsproduct. Er is geen recht op ondersteuning of updates.

Dit is een toelichting bij artikel 15 tot 17 van de [GPL-3.0](LICENSE). Rechten die je volgens de wet altijd hebt, blijven gelden.

## Licentie

[GPL-3.0-or-later](LICENSE). Je mag KidsLauncher gebruiken, aanpassen en verspreiden. Verspreid je een aangepaste versie, geef dan ook de broncode vrij onder dezelfde licentie.

De negen figuurtjes zijn gemaakt met OpenAI Codex. Muziek en geluidjes wekt de app zelf op.
