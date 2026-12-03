# Jelly Slime Rush

Gioco web di corse tra slime a cubo (Stile Digitale). **Un solo gioco, tre versioni.**

| Cartella | Cosa c'è |
|---|---|
| `src/` | IL GIOCO, uguale per tutti: grafica, piste, personaggi, fisica, online, testi |
| `portali/` | Le uniche differenze: `web.js` (sito), `gamepix.js` (SDK GamePix), `android.js` (AdMob + Google Play Games) |
| `vendor/` | Font (OFL) e libreria Supabase, incorporati nel file finale |
| `android-app/` | App Android (Capacitor 9): icona, splash, plugin Play Games, firma |
| `android-config.json` | ID di AdMob e Google Play Games (classifiche e obiettivi) |
| `VERSION` | Numero di versione unico per tutte le versioni |
| `build.py` | Crea le versioni: `python3 build.py` (o `web`, `gamepix`, `android`) |

## Pubblicazione
- **Sito** (Cloudflare Pages): `index.html` nella radice, si aggiorna a ogni caricamento.
- **GamePix**: zip `dist/jelly-slime-rush-gamepix-<versione>.zip` (anche tra gli artefatti di GitHub Actions).
- **Android**: GitHub Actions costruisce l'APK di prova e l'AAB firmato (serve la chiave nei Secrets: `SR_KEYSTORE_BASE64`, `SR_KEYSTORE_PASSWORD`, `SR_KEY_ALIAS`, `SR_KEY_PASSWORD`).

In locale: `cd android-app && npm ci && python3 prepare.py && cd android && ./gradlew assembleDebug`.

Online e classifica comune: Supabase (`stiledigitale_games`), chiave publishable.
