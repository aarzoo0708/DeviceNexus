import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import {
  FiMail,
  FiLock,
  FiUser,
  FiBriefcase,
  FiEye,
  FiEyeOff,
  FiLogIn,
  FiUserPlus,
  FiAlertCircle,
  FiChevronDown,
} from "react-icons/fi";
import { useAuth } from "../contexts/AuthContext";
import { validateEmail, validateName } from "../utils/validation";

const QUICK_ACCOUNTS = [
  {
    name: "Alex Morgan",
    role: "Service Manager",
    email: "alex.morgan@devicenexus.io",
    password: "demo123",
  },
  {
    name: "Sameer Verma",
    role: "Senior Technician",
    email: "sameer.verma@devicenexus.io",
    password: "demo123",
  },
  {
    name: "Aman Gupta",
    role: "Display Specialist",
    email: "aman.gupta@devicenexus.io",
    password: "demo123",
  },
  {
    name: "Priya Nair",
    role: "Support Executive",
    email: "priya.nair@devicenexus.io",
    password: "demo123",
  },
];

function Login() {
  const { isAuthenticated, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [role, setRole] = useState("Service Executive");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showQuickAccess, setShowQuickAccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState("");

  const redirectTo = location.state?.from?.pathname || "/";

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setAuthError("");
  };

  const validate = () => {
    const errors = {};

    if (mode === "signup") {
      const nameError = validateName(name);
      if (nameError) errors.name = nameError;
    }

    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;

    if (!password.trim()) {
      errors.password = "Password is required.";
    } else if (mode === "signup" && password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (!validate()) return;

    try {
      if (mode === "signup") {
        await register({ name: name.trim(), role, email: email.trim(), password });
      } else {
        await login(email.trim(), password);
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setAuthError(err.message || "Authentication failed. Please try again.");
    }
  };

  const handleQuickFill = (account) => {
    setMode("signin");
    setEmail(account.email);
    setPassword(account.password);
    setFieldErrors({});
    setAuthError("");
  };

  const isSignUp = mode === "signup";
  const submitLabel = loading
    ? isSignUp
      ? "Creating account..."
      : "Signing in..."
    : isSignUp
    ? "Create Account"
    : "Sign In";

  return (
    <div className="min-h-screen bg-background text-text-primary flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-5">
        <div className="panel p-6 sm:p-8 shadow-lg">
          {/* Brand Header */}
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-bold text-xl flex items-center justify-center shadow-md mx-auto mb-3">
              D
            </div>
            <h1 className="text-xl font-bold text-text-primary">
              {isSignUp ? "Create your account" : "Sign in to DeviceNexus"}
            </h1>
            <p className="text-xs text-text-secondary mt-1">
              {isSignUp
                ? "Set up a staff profile to access DeviceNexus CRM."
                : "Welcome back. Enter your credentials to access the workspace."}
            </p>
          </div>

          {/* Mode Toggle */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-background border border-border mb-5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isSignUp}
              onClick={() => switchMode("signin")}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                !isSignUp
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignUp}
              onClick={() => switchMode("signup")}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                isSignUp
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Create Account
            </button>
          </div>

          {authError && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-medium flex items-start gap-2.5"
            >
              <FiAlertCircle className="text-base shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <label htmlFor="login-name" className="field-label">
                    Full Name
                  </label>
                  <div className="relative">
                    <FiUser
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                    />
                    <input
                      id="login-name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearFieldError("name");
                      }}
                      className="form-control pl-10"
                    />
                  </div>
                  {fieldErrors.name && (
                    <p className="text-xs text-red-500 mt-1">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="login-role" className="field-label">
                    Role
                  </label>
                  <div className="relative">
                    <FiBriefcase
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                    />
                    <select
                      id="login-role"
                      name="role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="form-control pl-10 cursor-pointer"
                    >
                      <option value="Service Executive">Service Executive</option>
                      <option value="Service Manager">Service Manager</option>
                      <option value="Senior Technician">Senior Technician</option>
                      <option value="Support Executive">Support Executive</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="login-email" className="field-label">
                Email Address
              </label>
              <div className="relative">
                <FiMail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                />
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  className="form-control pl-10"
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-red-500 mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="field-label">
                Password
              </label>
              <div className="relative">
                <FiLock
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  placeholder={isSignUp ? "Minimum 6 characters" : "Enter your password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError("password");
                  }}
                  className="form-control pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1 cursor-pointer"
                >
                  {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-red-500 mt-1">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              {isSignUp ? <FiUserPlus size={16} /> : <FiLogIn size={16} />}
              {submitLabel}
            </button>
          </form>

          {/* Collapsible Quick Team Access */}
          {!isSignUp && (
            <div className="mt-5 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setShowQuickAccess((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              >
                <span>Quick team sign-in</span>
                <FiChevronDown
                  size={14}
                  className={`transition-transform ${showQuickAccess ? "rotate-180" : ""}`}
                />
              </button>

              {showQuickAccess && (
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {QUICK_ACCOUNTS.map((account) => (
                    <button
                      key={account.email}
                      type="button"
                      onClick={() => handleQuickFill(account)}
                      className="p-2.5 rounded-xl border border-border bg-background hover:bg-surface-hover text-left transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-text-primary truncate">
                        {account.name}
                      </div>
                      <div className="text-[11px] text-text-secondary truncate">
                        {account.role}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
