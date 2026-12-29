# Meewerken

Fijn dat je wilt helpen! You are welcome to write issues and pull requests in Dutch or English.

- **Fout gevonden?** Maak een issue met je toestel, je Android-versie en de stappen. Zet er geen namen of foto's van kinderen in.
- **Nieuw idee?** Maak eerst een issue, zodat we het samen kunnen bekijken.
- **Veiligheidslek?** Meld het niet openbaar, maar volg [SECURITY.md](SECURITY.md).
- **Pull request:** houd hem klein en lees eerst [Regels bij aanpassingen](README.md#regels-bij-aanpassingen).

## Een aanpassing insturen

1. Maak een fork van dit project en daarin een nieuwe branch.
2. Maak je aanpassing en voer de tests hieronder uit.
3. Open een pull request naar `main` en vul de checklist in.
4. GitHub test je aanpassing. De beheerder bekijkt ze en voegt ze samen.

Voor iedereen geldt de [gedragscode](CODE_OF_CONDUCT.md).

```sh
python3 scripts/test.py
./gradlew testDebugUnitTest assembleDebug
```

## Uitgangspunten
- Geen reclame, geen tracking en geen internettoegang.
- Korte, vriendelijke teksten, bruikbaar voor kinderen die nog niet lezen.
- Grote knoppen, geen tijdsdruk in de leerspelletjes en geen straf bij een fout.
- Gebruik alleen beeld en geluid dat je vrij mag verspreiden, en vermeld de bron.

Met je bijdrage ga je akkoord dat ze onder [GPL-3.0-or-later](LICENSE) valt.
