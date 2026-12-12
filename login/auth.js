const ADMIN_EMAIL = "abc.the.1010@gmail.com";
const config = (window.NYLLISM_SITE && window.NYLLISM_SITE.auth) || {};
const statusEnabled = Boolean(config.statusEnabled);
const firebaseConfig = config.firebase || {};
const turnstileSiteKey = String(config.turnstileSiteKey || "").trim();
const workosClientId = String(config.workos && config.workos.clientId ? config.workos.clientId : "").trim();

const firebaseReady = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
);

const emailReady = firebaseReady && Boolean(turnstileSiteKey);
const params = new URLSearchParams(window.location.search);
const isLocal = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(window.location.hostname);
const showSetup = (isLocal || params.has("setup")) && (!firebaseReady || !turnstileSiteKey || !workosClientId);

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const signedOutPanel = $("[data-auth-signedout]");
const accountPanel = $("[data-auth-account]");
const setupBox = $("[data-auth-setup]");
const setupCopy = $("[data-auth-setup-copy]");
const form = $("[data-auth-form]");
const submitButton = $("[data-auth-submit]");
const submitLabel = $("[data-auth-submit-label]");
const googleButton = $("[data-auth-google]");
const ssoLink = $("[data-auth-sso]");
const modeButton = $("[data-auth-mode]");
const forgotButton = $("[data-auth-forgot]");
const signoutButton = $("[data-auth-signout]");
const resendButton = $("[data-auth-resend]");
const statusNode = $("[data-auth-status]");
const accountStatusNode = $("[data-auth-account-status]");
const turnstileHint = $("[data-auth-turnstile-hint]");
const nameField = $("[data-auth-name-field]");
const nameInput = form ? form.querySelector('input[name="name"]') : null;
const emailInput = form ? form.querySelector('input[name="email"]') : null;
const passwordInput = form ? form.querySelector('input[name="password"]') : null;
const tabs = $$("[data-auth-tab]");
const panels = $$("[data-auth-panel]");
const titleNode = $("[data-auth-title]");
const subtitleNode = $("[data-auth-subtitle]");
const kickerNode = $("[data-auth-kicker]");
const accountName = $("[data-auth-name]");
const accountEmail = $("[data-auth-email]");
const accountAvatar = $("[data-auth-avatar]");
const accountProvider = $("[data-auth-provider]");
const accountVerified = $("[data-auth-verified]");
const discordBox = $("[data-auth-discord]");
const discordCopy = $("[data-auth-discord-copy]");
const discordConnect = $("[data-auth-discord-connect]");
const discordDisconnect = $("[data-auth-discord-disconnect]");
const tierBadge = $("[data-auth-tier]");
const adminPanel = $("[data-admin-panel]");
const adminStatusButtons = $$("[data-admin-status]");
const adminMessage = $("[data-admin-message]");
const adminSave = $("[data-admin-save]");
const adminSaved = $("[data-admin-saved]");
const adminSetup = $("[data-admin-setup]");

const state = {
  mode: "signin",
  busy: false,
  tab: "email",
  turnstileToken: "",
  turnstileVerified: false,
  turnstileWidget: null,
  firebaseUser: null,
  workosUser: null,
  currentAccount: null,
  authSdk: null,
  firebaseAuth: null,
  firebaseApp: null,
  postAuthNotice: null,
  adminDb: null,
  adminRef: null,
  adminUnsubscribe: null,
  adminFirestore: null,
  adminStatus: "online",
  adminInitialized: false
};

let turnstileLoader = null;

const errorMessages = {
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/missing-password": "Enter your password.",
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/user-not-found": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/email-already-in-use": "That email already has an account. Try signing in.",
  "auth/weak-password": "Use a password with at least 8 characters.",
  "auth/too-many-requests": "Too many attempts. Try again in a few minutes.",
  "auth/popup-closed-by-user": "Google sign-in was closed.",
  "auth/cancelled-popup-request": "Google sign-in was cancelled.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow popups and try again.",
  "auth/operation-not-allowed": "That sign-in method isn't enabled in Firebase yet.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/unauthorized-domain": "This domain isn't authorized in Firebase yet.",
  "auth/requires-recent-login": "Sign in again to continue."
};

function setStatus(message, tone) {
  if (!statusNode) return;
  statusNode.textContent = message || "";
  statusNode.className = `auth-status${tone ? ` is-${tone}` : ""}`;
}

function setAccountStatus(message, tone) {
  if (!accountStatusNode) return;
  accountStatusNode.textContent = message || "";
  accountStatusNode.className = `auth-status${tone ? ` is-${tone}` : ""}`;
}

function setHint(message) {
  if (turnstileHint) turnstileHint.textContent = message;
}

function friendlyError(error) {
  const code = error && error.code ? String(error.code) : "";
  if (errorMessages[code]) return errorMessages[code];
  if (error && String(error.message || "").toLowerCase().includes("turnstile")) {
    return "The quick check couldn't be verified. Refresh and try again.";
  }
  return "Something went wrong. Please try again.";
}

function initials(value) {
  const parts = String(value || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "N";
  return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
}

function providerLabel(provider) {
  const labels = {
    "google.com": "Google",
    password: "Email",
    workos: "WorkOS SSO",
    "github.com": "GitHub"
  };
  return labels[provider] || "Account";
}

function renderSetup() {
  if (!setupBox || !setupCopy) return;
  const missing = [];
  if (!firebaseReady) missing.push("Firebase web config");
  if (!turnstileSiteKey) missing.push("Turnstile site key");
  if (!workosClientId) missing.push("WorkOS client ID");

  if (showSetup && missing.length) {
    setupBox.hidden = false;
    setupCopy.textContent = `Add the missing values (${missing.join(", ")}) to site-config.js, then set TURNSTILE_SECRET_KEY, WORKOS_CLIENT_SECRET and AUTH_SESSION_SECRET in Vercel.`;
  } else {
    setupBox.hidden = true;
  }

  if (!emailReady && !workosClientId) {
    setStatus("Sign-in is coming online soon. Check back shortly.", "info");
  } else if (!firebaseReady && workosClientId) {
    setStatus("Email sign-in isn't configured yet. Use SSO to continue.", "info");
  }
}

function updateControls() {
  if (!form) return;
  const fields = $$("input", form);
  fields.forEach((input) => {
    input.disabled = state.busy || !firebaseReady;
  });

  if (submitButton) submitButton.disabled = state.busy || !emailReady || !state.turnstileVerified;
  if (googleButton) googleButton.disabled = state.busy || !emailReady || !state.turnstileVerified;
  if (modeButton) modeButton.disabled = state.busy || !firebaseReady;
  if (forgotButton) forgotButton.disabled = state.busy || !firebaseReady;
  if (resendButton) resendButton.disabled = state.busy;
  tabs.forEach((tab) => {
    tab.disabled = state.busy;
  });

  if (ssoLink) {
    const disabled = !workosClientId;
    ssoLink.setAttribute("aria-disabled", String(disabled));
    ssoLink.tabIndex = disabled ? -1 : 0;
  }

  if (!firebaseReady) {
    setHint("Firebase isn't configured yet.");
  } else if (!turnstileSiteKey) {
    setHint("The quick check isn't configured yet.");
  } else if (state.turnstileVerified) {
    setHint("Quick check complete.");
  } else if (state.turnstileToken) {
    setHint("Checking the quick check…");
  } else {
    setHint("Complete the quick check to continue.");
  }
}

function setBusy(busy, label) {
  state.busy = busy;
  if (submitLabel) {
    submitLabel.textContent = busy
      ? label || (state.mode === "signup" ? "Creating account…" : "Signing in…")
      : state.mode === "signup"
        ? "Create account"
        : "Sign in";
  }
  updateControls();
}

function showAccount(account) {
  state.currentAccount = account;
  if (signedOutPanel) signedOutPanel.hidden = true;
  if (accountPanel) accountPanel.hidden = false;
  if (setupBox) setupBox.hidden = true;

  const displayName = account.name || account.email || "Nyllism member";
  if (accountName) accountName.textContent = displayName;
  if (accountEmail) accountEmail.textContent = account.email || "";
  if (accountAvatar) accountAvatar.textContent = initials(displayName);
  if (accountProvider) accountProvider.textContent = providerLabel(account.provider);

  if (accountVerified) {
    const isWorkOS = account.kind === "workos";
    const verified = isWorkOS || Boolean(account.verified);
    accountVerified.textContent = isWorkOS ? "SSO verified" : verified ? "Email verified" : "Email not verified";
    accountVerified.classList.toggle("is-warn", !verified);
  }

  if (discordBox) {
    if (account.kind !== "workos") {
      discordBox.hidden = true;
    } else {
      discordBox.hidden = false;
      const discord = account.discord || null;
      const tier = String(account.tier || "free");
      const connected = Boolean(discord && discord.id);
      if (discordCopy) {
        discordCopy.textContent = connected
          ? `Connected as ${discord.name || discord.username || "Discord user"}`
          : "Connect Discord to unlock Tier 1 free.";
      }
      if (discordConnect) discordConnect.hidden = connected;
      if (discordDisconnect) discordDisconnect.hidden = !connected;
      if (tierBadge) {
        tierBadge.hidden = !connected;
        tierBadge.textContent = tier === "tier1" ? "Tier 1 unlocked" : "Free tier";
      }
    }
  }

  if (resendButton) {
    resendButton.hidden = !(account.kind === "firebase" && !account.verified);
  }

  if (state.postAuthNotice) {
    setAccountStatus(state.postAuthNotice.text, state.postAuthNotice.tone);
    state.postAuthNotice = null;
  } else {
    setAccountStatus("", "");
  }

  syncAdminPanel(account);
  updateControls();
}

function showSignedOut() {
  state.currentAccount = null;
  if (signedOutPanel) signedOutPanel.hidden = false;
  if (accountPanel) accountPanel.hidden = true;
  hideAdminPanel();
  setStatus("", "");
  setAccountStatus("", "");
  renderSetup();
  updateControls();
}

function setAdminSaved(message, isError) {
  if (!adminSaved) return;
  adminSaved.textContent = message || "";
  adminSaved.classList.toggle("is-error", Boolean(isError));
}

function showAdminSetup(message) {
  if (!adminSetup) return;
  adminSetup.hidden = false;
  adminSetup.textContent = message;
}

function clearAdminSetup() {
  if (!adminSetup) return;
  adminSetup.hidden = true;
  adminSetup.textContent = "";
}

function setAdminUI(status, message) {
  const safe = ["online", "updating", "offline", "problem"].includes(status) ? status : "online";
  state.adminStatus = safe;

  adminStatusButtons.forEach((button) => {
    const active = button.getAttribute("data-admin-status") === safe;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  if (adminMessage) adminMessage.value = message || "";
  if (adminSave) adminSave.disabled = !state.firebaseUser || !state.firebaseUser.emailVerified;

  if (state.firebaseUser && !state.firebaseUser.emailVerified) {
    showAdminSetup("Verify your email before changing the status. Use the resend link in the account panel.");
  } else {
    clearAdminSetup();
  }
}

async function initAdminPanel() {
  if (!adminPanel || state.adminInitialized) return;
  if (!statusEnabled) {
    if (adminSave) adminSave.disabled = true;
    showAdminSetup("Enable Firestore, publish the site/status rules, then set auth.statusEnabled to true in site-config.js.");
    return;
  }
  if (!state.firebaseApp) {
    showAdminSetup("Firebase is still loading. Refresh if this message stays.");
    return;
  }

  state.adminInitialized = true;
  try {
    const firestore = state.adminFirestore || (await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js"));
    state.adminFirestore = firestore;
    state.adminDb = firestore.getFirestore(state.firebaseApp);
    state.adminRef = firestore.doc(state.adminDb, "site", "status");

    if (state.adminUnsubscribe) state.adminUnsubscribe();
    state.adminUnsubscribe = firestore.onSnapshot(
      state.adminRef,
      (snapshot) => {
        const data = snapshot.exists() ? snapshot.data() : null;
        setAdminUI((data && data.state) || "online", (data && data.message) || "");
      },
      (error) => {
        console.warn("[admin] Firestore read failed", error);
        showAdminSetup("Firestore couldn't be read. Enable Firestore and publish the rules from the README.");
      }
    );
  } catch (error) {
    state.adminInitialized = false;
    console.warn("[admin] Firestore failed to initialize", error);
    showAdminSetup("Firestore couldn't load. Enable Firestore in Firebase and refresh.");
  }
}

function hideAdminPanel() {
  if (adminPanel) adminPanel.hidden = true;
  if (state.adminUnsubscribe) {
    state.adminUnsubscribe();
    state.adminUnsubscribe = null;
  }
  state.adminInitialized = false;
  state.adminRef = null;
  setAdminSaved("", false);
  clearAdminSetup();
}

function syncAdminPanel(account) {
  const isAdmin =
    account &&
    account.kind === "firebase" &&
    String(account.email || "").toLowerCase() === ADMIN_EMAIL;

  if (!isAdmin) {
    hideAdminPanel();
    return;
  }

  if (adminPanel) adminPanel.hidden = false;
  initAdminPanel();
}

async function handleAdminSave() {
  if (!state.adminRef || !state.adminFirestore) {
    showAdminSetup("Firestore isn't ready. Refresh and try again.");
    return;
  }
  if (!state.firebaseUser || String(state.firebaseUser.email || "").toLowerCase() !== ADMIN_EMAIL) {
    setAdminSaved("This account can't change the status.", true);
    return;
  }
  if (!state.firebaseUser.emailVerified) {
    setAdminSaved("Verify your email first.", true);
    showAdminSetup("Verify your email before changing the status. Use the resend link in the account panel.");
    return;
  }

  const nextState = state.adminStatus;
  const message = String((adminMessage && adminMessage.value) || "").trim();
  const original = adminSave ? adminSave.textContent : "";
  if (adminSave) {
    adminSave.disabled = true;
    adminSave.textContent = "Saving…";
  }
  setAdminSaved("", false);

  try {
    await state.adminFirestore.setDoc(
      state.adminRef,
      {
        state: nextState,
        message,
        updatedAt: state.adminFirestore.serverTimestamp(),
        updatedBy: state.firebaseUser.email
      },
      { merge: true }
    );
    setAdminSaved("Saved. The live site updates on reload.", false);
    clearAdminSetup();
  } catch (error) {
    console.warn("[admin] save failed", error);
    const code = String((error && error.code) || "");
    const messageText = code.includes("permission-denied")
      ? "Firestore rules don't allow this account yet."
      : "Couldn't save. Enable Firestore and publish the rules from the README.";
    setAdminSaved(messageText, true);
    showAdminSetup(messageText);
  } finally {
    if (adminSave) {
      adminSave.disabled = !state.firebaseUser || !state.firebaseUser.emailVerified;
      adminSave.textContent = original;
    }
  }
}

function renderAuth() {
  if (state.firebaseUser) {
    showAccount({
      kind: "firebase",
      name: state.firebaseUser.displayName || state.firebaseUser.email || "Nyllism member",
      email: state.firebaseUser.email || "",
      provider: (state.firebaseUser.providerData && state.firebaseUser.providerData[0] && state.firebaseUser.providerData[0].providerId) || "password",
      verified: state.firebaseUser.emailVerified
    });
    return;
  }

  if (state.workosUser) {
    showAccount({
      kind: "workos",
      name: state.workosUser.name || state.workosUser.email || "Nyllism member",
      email: state.workosUser.email || "",
      provider: "workos",
      verified: true,
      discord: state.workosUser.discord || null,
      tier: state.workosUser.tier || "free",
      tierName: state.workosUser.tierName || "Free"
    });
    return;
  }

  showSignedOut();
}

function updateMode(mode) {
  state.mode = mode;
  const signup = mode === "signup";

  if (nameField) nameField.hidden = !signup;
  if (titleNode) titleNode.textContent = signup ? "Create your account." : "Welcome back.";
  if (kickerNode) kickerNode.textContent = signup ? "Create a Nyllism account" : "Sign in or create an account";
  if (subtitleNode) {
    subtitleNode.textContent = signup
      ? "Use your email, Google, or SSO to get started."
      : "Email and password, Google, or your organization's SSO.";
  }
  if (passwordInput) passwordInput.autocomplete = signup ? "new-password" : "current-password";
  if (submitLabel) submitLabel.textContent = signup ? "Create account" : "Sign in";
  if (modeButton) modeButton.textContent = signup ? "Already have an account? Sign in" : "New here? Create an account";
  setStatus("", "");
}

function setTab(tabName) {
  state.tab = tabName;
  tabs.forEach((tab) => {
    const selected = tab.getAttribute("data-auth-tab") === tabName;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  panels.forEach((panel) => {
    const selected = panel.getAttribute("data-auth-panel") === tabName;
    panel.hidden = !selected;
  });
  setStatus("", "");
}

function loadTurnstileScript() {
  if (window.turnstile && typeof window.turnstile.render === "function") {
    return Promise.resolve(window.turnstile);
  }
  if (turnstileLoader) return turnstileLoader;

  turnstileLoader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile && typeof window.turnstile.render === "function") resolve(window.turnstile);
      else reject(new Error("Turnstile did not load"));
    };
    script.onerror = () => reject(new Error("Turnstile did not load"));
    document.head.appendChild(script);
  });

  return turnstileLoader;
}

async function verifyTurnstileToken(token) {
  const response = await fetch("/api/auth/turnstile", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ token })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    throw new Error(result.error || "turnstile_failed");
  }
}

async function handleTurnstileToken(token) {
  state.turnstileToken = token;
  state.turnstileVerified = false;
  updateControls();
  if (!token) return;

  setHint("Checking the quick check…");
  try {
    await verifyTurnstileToken(token);
    state.turnstileVerified = true;
    setHint("Quick check complete.");
    setStatus("", "");
  } catch (error) {
    state.turnstileVerified = false;
    resetTurnstile();
    const message =
      error && error.message === "not_configured"
        ? "Turnstile isn't configured on the server yet."
        : "The quick check couldn't be verified. Refresh and try again.";
    setHint("The quick check couldn't be verified. Complete it again.");
    setStatus(message, "error");
    return;
  }
  updateControls();
}

function resetTurnstile() {
  state.turnstileToken = "";
  state.turnstileVerified = false;
  if (state.turnstileWidget && window.turnstile) {
    try {
      window.turnstile.reset(state.turnstileWidget);
    } catch (error) {
      // Ignore widget reset failures.
    }
  }
  updateControls();
}

async function loadTurnstile() {
  // Email/Google are the only flows that use Turnstile. Do not load the
  // widget for a WorkOS-only setup.
  if (!firebaseReady || !turnstileSiteKey) {
    updateControls();
    return;
  }

  try {
    const turnstile = await loadTurnstileScript();
    const container = document.getElementById("turnstile-widget");
    if (!container) return;
    state.turnstileWidget = turnstile.render(container, {
      sitekey: turnstileSiteKey,
      theme: "dark",
      size: window.innerWidth < 420 ? "compact" : "normal",
      callback: (token) => {
        handleTurnstileToken(token);
      },
      "expired-callback": () => {
        state.turnstileToken = "";
        state.turnstileVerified = false;
        updateControls();
        setHint("The quick check expired. Complete it again.");
      },
      "error-callback": () => {
        state.turnstileToken = "";
        state.turnstileVerified = false;
        updateControls();
        setHint("The quick check couldn't load. Refresh the page.");
      }
    });
  } catch (error) {
    setHint("The quick check couldn't load. Refresh the page.");
    updateControls();
  }
}

async function loadFirebase() {
  if (!firebaseReady) return;

  try {
    const [appModule, authModule] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js")
    ]);

    const app = appModule.initializeApp(firebaseConfig);
    const auth = authModule.getAuth(app);
    state.firebaseApp = app;
    state.authSdk = authModule;
    state.firebaseAuth = auth;

    authModule.onAuthStateChanged(auth, (user) => {
      state.firebaseUser = user;
      renderAuth();
      updateControls();
    });

    authModule.getRedirectResult(auth).catch((error) => {
      if (error && error.code) setStatus(friendlyError(error), "error");
    });
  } catch (error) {
    console.warn("[auth] Firebase failed to initialize", error);
    setStatus("Firebase couldn't load. Check your connection and refresh.", "error");
  }
}

async function loadWorkosSession(hasSignedInParam) {
  if (!workosClientId && !hasSignedInParam) return null;
  try {
    const response = await fetch("/api/auth/session", {
      cache: "no-store",
      headers: { Accept: "application/json" }
    });
    if (!response.ok) return null;
    const data = await response.json();
    return data && data.authenticated ? data.user : null;
  } catch (error) {
    return null;
  }
}

async function handleEmailSubmit(event) {
  event.preventDefault();
  if (state.busy) return;
  if (!firebaseReady) {
    setStatus("Firebase isn't configured yet.", "error");
    return;
  }
  if (!turnstileSiteKey) {
    setStatus("The quick check isn't configured yet.", "error");
    return;
  }
  if (!state.turnstileVerified) {
    setStatus("Complete the quick check first.", "error");
    return;
  }

  const email = String((emailInput && emailInput.value) || "").trim();
  const password = String((passwordInput && passwordInput.value) || "");
  const name = String((nameInput && nameInput.value) || "").trim();

  if (!email || !email.includes("@")) {
    setStatus("Enter a valid email address.", "error");
    emailInput && emailInput.focus();
    return;
  }
  if (password.length < 8) {
    setStatus("Use a password with at least 8 characters.", "error");
    passwordInput && passwordInput.focus();
    return;
  }
  if (!state.authSdk || !state.firebaseAuth) {
    setStatus("Firebase is still loading. Try again in a moment.", "error");
    return;
  }

  setBusy(true);
  setStatus("", "");
  try {
    const sdk = state.authSdk;
    if (state.mode === "signup") {
      const credential = await sdk.createUserWithEmailAndPassword(state.firebaseAuth, email, password);
      if (name) {
        await sdk.updateProfile(credential.user, { displayName: name }).catch(() => {});
      }
      await sdk.sendEmailVerification(credential.user).catch(() => {});
      state.postAuthNotice = {
        text: "Account created. Check your inbox to verify your email.",
        tone: "success"
      };
    } else {
      await sdk.signInWithEmailAndPassword(state.firebaseAuth, email, password);
      state.postAuthNotice = null;
      setStatus("Signed in.", "success");
    }
  } catch (error) {
    setStatus(friendlyError(error), "error");
  } finally {
    setBusy(false);
    resetTurnstile();
  }
}

async function handleGoogleSignIn() {
  if (state.busy) return;
  if (!firebaseReady) {
    setStatus("Firebase isn't configured yet.", "error");
    return;
  }
  if (!state.turnstileVerified) {
    setStatus("Complete the quick check first.", "error");
    return;
  }
  if (!state.authSdk || !state.firebaseAuth) {
    setStatus("Firebase is still loading. Try again in a moment.", "error");
    return;
  }

  setBusy(true);
  setStatus("", "");
  try {
    const provider = new state.authSdk.GoogleAuthProvider();
    await state.authSdk.signInWithPopup(state.firebaseAuth, provider);
    state.postAuthNotice = null;
  } catch (error) {
    if (error && error.code === "auth/popup-blocked") {
      try {
        await state.authSdk.signInWithRedirect(state.firebaseAuth, new state.authSdk.GoogleAuthProvider());
        return;
      } catch (redirectError) {
        setStatus(friendlyError(redirectError), "error");
        return;
      }
    }
    setStatus(friendlyError(error), "error");
  } finally {
    setBusy(false);
    resetTurnstile();
  }
}

async function handleSignOut() {
  if (state.busy) return;
  setBusy(true);
  setAccountStatus("", "");
  try {
    if (state.authSdk && state.firebaseAuth) {
      await state.authSdk.signOut(state.firebaseAuth).catch(() => {});
    }
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    state.firebaseUser = null;
    state.workosUser = null;
    state.currentAccount = null;
    renderAuth();
    resetTurnstile();
    setStatus("Signed out.", "info");
  } finally {
    setBusy(false);
  }
}

async function handleResend() {
  if (state.busy || !state.firebaseUser) return;
  if (!state.authSdk) return;
  setBusy(true);
  setAccountStatus("", "");
  try {
    await state.authSdk.sendEmailVerification(state.firebaseUser);
    setAccountStatus("Verification email sent. Check your inbox.", "success");
  } catch (error) {
    setAccountStatus(friendlyError(error), "error");
  } finally {
    setBusy(false);
  }
}

async function handleForgotPassword() {
  if (state.busy) return;
  if (!firebaseReady) {
    setStatus("Firebase isn't configured yet.", "error");
    return;
  }
  const email = String((emailInput && emailInput.value) || "").trim();
  if (!email) {
    setStatus("Enter your email first, then choose Forgot password.", "info");
    emailInput && emailInput.focus();
    return;
  }
  if (!state.authSdk || !state.firebaseAuth) {
    setStatus("Firebase is still loading. Try again in a moment.", "error");
    return;
  }
  setBusy(true);
  setStatus("", "");
  try {
    await state.authSdk.sendPasswordResetEmail(state.firebaseAuth, email);
    setStatus("Password reset email sent. Check your inbox.", "success");
  } catch (error) {
    setStatus(friendlyError(error), "error");
  } finally {
    setBusy(false);
  }
}

function cleanQuery() {
  const next = new URLSearchParams(window.location.search);
  next.delete("error");
  next.delete("signed_in");
  next.delete("setup");
  next.delete("discord");
  const query = next.toString();
  window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
}

function handleQuery() {
  const error = params.get("error");
  const signedIn = params.get("signed_in") === "1";
  const discord = params.get("discord");
  const errorCopy = {
    workos: "WorkOS sign-in couldn't be completed. Try again or contact your administrator.",
    state: "The sign-in link expired. Please start again.",
    not_configured: "WorkOS SSO isn't configured yet.",
    method: "That sign-in method isn't available.",
    signin: "Sign in first, then connect Discord.",
    turnstile: "The quick check couldn't be verified. Try again."
  };

  if (error) {
    const message = errorCopy[error] || "Sign-in couldn't be completed. Try again.";
    if (state.currentAccount) setAccountStatus(message, "error");
    else setStatus(message, "error");
  }

  if (signedIn) {
    if (state.currentAccount) setAccountStatus("Signed in with WorkOS.", "success");
    else setStatus("Sign-in completed, but the session wasn't found. Try again.", "error");
  }

  if (discord) {
    const copy = {
      connected: "Discord connected — Tier 1 unlocked.",
      disconnected: "Discord disconnected.",
      not_configured: "Discord connect isn't configured yet.",
      error: "Discord couldn't be connected. Try again."
    };
    const tone = discord === "connected" ? "success" : discord === "disconnected" ? "info" : "error";
    if (state.currentAccount) setAccountStatus(copy[discord] || "", tone);
    else setStatus(copy[discord] || "", tone);
  }

  if (error || signedIn || discord) cleanQuery();
}

function wireEvents() {
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setTab(tab.getAttribute("data-auth-tab")));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const index = tabs.indexOf(tab);
      const next = tabs[(index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      setTab(next.getAttribute("data-auth-tab"));
      next.focus();
    });
  });

  if (form) form.addEventListener("submit", handleEmailSubmit);
  if (googleButton) googleButton.addEventListener("click", handleGoogleSignIn);
  if (modeButton) {
    modeButton.addEventListener("click", () => {
      updateMode(state.mode === "signup" ? "signin" : "signup");
      if (state.mode === "signup") nameInput && nameInput.focus();
      else emailInput && emailInput.focus();
    });
  }
  if (forgotButton) forgotButton.addEventListener("click", handleForgotPassword);
  if (signoutButton) signoutButton.addEventListener("click", handleSignOut);
  if (resendButton) resendButton.addEventListener("click", handleResend);

  adminStatusButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setAdminUI(button.getAttribute("data-admin-status"), (adminMessage && adminMessage.value) || "");
      setAdminSaved("", false);
    });
  });
  if (adminSave) adminSave.addEventListener("click", handleAdminSave);
  if (adminMessage) {
    adminMessage.addEventListener("input", () => setAdminSaved("", false));
  }

  if (ssoLink) {
    ssoLink.addEventListener("click", (event) => {
      if (!workosClientId) {
        event.preventDefault();
        setStatus("WorkOS SSO isn't configured yet.", "info");
      }
    });
  }
}

async function init() {
  if (nameInput) nameInput.value = "";
  wireEvents();
  updateMode("signin");
  updateControls();
  renderSetup();

  loadTurnstile();
  loadFirebase();

  const workosUser = await loadWorkosSession(params.has("signed_in"));
  state.workosUser = workosUser;
  renderAuth();
  handleQuery();
  updateControls();
}

init();
