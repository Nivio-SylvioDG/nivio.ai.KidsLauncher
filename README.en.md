# KidsLauncher

[Nederlands](README.md) · [Privacy](PRIVACY.md) · [Contributing](CONTRIBUTING.md)

![Home screen](docs/start.png)

An Android launcher for children aged 2 to 6, with 44 learning games, an arcade of 8 games with 99 levels each, and only the apps a parent allows. Play time, bedtime and apps are set per child. No ads, no tracking, no internet access.

> **The app and the parent manual are in Dutch only.** Translations are welcome.

## Build

You need Android Studio (JDK 17 or newer), Android SDK 35 and a device with Android 12 or newer. Set `JAVA_HOME` and `ANDROID_HOME`, then run:

```sh
./gradlew testDebugUnitTest assembleDebug
adb install -r build/outputs/apk/debug/KidsLauncher-debug.apk
python3 scripts/test.py   # browser tests, needs Chrome; set CHROME=/path/to/chrome if needed
```

You can also open `index.html` in Chrome to try the games. Time limits and apps only work on a device.

## Set up on a tablet

1. Choose a six-digit parent code and add a child under **Kindprofielen**.
2. Open **Tablet beheren** and complete the three steps: home screen, time bar above apps, and usage access.
3. Allow apps under **Apps**.

No accounts need to be removed and no factory reset is needed. The launcher is not a watertight lock: an app that is not allowed can be visible for about a second before the child is taken back.

## License

[GPL-3.0-or-later](LICENSE). The nine characters were generated with OpenAI Codex. The water drop sound is by [bolkmar on Freesound](https://freesound.org/s/451126/) (CC0).
