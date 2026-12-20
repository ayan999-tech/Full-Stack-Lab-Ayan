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
  DEMO_SESSION_KEY,
  removeSessionKey,
  writeSessionJson,
  readSessionJson,
} from "../data/storage.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [status, setStatus] = useState("initializing");
  const [user, setUser] = useState(null);
  useEffect(() => {
    const userId = readSessionJson(DEMO_SESSION_KEY);
    const restored =
      typeof userId === "string" ? services.users.get(userId) : null;
    Promise.resolve(restored).then((account) => {
      setUser(account || null);
      if (!account) removeSessionKey(DEMO_SESSION_KEY);
      setStatus("ready");
    });
  }, []);
  const establish = useCallback((account) => {
    setUser(account);
    setStatus("ready");
    writeSessionJson(DEMO_SESSION_KEY, account.id);
    return account;
  }, []);
  const login = useCallback(
    async (email, password) =>
      establish(await services.auth.login(email, password)),
    [establish],
  );
  const register = useCallback(
    async (fields) => establish(await services.auth.register(fields)),
    [establish],
  );
  const logout = useCallback(() => {
    setUser(null);
    setStatus("ready");
    removeSessionKey(DEMO_SESSION_KEY);
  }, []);
  const updateProfile = useCallback(
    async (changes) => {
      if (!user)
        throw new Error("Sign in to update this demonstration profile.");
      const updated = await services.auth.updateProfile(user.id, changes);
      setUser(updated);
      return updated;
    },
    [user],
  );
  const changePassword = useCallback(
    async (current, next) => {
      if (!user)
        throw new Error("Sign in to change the demonstration password.");
      return services.auth.changePassword(user, current, next);
    },
    [user],
  );
  const value = useMemo(
    () => ({
      status,
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin",
      login,
      register,
      logout,
      updateProfile,
      changePassword,
    }),
    [status, user, login, register, logout, updateProfile, changePassword],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Context hooks stay beside their providers so consumers share one context contract.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
