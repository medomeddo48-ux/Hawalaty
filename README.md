
# Debt Manager (Expo template)

This is a minimal Expo React Native template for your debt-management app. It includes:
- Add debt records (name, amount, currency, date, notes, commission)
- List with search, sort, quick filter (Today)
- Export visible list to CSV (openable in Excel)
- Daily report summary by currency
- Local persistence using AsyncStorage

## Replace the app icon
Put your real icon image at `assets/icon.png` (square PNG, recommended 1024x1024). The template uses a placeholder.

## Development (on your machine)
1. Install Node.js and npm.
2. Install Expo CLI (optional): `npm install -g expo-cli`
3. Install dependencies:
   ```
   npm install
   ```
4. Start dev server:
   ```
   npm run start
   ```
   Use Expo Go on Android to run, or run `npm run android` if you have Android studio / emulator.

## Build APK (recommended: EAS Build)
To produce a standalone APK for Android, use EAS (Expo Application Services).

1. Install EAS CLI:
   ```
   npm install -g eas-cli
   ```
2. Login and configure:
   ```
   eas login
   eas build:configure
   ```
3. Start a build:
   ```
   eas build -p android --profile preview
   ```
4. When the build finishes, download the APK from the EAS build page.

**Alternative (legacy):**
You can also use `expo prebuild` and `eas build` or `expo build:android -t apk` (deprecated in some SDKs).

## Notes about DOCX/PDF export
Generating well-formatted DOCX or PDF directly on-device may require additional native libraries or a server-side conversion. This template includes CSV export only. If you want DOCX/PDF generation inside the app, I can add server examples or recommend libraries (e.g., using a small Node.js server that creates DOCX with `docx` package and returns a PDF via `puppeteer`).

## Next steps I can take for you
- Integrate your provided icon into `assets/icon.png`.
- Add Excel (.xlsx) export with better formatting.
- Add DOCX/PDF generation (via backend or native modules).
- Prepare a full build and return an APK (requires your EAS credentials or a build service).


## App identity
- App name (Arabic): حوالاتي
- English name: Hawalaty - Debt Manager
- The app includes a simple language toggle (AR/EN) in the title area.

## Automated cloud builds (GitHub Actions + EAS)
A GitHub Actions workflow is included at `.github/workflows/eas-build.yml`. To use it:
1. Push this repo to GitHub (create repo and push).
2. Create an Expo EAS build account and generate an access token: `eas token:create`.
3. Add `EAS_ACCESS_TOKEN` as a GitHub secret for the repository.
4. The workflow will start on push to `main` and produce an Android build you can download from EAS build page.

If you want, I can also prepare a signed keystore generation script and include instructions to upload the keystore to EAS.

