import { createContext, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";

const backendURL = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = backendURL;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [authUser, setAuthUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]); // ✅ renamed
  const [socket, setSocket] = useState(null);
  const navigate = useNavigate();

  // check if user is authenticated
  const checkAuth = async () => {
    try {
      if (!token) return; // no token, skip
      axios.defaults.headers.common["token"] = token; // ensure header is set
      const { data } = await axios.get("/api/auth/check");

      if (data.success) {
        setAuthUser(data.user);
        connectSocket(data.user);
      } else {
        logout();
      }
    } catch (err) {
      console.error("Auth check error:", err);
      logout(); // clear if invalid token
    }
  };

  // login function
  const login = async (state, credentials) => {
    try {
      const { data } = await axios.post(`/api/auth/${state}`, credentials);

      if (data.success) {
        setAuthUser(data.userData);
        connectSocket(data.userData);
        axios.defaults.headers.common["token"] = data.token;
        setToken(data.token);
        localStorage.setItem("token", data.token);
        toast.success(data.message);
        navigate("/home");
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      console.error("Login error:", err);
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  // logout
  const logout = async () => {
    localStorage.removeItem("token");
    setToken(null);
    setAuthUser(null);
    setOnlineUsers([]);
    axios.defaults.headers.common["token"] = null;
    toast.success("Logged out successfully");
    if (socket) {
      socket.disconnect();
    }
  };

  // update profile
  const updateProfile = async (body) => {
    try {
      const { data } = await axios.put("/api/auth/update-profile", body);
      if (data.success) {
        setAuthUser(data.user);
        toast.success(data.message);
        return { success: true, message: data.message };
      } else {
        toast.error(data.message);
        return { success: false, message: data.message };
      }
    } catch (err) {
      console.error("Update profile error:", err);
      const errorMessage =
        err.response?.data?.message || err.message || "Update failed";
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  const connectSocket = (userData) => {
    if (!userData || socket) return;

    const newSocket = io(backendURL, {
      query: { userId: userData._id },
    });
    setSocket(newSocket);

    newSocket.on("getOnlineUsers", (userIds) => {
      setOnlineUsers(userIds); // ✅ works now
    });
  };

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["token"] = token;
    }
    checkAuth();
  }, []);

  const value = {
    axios,
    authUser,
    onlineUsers, // ✅ provide correct name
    socket,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
