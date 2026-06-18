import axios from "axios";
import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { createContext } from "react";

export const AuthContext = createContext();
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const checkAuth = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/user/me", {
        withCredentials: true,
      });
      console.log(response.data);

      setUser(response.data);
    } catch (error) {
     

      setUser(null);
    }
  };
  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, checkAuth ,loading}}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;