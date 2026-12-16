// FixMate admin website settings. None of these are secrets: Firebase web keys are meant to be
// public, and every admin API call is checked on the server with the signed-in admin's token.
// Fill these in before publishing (see README.md, "Admin website").
window.FIXMATE_ADMIN_CONFIG = {
  // The FixMate server, e.g. "https://api.fixmateworks.com" (no trailing slash).
  apiBaseUrl: "",
  // From Firebase console > Project settings > Your apps > Web app. Same project as the mobile app.
  firebase: {
    apiKey: "",
    authDomain: "",   // e.g. "your-project.firebaseapp.com"
    projectId: "",
  },
};
