import { createContext, useContext, useState } from 'react';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  const login = ({ customer: customerData, token: authToken, role: userRole }) => {
    setCustomer(customerData);
    setToken(authToken);
    setRole(userRole);
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
