
import { createContext, useContext, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem("token");

    if (!savedToken) return null;

    try {
      const decoded = jwtDecode(savedToken);

      if (decoded.exp * 1000 < Date.now()) {
        localStorage.removeItem("token");
        return null;
      }

      return {
        id: decoded.id,
        role: decoded.role,
      };
    } catch {
      localStorage.removeItem("token");
      return null;
    }
  });

  const login = (newToken) => {
    const decoded = jwtDecode(newToken);

    if (decoded.exp * 1000 < Date.now()) {
      throw new Error("Login token has expired");
    }

    localStorage.setItem("token", newToken);
    setToken(newToken);

    setUser({
      id: decoded.id,
      role: decoded.role,
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        logout,
        isAdmin: user?.role === "admin",
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
