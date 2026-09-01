import React, { useState, useEffect } from 'react'
import { supabase } from '../integrations/supabase/client'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Input } from '../components/ui/input'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../components/ui/table'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '../components/ui/dropdown-menu'
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from '../components/ui/alert-dialog'
import { 
  Search, 
  MoreHorizontal, 
  Eye, 
  EyeOff, 
  Trash2, 
  User, 
  ArrowLeft
} from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

interface ServiceProvider {
  id: string
  user_id: string
  artist_name: string
  email: string
  bio: string
  location: string
  status: string
  is_verified: boolean
  created_at: string
  user?: {
    name: string
    email: string
  }
}

export default function AdminServiceProviders() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const [serviceProviders, setServiceProviders] = useState<ServiceProvider[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login')
      return
    }

    if (user && user.role !== 'admin') {
      navigate('/dashboard')
      return
    }

    loadServiceProviders()
  }, [user, isAuthenticated, isLoading, navigate])

  const loadServiceProviders = async () => {
    try {
      setLoading(true)
      
      // Get artist profiles that could be service providers
      const { data, error } = await supabase
        .from('artist_profiles')
        .select(`
          id,
          user_id,
          artist_name,
          email,
          bio,
          location,
          status,
          is_verified,
          created_at,
          user:users(name, email)
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error loading service providers:', error)
        return
      }

      setServiceProviders(data || [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleVerification = async (providerId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('artist_profiles')
        .update({ is_verified: !currentStatus })
        .eq('id', providerId)

      if (error) {
        console.error('Error updating verification status:', error)
        return
      }

      // Update local state
      setServiceProviders(prev => 
        prev.map(provider => 
          provider.id === providerId 
            ? { ...provider, is_verified: !currentStatus }
            : provider
        )
      )
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const deleteServiceProvider = async (providerId: string) => {
    try {
      const { error } = await supabase
        .from('artist_profiles')
        .delete()
        .eq('id', providerId)

      if (error) {
        console.error('Error deleting service provider:', error)
        return
      }

      // Remove from local state
      setServiceProviders(prev => 
        prev.filter(provider => provider.id !== providerId)
      )
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const filteredProviders = serviceProviders.filter(provider => {
    const matchesSearch = 
      provider.artist_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.bio?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesType = filterType === 'all' || provider.status === filterType
    
    return matchesSearch && matchesType
  })

  const providerTypes = [
    'all',
    'pending',
    'approved',
    'rejected'
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#0f1216]">
        <Navbar />
        <main className="flex-grow pt-24">
          <div className="container mx-auto p-6">
            <div className="flex items-center justify-center h-64">
              <div className="text-lg text-white">Loading service providers...</div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0f1216]">
      <Navbar />
      <main className="flex-grow pt-24">
        <div className="container mx-auto p-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              onClick={() => navigate('/admin')}
              className="text-gray-400 hover:text-white"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Admin
            </Button>
          </div>
          
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white">Service Providers Management</h1>
              <p className="text-gray-400">
                Manage all service provider profiles on the platform
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-400">
                {serviceProviders.length}
              </div>
              <div className="text-sm text-gray-400">Total Providers</div>
            </div>
          </div>

          {/* Filters */}
          <Card className="mb-6 bg-gray-900/50 border-gray-700">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search by name, business, or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-gray-800 border-gray-600 text-white placeholder:text-gray-400"
                    />
                  </div>
                </div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-3 py-2 border border-gray-600 rounded-md bg-gray-800 text-white"
                >
                  {providerTypes.map(type => (
                    <option key={type} value={type}>
                      {type === 'all' ? 'All Statuses' : type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Service Providers Table */}
          <Card className="bg-gray-900/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Service Providers ({filteredProviders.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700">
                    <TableHead className="text-gray-300">Artist</TableHead>
                    <TableHead className="text-gray-300">Status</TableHead>
                    <TableHead className="text-gray-300">Contact</TableHead>
                    <TableHead className="text-gray-300">Verification</TableHead>
                    <TableHead className="text-gray-300">Created</TableHead>
                    <TableHead className="text-right text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProviders.map((provider) => (
                    <TableRow key={provider.id} className="border-gray-700 hover:bg-gray-800/50">
                      <TableCell>
                        <div>
                          <div className="font-medium text-white">{provider.artist_name}</div>
                          <div className="text-sm text-gray-400">
                            {provider.bio}
                          </div>
                          <div className="text-xs text-gray-500">
                            by {provider.user?.name || 'Unknown User'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <Badge variant="secondary" className="bg-blue-500/20 text-blue-300 border-blue-500/50">
                            {provider.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="text-white">{provider.email}</div>
                          <div className="text-gray-400">
                            {provider.location || 'No location'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge 
                            variant={provider.is_verified ? "default" : "secondary"}
                            className={provider.is_verified ? "bg-green-500/20 text-green-300 border-green-500/50" : "bg-gray-500/20 text-gray-300 border-gray-500/50"}
                          >
                            {provider.is_verified ? 'Verified' : 'Not Verified'}
                          </Badge>
                          <Badge variant="outline" className="border-gray-600 text-gray-300">
                            {provider.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-400">
                          {new Date(provider.created_at).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-gray-800">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-gray-900 border-gray-700">
                            <DropdownMenuItem
                              onClick={() => toggleVerification(provider.id, provider.is_verified)}
                              className="text-gray-300 hover:text-white hover:bg-gray-800"
                            >
                              {provider.is_verified ? (
                                <>
                                  <EyeOff className="w-4 h-4 mr-2" />
                                  Remove Verification
                                </>
                              ) : (
                                <>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Verify Profile
                                </>
                              )}
                            </DropdownMenuItem>
                            
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-400 hover:text-red-300 hover:bg-red-900/20">
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete Profile
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="bg-gray-900 border-gray-700">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-white">Delete Service Provider</AlertDialogTitle>
                                  <AlertDialogDescription className="text-gray-300">
                                    Are you sure you want to delete "{provider.artist_name}"? 
                                    This action cannot be undone and will remove all associated data.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="bg-gray-700 text-gray-300 hover:bg-gray-600">Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteServiceProvider(provider.id)}
                                    className="bg-red-600 text-white hover:bg-red-700"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {filteredProviders.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No service providers found matching your criteria.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}