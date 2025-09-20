import { Routes, Route } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import Login from "./auth/Pages/Login";
import Layout from "./components/layout";
import UserList from "./modules/Users/Pages/list";
import UserView from "./modules/Users/Pages/view";
import { useAuth } from "./auth/store/authContext";

type KeycloakClaims = {
  name?: string;
  email?: string;
  preferred_username?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  [k: string]: any;
};

type UserInfo = {
  name?: string;
  email?: string;
  avatar?: string;
};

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

function App() {
  const { tokens, logout } = useAuth();

  // Only set userInfo if we actually have a token
  let userInfo: UserInfo | undefined = undefined;

  if (tokens?.access_token) {
    const claims = decodeJwt<KeycloakClaims>(tokens.access_token);
    if (claims) {
      userInfo = {
        name: claims.name || claims.preferred_username || "Admin User",
        email: claims.email || "admin@example.com",
        avatar: claims.picture,
      };
    }
  }

  if (!tokens) {
    return <Login />;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={<Layout onLogout={logout} userInfo={userInfo} />}
      >
        <Route path="users" element={<UserList />} />
        <Route path="users/:mode" element={<UserView />} />
        <Route path="users/:id/:mode" element={<UserView />} />
        <Route index element={<div>Dashboard Home</div>} />
      </Route>
    </Routes>
  );
}

export default App;
  