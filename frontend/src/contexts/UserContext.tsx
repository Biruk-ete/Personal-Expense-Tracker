import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { UserPreferences } from "../types/user.types";
import { authService } from "../services/auth.service";
import type { AuthUser } from "../services/auth.service";

interface UserContextType {
  user: AuthUser | null;
  updateUser: (updatedUser: AuthUser) => void;
  preferences: UserPreferences;
  updatePreferences: (updatedPreferences: UserPreferences) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
}

export function UserProvider({ children }: UserProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const [preferences, setPreferences] = useState<UserPreferences>({
    currency: "ETB",
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const authenticatedUser = await authService.getProfile();

        setUser(authenticatedUser);
        setPreferences({ currency: authenticatedUser.currency });
        setIsAuthenticated(true);
      } catch {
        localStorage.removeItem("accessToken");
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  function updateUser(updatedUser: AuthUser) {
    setUser(updatedUser);
    setPreferences({ currency: updatedUser.currency });
  }

  function updatePreferences(updatedPreferences: UserPreferences) {
    setPreferences(updatedPreferences);
    setUser((currentUser) =>
      currentUser
        ? { ...currentUser, currency: updatedPreferences.currency }
        : currentUser,
    );
  }

  async function login(email: string, password: string) {
    const response = await authService.login({ email, password });

    localStorage.setItem("accessToken", response.accessToken);
    setUser(response.user);
    setPreferences({ currency: response.user.currency });
    setIsAuthenticated(true);
  }

  function logout() {
    localStorage.removeItem("accessToken");
    setUser(null);
    setPreferences({ currency: "ETB" });
    setIsAuthenticated(false);
  }

  return (
    <UserContext.Provider
      value={{
        user,
        updateUser,
        preferences,
        updatePreferences,
        isAuthenticated,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUser() {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }

  return context;
}
