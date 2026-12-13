import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

// Who is signed in to the Console, for the menu and the Console page.
// status: "loading" | "signedOut" | "signedIn"
const AuthContext = createContext({ status: "loading", user: null });

const loadAuth = () => import("../utils/auth");

const storedSessionExists = () => {
  try {
    return [window.localStorage, window.sessionStorage].some((s) =>
      Object.keys(s).some((k) => k.startsWith("CognitoIdentityServiceProvider."))
    );
  } catch (e) {
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, setState] = useState({ status: "loading", user: null });

  const refresh = useCallback(async () => {
    // Visitors who never signed in don't download the sign-in code on public pages.
    if (!storedSessionExists()) {
      setState({ status: "signedOut", user: null });
      return null;
    }
    const auth = await loadAuth();
    const user = await auth.loadUser();
    setState({ status: user ? "signedIn" : "signedOut", user });
    return user;
  }, []);

  const signOut = useCallback(async () => {
    try {
      const auth = await loadAuth();
      await auth.signOut();
    } finally {
      setState({ status: "signedOut", user: null });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <AuthContext.Provider value={{ ...state, refresh, signOut, loadAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
