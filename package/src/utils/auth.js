// Console sign-in with Amazon Cognito (through the Amplify Auth library).
// This file is only loaded in the browser, and only when it's needed (see
// AuthContext.js), so public pages don't download it.
//
// The user pool id and app client id are public values (they are sent to every
// browser that signs in), set at build time from GitHub secrets.
import { Amplify } from "aws-amplify";
import {
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  confirmSignIn,
  resetPassword,
  confirmResetPassword,
  updatePassword,
  fetchAuthSession,
  fetchUserAttributes,
} from "aws-amplify/auth";
import { cognitoUserPoolsTokenProvider } from "aws-amplify/auth/cognito";
import { defaultStorage, sessionStorage } from "aws-amplify/utils";

const USER_POOL_ID = process.env.GATSBY_COGNITO_USER_POOL_ID;
const CLIENT_ID = process.env.GATSBY_COGNITO_CLIENT_ID;

export const isConfigured = Boolean(USER_POOL_ID && CLIENT_ID);

// "Keep me signed in" keeps the tokens in localStorage (they survive closing the
// browser). Otherwise they live in sessionStorage and end with the tab.
export const hasStoredSession = (storage) => {
  try {
    for (let i = 0; i < storage.length; i += 1) {
      if (storage.key(i)?.startsWith("CognitoIdentityServiceProvider.")) return true;
    }
  } catch (e) {
    // Storage blocked (private mode etc.)
  }
  return false;
};

let configured = false;
const configure = (keepSignedIn) => {
  if (!isConfigured) return false;
  if (!configured) {
    Amplify.configure({
      Auth: { Cognito: { userPoolId: USER_POOL_ID, userPoolClientId: CLIENT_ID, loginWith: { email: true } } },
    });
    configured = true;
  }
  const useSession =
    keepSignedIn === undefined
      ? hasStoredSession(window.sessionStorage) && !hasStoredSession(window.localStorage)
      : !keepSignedIn;
  cognitoUserPoolsTokenProvider.setKeyValueStorage(useSession ? sessionStorage : defaultStorage);
  return true;
};

// The signed-in user, or null.
export const loadUser = async () => {
  if (!configure()) return null;
  try {
    const { tokens } = await fetchAuthSession();
    if (!tokens?.idToken) return null;
    const payload = tokens.idToken.payload;
    let attrs = {};
    try {
      attrs = await fetchUserAttributes();
    } catch (e) {
      // Fall back to the token's claims.
    }
    const email = attrs.email || payload.email || "";
    const name = attrs.given_name || attrs.name || payload.given_name || email.split("@")[0];
    return { email, name, groups: payload["cognito:groups"] || [] };
  } catch (e) {
    return null;
  }
};

// Returns "done", "newPassword" (invited user setting a password for the first
// time) or "resetPassword" (an admin asked for a reset).
const stepOf = ({ isSignedIn, nextStep }) => {
  if (isSignedIn || nextStep?.signInStep === "DONE") return "done";
  if (nextStep?.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") return "newPassword";
  if (nextStep?.signInStep === "RESET_PASSWORD") return "resetPassword";
  throw new Error("This account needs a sign-in step the Console doesn't support yet. Please contact us.");
};

export const signIn = async (email, password, keepSignedIn) => {
  configure(keepSignedIn);
  try {
    // Clear a half-finished earlier attempt.
    await amplifySignOut();
  } catch (e) {
    // nothing to clear
  }
  return stepOf(await amplifySignIn({ username: email.trim(), password }));
};

export const setNewPassword = async (newPassword) =>
  stepOf(await confirmSignIn({ challengeResponse: newPassword }));

export const sendResetCode = async (email) => {
  configure();
  await resetPassword({ username: email.trim() });
};

export const confirmNewPassword = async (email, code, newPassword) => {
  configure();
  await confirmResetPassword({ username: email.trim(), confirmationCode: code.trim(), newPassword });
};

// Signed-in user changing their own password (Account page).
export const changePassword = async (oldPassword, newPassword) => {
  configure();
  await updatePassword({ oldPassword, newPassword });
};

// Product data for the Console dashboards, from the Console API (see
// infra/console-api.yaml). The API checks the sign-in token and the user's plan
// on every request, and only returns their own company's data.
const API_URL = (process.env.GATSBY_CONSOLE_API_URL || "").replace(/\/$/, "");
export const hasDataApi = Boolean(API_URL);

export const fetchDashboard = async (productKey) => {
  if (!API_URL || !configure()) return { empty: true };
  const { tokens } = await fetchAuthSession();
  const token = tokens?.idToken?.toString();
  if (!token) return { empty: true };
  const res = await fetch(`${API_URL}/products/${encodeURIComponent(productKey)}/dashboard`, {
    headers: { Authorization: token },
  });
  if (!res.ok) throw new Error(`Console API ${res.status}`);
  return res.json();
};

export const signOut = async () => {
  configure();
  await amplifySignOut();
};

// Plain-language versions of Cognito's error messages.
export const friendlyError = (err) => {
  switch (err?.name) {
    case "NotAuthorizedException":
      return /expired|temporary/i.test(err.message)
        ? "Your invitation has expired. Contact us and we'll send a new one."
        : "That email and password don't match. Try again, or reset your password.";
    case "UserNotFoundException":
      return "That email and password don't match. Try again, or reset your password.";
    case "PasswordResetRequiredException":
      return "You need to set a new password. Use \"Forgot password?\" below.";
    case "CodeMismatchException":
      return "That code isn't right. Check the email and try again.";
    case "ExpiredCodeException":
      return "That code has expired. Ask for a new one.";
    case "InvalidPasswordException":
      return "Passwords need at least 8 characters, with an upper-case letter, a lower-case letter and a number.";
    case "LimitExceededException":
    case "TooManyRequestsException":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "EmptySignInUsername":
    case "EmptySignInPassword":
      return "Enter your email and password.";
    default:
      return err?.message || "Something went wrong. Please try again.";
  }
};
