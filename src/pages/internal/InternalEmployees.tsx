/**
 * MusiStash Internal Employee Management
 * CEO/Admin can create and manage employee accounts
 * Employees set their own password on first login
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, InternalEmployee } from '@/services/internalPortalService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Shield, 
  Plus, 
  Edit2, 
  Trash2, 
  Crown,
  UserPlus,
  Mail,
  Key,
  Building2,
  AlertTriangle,
  Clock,
  CheckCircle,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const roles = ['admin', 'manager', 'employee'];
const departments = ['Executive', 'Core Development', 'Marketing & Growth', 'Onboarding', 'Operations', 'Other'];

const InternalEmployees = () => {
  const { employee: currentEmployee, isAuthenticated, isLoading: authLoading, isCEO, isAdmin } = useInternalAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<InternalEmployee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'employee',
    department: ''
  });
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
    if (!authLoading && isAuthenticated && !isAdmin) {
      navigate('/internal/dashboard');
      toast.error('Access denied. Admin privileges required.');
    }
  }, [isAuthenticated, authLoading, isAdmin, navigate]);

  useEffect(() => {
    if (isAdmin) {
      loadEmployees();
    }
  }, [isAdmin]);

  const loadEmployees = async () => {
    try {
      const data = await internalPortalService.getEmployees();
      setEmployees(data);
    } catch (error) {
      console.error('Error loading employees:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setFormData({
      email: '',
      name: '',
      role: 'employee',
      department: ''
    });
    setErrors([]);
    setDialogOpen(true);
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];
    
    if (!formData.email || !formData.email.includes('@')) {
      newErrors.push('Valid email is required');
    }
    if (!formData.name || formData.name.length < 2) {
      newErrors.push('Name is required');
    }

    // Check if email already exists
    const emailExists = employees.some(e => e.email.toLowerCase() === formData.email.toLowerCase());
    if (emailExists) {
      newErrors.push('An employee with this email already exists');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    if (!currentEmployee) return;

    setIsSubmitting(true);
    
    try {
      // Create employee with 'pending' as password placeholder
      // Employee will set their own password on first login
      const newEmployee = await internalPortalService.createEmployee(
        currentEmployee.id,
        formData.email,
        'pending', // Placeholder - employee will set their own password
        formData.name,
        formData.role as 'admin' | 'manager' | 'employee',
        formData.department
      );
      
      if (newEmployee) {
        toast.success(
          <div>
            <p className="font-medium">✅ Employee created!</p>
            <p className="text-sm text-gray-300 mt-1">
              {formData.name} can now log in with {formData.email} and set their password.
            </p>
          </div>
        );
        setDialogOpen(false);
        loadEmployees();
      } else {
        toast.error('Failed to create employee');
      }
    } catch (error) {
      toast.error('Failed to create employee');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to deactivate ${name}'s account?`)) return;
    
    try {
      const success = await internalPortalService.deleteEmployee(id);
      if (success) {
        toast.success('Employee deactivated');
        loadEmployees();
      }
    } catch (error) {
      toast.error('Failed to deactivate employee');
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ceo': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'admin': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'manager': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'employee': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ceo': return Crown;
      case 'admin': return Shield;
      default: return Building2;
    }
  };

  if (authLoading || !isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <InternalLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Shield className="w-8 h-8 text-purple-400" />
              Employee Management
            </h1>
            <p className="text-gray-400 mt-1">
              Create and manage internal portal accounts
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={handleOpenDialog}
                className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Add Employee
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-md">
              <DialogHeader>
                <DialogTitle className="text-white flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-purple-400" />
                  Add New Employee
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  Add a team member to the internal portal
                </DialogDescription>
              </DialogHeader>
              
              {errors.length > 0 && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                  {errors.map((error, idx) => (
                    <p key={idx} className="text-red-400 text-sm flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      {error}
                    </p>
                  ))}
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-gray-300 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-cyan-400" />
                    Email Address *
                  </Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="employee@example.com"
                    required
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-gray-300">Full Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Doe"
                    required
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Role</Label>
                    <Select value={formData.role} onValueChange={(v) => setFormData({ ...formData, role: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {roles.map(role => (
                          <SelectItem key={role} value={role} className="text-white hover:bg-gray-700 capitalize">{role}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Department</Label>
                    <Select value={formData.department} onValueChange={(v) => setFormData({ ...formData, department: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {departments.map(dept => (
                          <SelectItem key={dept} value={dept} className="text-white hover:bg-gray-700">{dept}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Info about password */}
                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-cyan-400 mt-0.5" />
                    <div className="text-sm">
                      <p className="text-cyan-400 font-medium">No password needed!</p>
                      <p className="text-gray-400">The employee will set their own password when they first log in with their email.</p>
                    </div>
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className="bg-purple-500 hover:bg-purple-600">
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Creating...
                      </span>
                    ) : (
                      'Add Employee'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Info Banner */}
        <Card className="bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-cyan-500/10 border-purple-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-purple-400" />
              <div>
                <p className="text-white font-medium">Admin Access Only</p>
                <p className="text-gray-400 text-sm">Only CEO and Admin users can create new employee accounts. Employees set their own passwords on first login.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Total Employees</p>
              <p className="text-2xl font-bold text-white">{employees.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Active</p>
              <p className="text-2xl font-bold text-green-400">{employees.filter(e => e.is_active).length}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Admins</p>
              <p className="text-2xl font-bold text-purple-400">{employees.filter(e => e.role === 'admin' || e.role === 'ceo').length}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Managers</p>
              <p className="text-2xl font-bold text-blue-400">{employees.filter(e => e.role === 'manager').length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Employee List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {employees.map(emp => {
              const RoleIcon = getRoleIcon(emp.role);
              const hasLoggedIn = !!emp.last_login_at;
              
              return (
                <Card key={emp.id} className={cn(
                  "bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all",
                  !emp.is_active && 'opacity-50'
                )}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center text-white font-bold",
                          emp.role === 'ceo' ? 'bg-gradient-to-br from-yellow-500 to-orange-600' :
                          emp.role === 'admin' ? 'bg-gradient-to-br from-purple-500 to-pink-600' :
                          'bg-gradient-to-br from-cyan-500 to-blue-600'
                        )}>
                          {emp.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-white flex items-center gap-2">
                            {emp.name}
                            {emp.role === 'ceo' && <Crown className="w-4 h-4 text-yellow-500" />}
                          </h3>
                          <p className="text-sm text-gray-400">{emp.email}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <Badge variant="outline" className={getRoleColor(emp.role)}>
                        <RoleIcon className="w-3 h-3 mr-1" />
                        {emp.role}
                      </Badge>
                      {emp.department && (
                        <Badge variant="outline" className="bg-gray-700/50 text-gray-300 border-gray-600">
                          {emp.department}
                        </Badge>
                      )}
                      {!emp.is_active && (
                        <Badge variant="outline" className="bg-red-500/20 text-red-400 border-red-500/30">
                          Inactive
                        </Badge>
                      )}
                      {emp.is_active && !hasLoggedIn && (
                        <Badge variant="outline" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                          <Clock className="w-3 h-3 mr-1" />
                          Pending Setup
                        </Badge>
                      )}
                      {emp.is_active && hasLoggedIn && (
                        <Badge variant="outline" className="bg-green-500/20 text-green-400 border-green-500/30">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
                      )}
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      {emp.last_login_at ? (
                        <p>Last login: {new Date(emp.last_login_at).toLocaleDateString()}</p>
                      ) : (
                        <p className="text-yellow-500">Never logged in yet</p>
                      )}
                      <p>Created: {new Date(emp.created_at).toLocaleDateString()}</p>
                    </div>

                    {/* Only show deactivate for non-CEO accounts and if current user is CEO */}
                    {isCEO && emp.role !== 'ceo' && emp.is_active && (
                      <div className="mt-4 pt-4 border-t border-gray-800">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleDeactivate(emp.id, emp.name)}
                          className="w-full h-8 text-xs bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          Deactivate Account
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </InternalLayout>
  );
};

export default InternalEmployees;
