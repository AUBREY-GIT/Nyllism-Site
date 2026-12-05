/*
  NYLLISM SITE CONFIG
  -------------------
  Paste your hosted build links below before publishing.

  Static hosts are a poor fit for 250–300 MB installers, so upload the
  installer and portable exe to GitHub Releases or another direct-download
  host, then paste those URLs here. Example:

    installer: "https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.Installer.exe",
    portable:  "https://github.com/YOUR-NAME/nyllism-releases/releases/latest/download/Nyllism.exe"

  Leave a value empty and its button will show a friendly "coming online"
  message instead of linking to a missing file.
*/
window.NYLLISM_SITE = {
  // Latest published release, used for the app status and version shown on the site.
  releaseApi: "https://api.github.com/repos/AUBREY-GIT/nyllism-releases/releases/latest",
  downloads: {
    windows: "https://github.com/AUBREY-GIT/nyllism-releases/releases/latest/download/Nyllism.Installer.exe",
    portable: "https://github.com/AUBREY-GIT/nyllism-releases/releases/latest/download/Nyllism.exe",
    mac: "https://github.com/AUBREY-GIT/nyllism-releases/releases/latest/download/Nyllism.Installer-x64.dmg",
    linux: "https://github.com/AUBREY-GIT/nyllism-releases/releases/latest/download/Nyllism.Installer.AppImage",
    linuxDeb: "https://github.com/AUBREY-GIT/nyllism-releases/releases/latest/download/Nyllism.Installer.deb",
    chromeos: "https://github.com/AUBREY-GIT/nyllism-releases/releases/latest/download/Nyllism.Installer.deb"
  },
  // Login (Firebase + Cloudflare Turnstile + WorkOS AuthKit).
  // Firebase web config and the Turnstile site key are public identifiers.
  // WorkOS client ID is also public; keep the client secret in Vercel env.
  auth: {
    firebase: {
      apiKey: "AIzaSyAyZjL4mK8UE6xd0mbHOULAKN6GvZcmvNM",
      authDomain: "nyllism.firebaseapp.com",
      projectId: "nyllism",
      storageBucket: "nyllism.firebasestorage.app",
      messagingSenderId: "113219547851",
      appId: "1:113219547851:web:736ff8ed7e53d1dbd2214e",
      measurementId: "G-SL957S6WYT"
    },
    turnstileSiteKey: "0x4AAAAAAGhKpw5KWTYKCyRf",
    workos: {
      clientId: "client_01M93972CECAZB14XN90FZ9MDQ"
    },
    // Flip to true after creating Firestore and publishing the site/status
    // security rules. Until then the public site keeps its normal release badge.
    statusEnabled: false
  },
  // Lemon Squeezy checkout links. Create the products in Lemon Squeezy, then
  // paste each product's checkout URL here. Leave a value empty and its button
  // shows a friendly "coming online" notice instead of a dead link.
  checkout: {
    tier1: "",
    tier2: "",
    tier3: "",
    tier4: "",
    tier5: ""
  },
  discord: "https://discord.gg/H9eHmGhxRa",
  github: ""
};
