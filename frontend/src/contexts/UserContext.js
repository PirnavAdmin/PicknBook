/* eslint-disable */
import React, { createContext, useCallback, useEffect, useState } from 'react';
import { subscribeAuthSession } from '../services/authSession';

export const UserContext = createContext();

const EMPTY_PROFILE = {
  firstName: '',
  lastName: '',
  email: '',
  mobile: '',
  profileImage: null,
  location: ''
};

function readStoredUserProfile() {
  if (typeof window === "undefined") {
    return EMPTY_PROFILE;
  }

  try {
    const raw = window.localStorage.getItem("user") || window.sessionStorage.getItem("user");
    if (!raw || raw === "null" || raw === "undefined") {
      return EMPTY_PROFILE;
    }
    const storedUser = JSON.parse(raw);
    return storedUser && typeof storedUser === "object"
      ? { ...EMPTY_PROFILE, ...storedUser }
      : EMPTY_PROFILE;
  } catch {
    return EMPTY_PROFILE;
  }
}

export const UserProvider = ({ children }) => {
  const [userData, setUserData] = useState(readStoredUserProfile);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const syncFromStorage = () => {
      setUserData(readStoredUserProfile());
    };

    const unsubscribeAuth = subscribeAuthSession(syncFromStorage);
    window.addEventListener("storage", syncFromStorage);
    return () => {
      unsubscribeAuth();
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  const updateUserData = useCallback((newData) => {
    setUserData(prev => {
      const nextUserData = { ...prev, ...newData };

      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem("user", JSON.stringify(nextUserData));
          window.sessionStorage.setItem("user", JSON.stringify(nextUserData));
        } catch {
          // Ignore storage failures and keep the in-memory profile updated.
        }
      }

      return nextUserData;
    });
  }, []);

  return (
    <UserContext.Provider value={{ userData, updateUserData }}>
      {children}
    </UserContext.Provider>
  );
};
