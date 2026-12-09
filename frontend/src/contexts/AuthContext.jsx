import { createContext, useContext, useState, useEffect } from "react";
import { get, post } from "../services/api";

const AuthContext = createContext(null);
const STORAGE_KEY = "devicenexus_user";

export const useAuth = () => useContext(AuthContext);

const DEFAULT_DEMO_USER = {
  id: "USR-001",
  name: "Alex Morgan",
  role: "Service Manager",
  email: "alex.morgan@devicenexus.io",
  phone: "9876543210",
  department: "Technical Operations",
  isLoggedIn: true,
};

function loadSavedSession() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    return parsed?.isLoggedIn && parsed?.email ? parsed : null;
  } catch (err) {
    console.warn("Could not load user from localStorage:", err);
    return null;
  }
}

// Never store or expose user passwords in React state or localStorage.
function sanitizeUser(record) {
  const safeUser = { ...record };
  delete safeUser.password;
  return { ...safeUser, isLoggedIn: true };
}

function formatServerError(err, knownMessage) {
  if (err.status || err.message === knownMessage) {
    return err;
  }
  return new Error(
    "Unable to reach the authentication server. Make sure 'npm run server' is running on port 3001.",
    { cause: err }
  );
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(loadSavedSession);
  const [loading, setLoading] = useState(false);

  // Keep localStorage synced so the user stays signed in after page refresh.
  useEffect(() => {
    try {
      if (user?.isLoggedIn) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (err) {
      console.warn("Could not sync user session to localStorage:", err);
    }
  }, [user]);

  const updateProfile = (profileData = {}) => {
    const base = user || DEFAULT_DEMO_USER;
    const updatedUser = {
      ...base,
      name: profileData.name?.trim() || "Service Executive",
      role: profileData.role || "Service Executive",
      email: profileData.email?.trim() || "user@devicenexus.io",
      phone: profileData.phone || base.phone,
      department: profileData.department || base.department,
      isLoggedIn: true,
    };
    setUser(updatedUser);
    return updatedUser;
  };

  // Supports login(email, password) against JSON Server, or profile updates from Profile/LoginModal.
  const login = async (emailOrProfile, passwordArg) => {
    const hasCredentials =
      typeof emailOrProfile === "string" ||
      (emailOrProfile && typeof emailOrProfile === "object" && "password" in emailOrProfile);

    if (!hasCredentials) {
      return updateProfile(emailOrProfile);
    }

    const email = (
      typeof emailOrProfile === "string" ? emailOrProfile : emailOrProfile.email
    )
      ?.trim()
      .toLowerCase();
    const password =
      typeof emailOrProfile === "string" ? passwordArg : emailOrProfile.password;

    if (!email || !password) {
      throw new Error("Email and password are required.");
    }

    setLoading(true);
    try {
      const users = await get(`/users?email=${encodeURIComponent(email)}`);
      const matched = Array.isArray(users)
        ? users.find(
            (entry) =>
              entry.email?.toLowerCase() === email && entry.password === password
          )
        : null;

      if (!matched) {
        throw new Error("Invalid email or password.");
      }

      const sessionUser = sanitizeUser(matched);
      setUser(sessionUser);
      return sessionUser;
    } catch (err) {
      throw formatServerError(err, "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  // Creates a new user in JSON Server (/users) and logs them in right away.
  const register = async ({ name, role, email, password }) => {
    const cleanEmail = email?.trim().toLowerCase();
    const cleanName = name?.trim();

    if (!cleanName || !cleanEmail || !password) {
      throw new Error("Name, email, and password are required.");
    }

    setLoading(true);
    try {
      const existing = await get(`/users?email=${encodeURIComponent(cleanEmail)}`);
      const emailTaken =
        Array.isArray(existing) &&
        existing.some((entry) => entry.email?.toLowerCase() === cleanEmail);

      if (emailTaken) {
        throw new Error("An account with this email already exists.");
      }

      const created = await post("/users", {
        name: cleanName,
        role: role || "Service Executive",
        email: cleanEmail,
        password,
        phone: "",
        department: "Service Operations",
      });

      const sessionUser = sanitizeUser(created);
      setUser(sessionUser);
      return sessionUser;
    } catch (err) {
      throw formatServerError(err, "An account with this email already exists.");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => setUser(null);

  const resetDemoUser = () => setUser(DEFAULT_DEMO_USER);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user?.isLoggedIn),
        login,
        register,
        updateProfile,
        logout,
        resetDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
