// FixMate admin website settings. None of these are secrets: Firebase web keys are meant to be
// public, and every admin API call is checked on the server with the signed-in admin's token.
// Each server has its own Firebase project, so admins pick the server on the sign-in page.
window.FIXMATE_ADMIN_CONFIG = {
  defaultEnv: "production",
  environments: {
    production: {
      label: "Live (production)",
      // The FixMate server (no trailing slash).
      apiBaseUrl: "https://api.fixmateworks.com",
      firebase: {
        apiKey: "AIzaSyDS5hXeM2aXcNaCKSoX2d420TowOo72WvE",
        authDomain: "fixmate-c56fd.firebaseapp.com",
        projectId: "fixmate-c56fd",
      },
    },
    staging: {
      label: "Staging (testing)",
      apiBaseUrl: "https://fixmate-api-1hm1.onrender.com",
      firebase: {
        apiKey: "AIzaSyBvjeLyLpN5xjNFeYOitr8fhnZXFy7Q7Yg",
        authDomain: "fixmate-staging.firebaseapp.com",
        projectId: "fixmate-staging",
      },
    },
  },
};
