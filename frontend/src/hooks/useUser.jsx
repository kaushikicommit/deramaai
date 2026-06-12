import { createContext, useContext, useState } from 'react';

// ── Step 1: Create a context ───────────────────────────────────
// Think of context like a shared box that any component can
// reach into and grab the user from
const UserContext = createContext(null);

// ── Step 2: Create the Provider ────────────────────────────────
// This wraps the whole app and provides the user to everyone
export function UserProvider({ children }) {

  // When the app loads, check if a user was saved before
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('dermaai_user');
      return stored ? JSON.parse(stored) : null;
    } catch { 
      return null; 
    }
  });

  // Save user to state AND localStorage
  const saveUser = (userData) => {
  // MongoDB uses _id — make sure it is always available
  const normalised = { ...userData, id: userData._id || userData.id };
  setUser(normalised);
  localStorage.setItem('dermaai_user', JSON.stringify(normalised));
};

  // Remove user from state AND localStorage
  const clearUser = () => {
    setUser(null);
    localStorage.removeItem('dermaai_user');
  };

  return (
    <UserContext.Provider value={{ user, saveUser, clearUser }}>
      {children}
    </UserContext.Provider>
  );
}

// ── Step 3: Create the hook ────────────────────────────────────
// Any page can call useUser() to get the user, saveUser, clearUser
export const useUser = () => useContext(UserContext);