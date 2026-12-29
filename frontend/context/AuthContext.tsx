
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AuthenticationDetails,
  CognitoUser,
  CognitoUserAttribute,
  CognitoUserPool,
  type CognitoUserSession,
  type ICognitoUserPoolData,
} from "amazon-cognito-identity-js";
import { env } from "@/lib/env";
import { api } from "@/lib/api";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  mobileNumber: string | null;
  idToken: string | null;
  requestOtp: (mobileNumber: string, name?: string) => Promise<void>;
  confirmOtp: (code: string) => Promise<void>;
  logout: () => void;
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isCognitoConfigured = Boolean(
  env.cognitoUserPoolId && env.cognitoClientId
);

function getUserPool(): CognitoUserPool {
  const poolData: ICognitoUserPoolData = {
    UserPoolId: env.cognitoUserPoolId,
    ClientId: env.cognitoClientId,
  };

  return new CognitoUserPool(poolData);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(isCognitoConfigured);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileNumber, setMobileNumber] = useState<string | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<CognitoUser | null>(null);

  const applySession = useCallback((session: CognitoUserSession) => {
    const token = session.getIdToken();
    const payload = token.decodePayload() as Record<string, unknown>;
    const groups = (payload["cognito:groups"] as string[] | undefined) ?? [];

    setIsAuthenticated(true);
    setIsAdmin(groups.includes("ADMINS"));
    setMobileNumber((payload.phone_number as string) ?? null);
    setIdToken(token.getJwtToken());
  }, []);

  useEffect(() => {
    if (!isCognitoConfigured) {
      return;
    }

    let cancelled = false;

    const pool = getUserPool();
    const currentUser = pool.getCurrentUser();

    if (!currentUser) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

      return () => {
        cancelled = true;
      };
    }

    currentUser.getSession(
      (err: Error | null, session: CognitoUserSession | null) => {
        if (cancelled) return;

        if (!err && session) {
          applySession(session);
        }

        setIsLoading(false);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [applySession]);

  const requestOtp = useCallback(async (mobile: string) => {
    const pool = getUserPool();

    await new Promise<void>((resolve, reject) => {
      pool.signUp(
        mobile,
        `Tmp-${crypto.randomUUID()}`,
        [
          new CognitoUserAttribute({
            Name: "phone_number",
            Value: mobile,
          }),
        ],
        [],
        (err) => {
          const code =
            (err as { name?: string; code?: string; __type?: string } | null)
              ?.name ??
            (err as { code?: string } | null)?.code ??
            (err as { __type?: string } | null)?.__type;

          if (err && code !== "UsernameExistsException") {
            reject(err);
            return;
          }

          resolve();
        }
      );
    });

    await new Promise<void>((resolve, reject) => {
      const user = new CognitoUser({
        Username: mobile,
        Pool: pool,
      });

      user.setAuthenticationFlowType("CUSTOM_AUTH");

      user.initiateAuth(
        new AuthenticationDetails({
          Username: mobile,
        }),
        {
          onSuccess: () => {
            resolve();
          },
          onFailure: (err: Error) => reject(err),
          customChallenge: () => {
            setPendingUser(user);
            resolve();
          },
        }
      );
    });
  }, []);

  const confirmOtp = useCallback(
    async (code: string) => {
      if (!pendingUser) {
        throw new Error(
          "No OTP request is in progress. Please request a new code."
        );
      }

      await new Promise<void>((resolve, reject) => {
        pendingUser.sendCustomChallengeAnswer(code, {
          onSuccess: (session) => {
            applySession(session);
            setPendingUser(null);
            resolve();
          },
          onFailure: (err: Error) => reject(err),
        });
      });
    },
    [pendingUser, applySession]
  );

  const logout = useCallback(() => {
    const pool = getUserPool();
    const currentUser = pool.getCurrentUser();

    currentUser?.signOut();

    setIsAuthenticated(false);
    setIsAdmin(false);
    setMobileNumber(null);
    setIdToken(null);
    setPendingUser(null);
  }, []);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    const pool = getUserPool();
    const currentUser = pool.getCurrentUser();

    if (!currentUser) return null;

    return new Promise((resolve) => {
      currentUser.getSession(
        (err: Error | null, session: CognitoUserSession | null) => {
          if (err || !session) {
            resolve(null);
            return;
          }

          resolve(session.getIdToken().getJwtToken());
        }
      );
    });
  }, []);

  useEffect(() => {
    api.setTokenGetter(getAccessToken);
  }, [getAccessToken]);

  const value = useMemo<AuthContextType>(
    () => ({
      isAuthenticated,
      isLoading,
      isAdmin,
      mobileNumber,
      idToken,
      requestOtp,
      confirmOtp,
      logout,
      getAccessToken,
    }),
    [
      isAuthenticated,
      isLoading,
      isAdmin,
      mobileNumber,
      idToken,
      requestOtp,
      confirmOtp,
      logout,
      getAccessToken,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
