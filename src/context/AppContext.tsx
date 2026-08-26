/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from "react";
import toast from "react-hot-toast";

interface UserType {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    role: "user" | "admin" | "owner";
    password?: string;
}

interface AppContextType {
    user: UserType | null;
    token: string | null;
    loading: boolean;
    isAuthenticated: boolean;
    isAuthModalOpen: boolean;
    setAuthModalOpen: (open: boolean) => void;
    login: (email: string, password: string) => Promise<boolean>;
    register: (name: string, email: string, password: string, phone?: string, role?: string) => Promise<boolean>;
    logout: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

interface Props {
    children: React.ReactNode;
}

// Helper to get users from localStorage
const getUsers = (): UserType[] => {
    const users = localStorage.getItem("mock_users");
    return users ? JSON.parse(users) : [];
};

const saveUsers = (users: UserType[]) => {
    localStorage.setItem("mock_users", JSON.stringify(users));
};

export const AppContextProvider = ({ children }: Props) => {
    const [user, setUser] = useState<UserType | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
    const [loading, setLoading] = useState<boolean>(true);
    const [isAuthModalOpen, setAuthModalOpen] = useState<boolean>(false);

    const login = async (email: string, password: string): Promise<boolean> => {
        const users = getUsers();
        const foundUser = users.find(u => u.email === email && u.password === password);
        
        if (foundUser) {
            const newToken = `mock_token_${foundUser._id}`;
            setToken(newToken);
            setUser(foundUser);
            localStorage.setItem("token", newToken);
            toast.success("Logged in successfully!");
            return true;
        } else {
            toast.error("Invalid email or password");
            return false;
        }
    };

    const register = async (name: string, email: string, password: string, phone?: string, role?: string): Promise<boolean> => {
        const users = getUsers();
        
        if (users.some(u => u.email === email)) {
            toast.error("Email is already registered");
            return false;
        }
        
        const newUser: UserType = {
            _id: Math.random().toString(36).substring(2, 15),
            name,
            email,
            password,
            phone,
            role: (role as any) || "user"
        };
        
        users.push(newUser);
        saveUsers(users);
        
        const newToken = `mock_token_${newUser._id}`;
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem("token", newToken);
        toast.success("Account created successfully!");
        return true;
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
        window.location.href = "/";
    };

    useEffect(() => {
        const loadUser = async () => {
            if (token && token.startsWith("mock_token_")) {
                const userId = token.replace("mock_token_", "");
                const users = getUsers();
                const foundUser = users.find(u => u._id === userId);
                if (foundUser) {
                    setUser(foundUser);
                } else {
                    localStorage.removeItem("token");
                    setToken(null);
                }
            } else if (token) {
                // If it's the old dummyUser token or some other token, just clear it
                localStorage.removeItem("token");
                setToken(null);
            }
            setLoading(false);
        };
        loadUser();
    }, [token]);

    const value: AppContextType = {
        user,
        token,
        loading,
        isAuthenticated: !!user,
        isAuthModalOpen,
        setAuthModalOpen,
        login,
        register,
        logout,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error("useAppContext must be used within AppContextProvider");
    }
    return context;
};
