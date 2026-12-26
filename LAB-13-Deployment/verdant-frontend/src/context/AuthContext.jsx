import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { services } from "../services/serviceRegistry.js";
import {
  clearAccessToken,
  getSessionGeneration,
  restoreAccessToken,
  setAccessToken,
  subscribeSession,
} from "../services/authToken.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [status, setStatus] = useState(() =>
    restoreAccessToken() ? "initializing" : "anonymous",
  );
  const [user, setUser] = useState(null);
  const [sessionGeneration, setSessionGeneration] = useState(0);

  useEffect(() => {
    let active = true;
    const token = restoreAccessToken();
    if (token) {
      services.users
        .me()
        .then((account) => {
          if (!active) return;
          setUser(account);
          setStatus("authenticated");
          setSessionGeneration(getSessionGeneration());
        })
        .catch(() => {
          if (!active) return;
          clearAccessToken();
          setUser(null);
          setStatus("anonymous");
        });
    }
    const unsubscribe = subscribeSession(
      ({ accessToken: current, generation }) => {
        setSessionGeneration(generation);
        if (!current && active) {
          setUser(null);
          setStatus("anonymous");
        }
      },
    );
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const establish = useCallback(async (authResponse) => {
    if (!authResponse?.accessToken)
      throw new Error("The authentication service returned no access token.");
    setAccessToken(authResponse.accessToken);
    setSessionGeneration(getSessionGeneration());
    try {
      const account = await services.users.me();
      setUser(account);
      setStatus("authenticated");
      return account;
    } catch (error) {
      clearAccessToken();
      setUser(null);
      setStatus("anonymous");
      throw error;
    }
  }, []);

  const login = useCallback(
    async (email, password) =>
      establish(await services.auth.login(email, password)),
    [establish],
  );

  const register = useCallback(
    async (fields) => {
      await services.auth.register({
        name: fields.name.trim(),
        email: fields.email.trim(),
        password: fields.password,
      });
      return login(fields.email, fields.password);
    },
    [login],
  );

  const logout = useCallback(async () => {
    let remoteError = null;
    try {
      await services.auth.logout();
    } catch (error) {
      remoteError = error;
    } finally {
      clearAccessToken();
      setUser(null);
      setStatus("anonymous");
      setSessionGeneration(getSessionGeneration());
    }
    return { revoked: !remoteError, error: remoteError };
  }, []);

  const updateProfile = useCallback(async (changes) => {
    const updated = await services.users.updateProfile({ name: changes.name });
    setUser(updated);
    return updated;
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const result = await services.users.changePassword(
      currentPassword,
      newPassword,
    );
    clearAccessToken();
    setUser(null);
    setStatus("anonymous");
    setSessionGeneration(getSessionGeneration());
    return result;
  }, []);

  const loadCurrentUser = useCallback(async () => {
    const account = await services.users.me();
    setUser(account);
    setStatus("authenticated");
    return account;
  }, []);

  const invalidateSession = useCallback(() => {
    clearAccessToken();
    setUser(null);
    setStatus("anonymous");
    setSessionGeneration(getSessionGeneration());
  }, []);

  const value = useMemo(
    () => ({
      status,
      user,
      sessionGeneration,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin",
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      loadCurrentUser,
      invalidateSession,
    }),
    [
      status,
      user,
      sessionGeneration,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      loadCurrentUser,
      invalidateSession,
    ],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
