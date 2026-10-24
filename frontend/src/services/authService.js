import { request } from "./api";

export const authService = {
  login: async (email, password) => {
    const data = await request("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (data.success) {
      localStorage.setItem("userEmail", data.email);
      localStorage.setItem("userRole", data.role);
    }
    return data;
  },

  register: async (email, password, role) => {
    return await request("/register", {
      method: "POST",
      body: JSON.stringify({ email, password, role }),
    });
  },

  logout: () => {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
  },

  getCurrentUser: () => {
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole");
    return email ? { email, role } : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem("userEmail");
  }
};

export default authService;
