const AUTH_ERRORS: Record<string, string> = {
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/missing-password": "Enter your password.",
  "auth/invalid-credential": "That email and password don't match. Try again.",
  "auth/wrong-password": "That email and password don't match. Try again.",
  "auth/user-not-found": "That email and password don't match. Try again.",
  "auth/user-disabled": "This account has been disabled. Contact support.",
  "auth/email-already-in-use": "An account with that email already exists. Sign in instead.",
  "auth/weak-password": "Use at least 8 characters for your password.",
  "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow popups and try again.",
  "auth/popup-closed-by-user": "The Google sign-in window closed before finishing.",
  "auth/cancelled-popup-request": "The Google sign-in was interrupted. Try again.",
  "auth/operation-not-allowed": "That sign-in method isn't enabled for this project yet.",
  "auth/operation-not-supported-in-this-environment":
    "Google sign-in can't open inside this embedded preview. Open the app in a new tab and try again.",
  "auth/web-storage-unsupported":
    "Your browser is blocking the storage Firebase needs. Allow cookies or open the app in a new tab.",
  "auth/unauthorized-domain": "This domain isn't authorized in Firebase Authentication.",
  "auth/network-request-failed": "Network trouble. Check your connection and try again.",
};

export function authErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: unknown }).code ?? "");
    if (AUTH_ERRORS[code]) return AUTH_ERRORS[code];
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Something went wrong. Try again.";
}