/**
 * MusiStash Internal Portal Authentication Hook
 * Completely separate from main app authentication
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { internalPortalService, InternalEmployee } from '@/services/internalPortalService';

interface InternalAuthContextType {
  employee: InternalEmployee | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isCEO: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  createEmployee: (email: string, password: string, name: string, role: 'admin' | 'manager' | 'employee', department?: string) => Promise<InternalEmployee | null>;
}

const InternalAuthContext = createContext<InternalAuthContextType | undefined>(undefined);

const STORAGE_KEY = 'musistash_internal_employee';

export const InternalAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [employee, setEmployee] = useState<InternalEmployee | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check for saved employee session
    const savedEmployee = localStorage.getItem(STORAGE_KEY);
    
    if (savedEmployee) {
      try {
        const employeeData = JSON.parse(savedEmployee);
        if (employeeData.id && typeof employeeData.id === 'string') {
          setEmployee(employeeData);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch (error) {
        console.error('Error parsing saved employee:', error);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      const loggedInEmployee = await internalPortalService.login(email, password);
      
      if (loggedInEmployee) {
        setEmployee(loggedInEmployee);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInEmployee));
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Internal login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setEmployee(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const createEmployee = async (
    email: string,
    password: string,
    name: string,
    role: 'admin' | 'manager' | 'employee',
    department?: string
  ): Promise<InternalEmployee | null> => {
    if (!employee) return null;
    
    // Only CEO and admin can create employees
    if (employee.role !== 'ceo' && employee.role !== 'admin') {
      console.error('Unauthorized: Only CEO and admins can create employees');
      return null;
    }

    return await internalPortalService.createEmployee(employee.id, email, password, name, role, department);
  };

  const isCEO = employee?.role === 'ceo';
  const isAdmin = employee?.role === 'admin' || employee?.role === 'ceo';

  return (
    <InternalAuthContext.Provider
      value={{
        employee,
        isAuthenticated: !!employee,
        isLoading,
        isCEO,
        isAdmin,
        login,
        logout,
        createEmployee
      }}
    >
      {children}
    </InternalAuthContext.Provider>
  );
};

export const useInternalAuth = () => {
  const context = useContext(InternalAuthContext);
  
  if (context === undefined) {
    throw new Error('useInternalAuth must be used within an InternalAuthProvider');
  }
  
  return context;
};








