// FixMate admin website settings. None of these are secrets: Firebase web keys are meant to be
// public, and every admin API call is checked on the server with the signed-in admin's token.
// Fill these in before publishing (see README.md, "Admin website").
window.FIXMATE_ADMIN_CONFIG = {
  // The FixMate server, e.g. "https://api.fixmateworks.com" (no trailing slash).
  apiBaseUrl: "https://api.fixmateworks.com",
  // From Firebase console > Project settings > Your apps > Web app. Same project as the mobile app.
  firebase: {
    // Firebase console > Project settings > General > Your apps > Web app > apiKey ("AIza…").
    apiKey: "",
    authDomain: "fixmate-c56fd.firebaseapp.com",
    projectId: "fixmate-c56fd",
  },
};
