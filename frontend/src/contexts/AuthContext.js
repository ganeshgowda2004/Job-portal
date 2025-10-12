import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Initialize from localStorage so login persists across refresh
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [role, setRole] = useState(() => localStorage.getItem("role"));
  const [isAuthenticated, setIsAuthenticated] = useState(!!token);

  // Keep `isAuthenticated` in sync with token
  useEffect(() => {
    setIsAuthenticated(!!token);
  }, [token]);

  // Called after successful login
  const login = (tokenValue, roleValue) => {
    localStorage.setItem("token", tokenValue);
    localStorage.setItem("role", roleValue);
    setToken(tokenValue);
    setRole(roleValue);
    setIsAuthenticated(true);
  };

  // Called when user logs out
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken(null);
    setRole(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        role,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
