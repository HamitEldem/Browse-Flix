import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Users, 
  Search, 
  Shield, 
  ShieldCheck, 
  Ban, 
  CheckCircle,
  Calendar,
  Mail,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';
import { userAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const queryClient = useQueryClient();

  // User form state
  const [userForm, setUserForm] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    role: 'USER',
    enabled: true
  });

  // Fetch users
  const { data: usersData, isLoading, error } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => userAPI.getAllUsers(),
  });

  const users = usersData?.data || [];

  // Update user role mutation
  const updateUserRoleMutation = useMutation({
    mutationFn: ({ userId, role }) => userAPI.updateUserRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'users']);
      toast.success('User role updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update user role');
    },
  });

  // Ban/Unban user mutation
  const toggleUserStatusMutation = useMutation({
    mutationFn: ({ userId, action }) => userAPI.toggleUserStatus(userId, action),
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries(['admin', 'users']);
      toast.success(`User ${action === 'ban' ? 'banned' : 'unbanned'} successfully`);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update user status');
    },
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: (data) => userAPI.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'users']);
      setShowAddForm(false);
      resetForm();
      toast.success('User created successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create user');
    },
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }) => userAPI.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'users']);
      setEditingUser(null);
      setShowAddForm(false);
      resetForm();
      toast.success('User updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update user');
    },
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: (id) => userAPI.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'users']);
      toast.success('User deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    },
  });

  const handleRoleChange = (user, newRole) => {
    if (window.confirm(`Are you sure you want to change ${user.username}'s role to ${newRole}?`)) {
      updateUserRoleMutation.mutate({ userId: user.id, role: newRole });
    }
  };

  const handleToggleStatus = (user) => {
    const action = user.active ? 'ban' : 'unban';
    const message = user.active 
      ? `Are you sure you want to ban ${user.username}?`
      : `Are you sure you want to unban ${user.username}?`;
    
    if (window.confirm(message)) {
      toggleUserStatusMutation.mutate({ userId: user.id, action });
    }
  };

  const resetForm = () => {
    setUserForm({
      username: '',
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      role: 'USER',
      enabled: true
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    
    const formData = {
      ...userForm,
      enabled: userForm.enabled
    };

    if (editingUser) {
      updateUserMutation.mutate({ id: editingUser.id, data: formData });
    } else {
      createUserMutation.mutate(formData);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setUserForm({
      username: user.username || '',
      email: user.email || '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      password: '', // Don't prefill password for security
      role: user.roles[0] || 'USER',
      enabled: user.enabled !== undefined ? user.enabled : true
    });
    setShowAddForm(true);
  };

  const handleDelete = (user) => {
    if (window.confirm(`Are you sure you want to delete user "${user.username}"? This action cannot be undone.`)) {
      deleteUserMutation.mutate(user.id);
    }
  };

  const handleFormChange = (field, value) => {
    setUserForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getRoleDisplayName = (role) => {
    return role === 'ADMIN' ? 'Administrator' : 'User';
  };

  const getRoleBadgeColor = (role) => {
    return role === 'ADMIN' ? 'bg-netflix-red text-white' : 'bg-green-600 text-white';
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = !filterRole || user.roles[0] === filterRole;
    
    return matchesSearch && matchesRole;
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <LoadingSpinner size="large" text="Loading users..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Users className="h-8 w-8 text-netflix-red" />
          <h2 className="text-2xl font-bold text-white">Users Management</h2>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingUser(null);
            setShowAddForm(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add User</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-netflix-lightGray" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search users..."
            className="w-full pl-10 pr-4 py-2 bg-netflix-darkGray border border-netflix-gray rounded-lg text-white placeholder-netflix-lightGray focus:outline-none focus:border-netflix-red"
          />
        </div>
        
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="bg-netflix-darkGray border border-netflix-gray rounded-lg px-3 py-2 text-white focus:outline-none focus:border-netflix-red"
        >
          <option value="">All Roles</option>
          <option value="USER">Users</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>

      {/* Add/Edit User Form Modal */}
      {showAddForm && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-netflix-darkGray rounded-lg p-6 w-full max-w-md max-h-screen overflow-y-auto"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <h3 className="text-xl font-semibold text-white mb-4">
              {editingUser ? 'Edit User' : 'Add New User'}
            </h3>
            
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={userForm.firstName}
                    onChange={(e) => handleFormChange('firstName', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    value={userForm.lastName}
                    onChange={(e) => handleFormChange('lastName', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                  Username *
                </label>
                <input
                  type="text"
                  value={userForm.username}
                  onChange={(e) => handleFormChange('username', e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                  Password {editingUser ? '(leave blank to keep current)' : '*'}
                </label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={(e) => handleFormChange('password', e.target.value)}
                  className="input-field"
                  required={!editingUser}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                  Role
                </label>
                <select
                  value={userForm.role}
                  onChange={(e) => handleFormChange('role', e.target.value)}
                  className="input-field"
                >
                  <option value="USER">User</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="userEnabled"
                  checked={userForm.enabled}
                  onChange={(e) => handleFormChange('enabled', e.target.checked)}
                  className="mr-2 text-netflix-red focus:ring-netflix-red"
                />
                <label htmlFor="userEnabled" className="text-sm text-netflix-lightGray">
                  User is enabled
                </label>
              </div>

              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={createUserMutation.isLoading || updateUserMutation.isLoading}
                  className="btn-primary disabled:opacity-50 flex items-center space-x-2"
                >
                  {(createUserMutation.isLoading || updateUserMutation.isLoading) ? (
                    <>
                      <LoadingSpinner size="small" />
                      <span>{editingUser ? 'Updating...' : 'Creating...'}</span>
                    </>
                  ) : (
                    <span>{editingUser ? 'Update User' : 'Create User'}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingUser(null);
                    resetForm();
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}

      {/* Users Table */}
      <div className="bg-netflix-darkGray rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-netflix-gray">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                  Join Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-netflix-lightGray uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-netflix-gray">
              {filteredUsers.map((user, index) => (
                <motion.tr
                  key={user.id}
                  className="hover:bg-netflix-gray transition-colors"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-netflix-gray rounded-full flex items-center justify-center flex-shrink-0">
                        <Users className="h-5 w-5 text-netflix-lightGray" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-white">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-sm text-netflix-lightGray">
                          @{user.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-netflix-lightGray">
                      <Mail className="h-4 w-4 mr-2" />
                      {user.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={user.roles[0]}
                      onChange={(e) => handleRoleChange(user, e.target.value)}
                      disabled={updateUserRoleMutation.isLoading}
                      className={`text-xs px-2 py-1 rounded-full font-medium ${getRoleBadgeColor(user.roles[0])} disabled:opacity-50`}
                    >
                      <option value="USER">User</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {user.active ? (
                        <>
                          <CheckCircle className="h-4 w-4 text-green-400 mr-2" />
                          <span className="text-sm text-green-400">Active</span>
                        </>
                      ) : (
                        <>
                          <Ban className="h-4 w-4 text-red-400 mr-2" />
                          <span className="text-sm text-red-400">Banned</span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-netflix-lightGray">
                      <Calendar className="h-4 w-4 mr-2" />
                      {new Date(user.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(user)}
                        className="text-netflix-lightGray hover:text-white"
                        title="Edit user"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(user)}
                        disabled={toggleUserStatusMutation.isLoading}
                        className={`p-2 rounded transition-colors disabled:opacity-50 ${
                          user.active 
                            ? 'text-netflix-lightGray hover:text-red-400' 
                            : 'text-netflix-lightGray hover:text-green-400'
                        }`}
                        title={user.active ? 'Ban user' : 'Unban user'}
                      >
                        {user.active ? <Ban className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => handleDelete(user)}
                        disabled={deleteUserMutation.isLoading}
                        className="text-netflix-lightGray hover:text-netflix-red disabled:opacity-50"
                        title="Delete user"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          
          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-netflix-lightGray mx-auto mb-4" />
              <p className="text-netflix-lightGray">
                {searchTerm || filterRole ? 'No users found matching your filters.' : 'No users found.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* User Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-netflix-darkGray rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-400/10 rounded-lg">
              <Users className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-netflix-lightGray">Total Users</p>
              <p className="text-xl font-semibold text-white">{users.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-netflix-darkGray rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-netflix-red/10 rounded-lg">
              <ShieldCheck className="h-5 w-5 text-netflix-red" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-netflix-lightGray">Administrators</p>
              <p className="text-xl font-semibold text-white">
                {users.filter(user => user.roles[0] === 'ADMIN').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-netflix-darkGray rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-400/10 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-netflix-lightGray">Active Users</p>
              <p className="text-xl font-semibold text-white">
                {users.filter(user => user.active).length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-netflix-darkGray rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-red-400/10 rounded-lg">
              <Ban className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-netflix-lightGray">Banned Users</p>
              <p className="text-xl font-semibold text-white">
                {users.filter(user => !user.active).length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;