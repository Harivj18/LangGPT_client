import axios from 'axios';
import React, { useState, useEffect, createContext, ReactNode } from 'react';
import { API_ENDPOINTS } from '../../lib/config';
import { ToastContainer, toast } from 'react-toastify';


interface AuthContextType {
    isAuthenticated: boolean;
    setIsAuthenticated: (value: boolean) => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
    isAuthenticated: false,
    setIsAuthenticated: () => {},
    loading: false
});

export { AuthContext };

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    const authUrl = API_ENDPOINTS.AUTH_CHECK();

    useEffect(() => {
        axios
            .get(authUrl, { withCredentials: true })
            .then((res) => {
                console.log('res.data?.status',res.data?.status);
                
                if (res.data?.status?.toUpperCase() === 'SUCCESS') {
                    setIsAuthenticated(true);
                } else {
                    toast.warn('Kindly Login for accessing application !!')
                    setIsAuthenticated(false);
                }
            })
            .catch((err) => {
                console.error('Error while checking Auth Status:', err);
                setIsAuthenticated(false);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    return (
        <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
