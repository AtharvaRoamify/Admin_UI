import React, { createContext, useContext, useState, useEffect } from "react";

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  [k: string]: any;
};

type UserInfo = {
  id?: string;
  username?: string;
  name?: string;
  email?: string;
  avatar?: string;
};

type AuthContextType = {
  tokens: TokenResponse | null;
  user: UserInfo | null;
  login: (tokens: TokenResponse) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function decodeJwt<T = any>(token: string): T | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("Failed to decode JWT", e);
    return null;
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [tokens, setTokens] = useState<TokenResponse | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    const access_token = localStorage.getItem("access_token");
    const refresh_token = localStorage.getItem("refresh_token");
    if (access_token) {
      const claims = decodeJwt<any>(access_token);
      if (claims) {
        setUser({
          id: claims.sub,
          username: claims.preferred_username || claims.name,
          name: claims.name || claims.preferred_username,
          email: claims.email,
          avatar: claims.picture,
        });
      }
      setTokens({ access_token, refresh_token: refresh_token || undefined });
    }
  }, []);

  const login = (newTokens: TokenResponse) => {
    setTokens(newTokens);

    // Store access token
    if (newTokens.access_token) {
      localStorage.setItem("access_token", newTokens.access_token);
      const claims = decodeJwt<any>(newTokens.access_token);
      if (claims) {
        setUser({
          id: claims.sub,
          username: claims.preferred_username || claims.name,
          name: claims.name || claims.preferred_username,
          email: claims.email,
          avatar: claims.picture,
        });
      }
    }
    console.log("New tokens received:", newTokens);
    // Store refresh token
    if (newTokens.refresh_token) {
      localStorage.setItem("refresh_token", newTokens.refresh_token);
    }

    // Store realm name if present in the response we will need it while making api called
    if (newTokens.realm) {
      localStorage.setItem("realm", newTokens.realm);
    }

    // Store username if present in the response
    if (newTokens.user) {
      localStorage.setItem("username", newTokens.user);
    }
  };

  const logout = () => {
    setTokens(null);
    setUser(null);
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  };

  return (
    <AuthContext.Provider value={{ tokens, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
