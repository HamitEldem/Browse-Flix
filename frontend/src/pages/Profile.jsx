import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Save, Edit3, Camera, Calendar, Shield } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const queryClient = useQueryClient();

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    username: user?.username || '',
  });

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data) => userAPI.updateProfile(user.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['user', user.id]);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: (data) => userAPI.changePassword(user.id, data),
    onSuccess: () => {
      setShowPasswordForm(false);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      toast.success('Password changed successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to change password');
    },
  });

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate(profileForm);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }

    changePasswordMutation.mutate({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    });
  };

  const handleProfileFormChange = (field, value) => {
    setProfileForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePasswordFormChange = (field, value) => {
    setPasswordForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getRoleDisplayName = (role) => {
    return role === 'ROLE_ADMIN' ? 'Administrator' : 'User';
  };

  const getRoleBadgeColor = (role) => {
    return role === 'ROLE_ADMIN' ? 'bg-netflix-red' : 'bg-green-600';
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-netflix-black flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading profile..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-netflix-black">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center space-x-3">
            <User className="h-8 w-8 text-netflix-red" />
            <h1 className="text-4xl font-bold text-white">My Profile</h1>
          </div>
          <p className="text-netflix-lightGray mt-2">
            Manage your account settings and preferences
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="bg-netflix-darkGray rounded-lg p-6 text-center">
              {/* Avatar */}
              <div className="relative mx-auto w-32 h-32 mb-6">
                <div className="w-32 h-32 bg-netflix-gray rounded-full flex items-center justify-center">
                  <User className="h-16 w-16 text-netflix-lightGray" />
                </div>
                <button className="absolute bottom-0 right-0 bg-netflix-red rounded-full p-2 hover:bg-red-700 transition-colors">
                  <Camera className="h-4 w-4 text-white" />
                </button>
              </div>

              {/* User Info */}
              <h2 className="text-2xl font-bold text-white mb-2">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-netflix-lightGray mb-4">@{user.username}</p>
              
              {/* Role Badge */}
              <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-white text-sm ${getRoleBadgeColor(user.roles[0])}`}>
                <Shield className="h-4 w-4" />
                <span>{getRoleDisplayName(user.roles[0])}</span>
              </div>

              {/* Join Date */}
              <div className="mt-6 pt-6 border-t border-netflix-gray">
                <div className="flex items-center justify-center space-x-2 text-netflix-lightGray text-sm">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Profile Form */}
          <motion.div
            className="lg:col-span-2 space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {/* Personal Information */}
            <div className="bg-netflix-darkGray rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">Personal Information</h3>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center space-x-2 text-netflix-red hover:text-red-400 transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                </button>
              </div>

              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.firstName}
                      onChange={(e) => handleProfileFormChange('firstName', e.target.value)}
                      disabled={!isEditing}
                      className="input-field disabled:opacity-50 disabled:cursor-not-allowed"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.lastName}
                      onChange={(e) => handleProfileFormChange('lastName', e.target.value)}
                      disabled={!isEditing}
                      className="input-field disabled:opacity-50 disabled:cursor-not-allowed"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={profileForm.username}
                    onChange={(e) => handleProfileFormChange('username', e.target.value)}
                    disabled={!isEditing}
                    className="input-field disabled:opacity-50 disabled:cursor-not-allowed"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => handleProfileFormChange('email', e.target.value)}
                    disabled={!isEditing}
                    className="input-field disabled:opacity-50 disabled:cursor-not-allowed"
                    required
                  />
                </div>

                {isEditing && (
                  <div className="flex items-center space-x-3 pt-4">
                    <button
                      type="submit"
                      disabled={updateProfileMutation.isLoading}
                      className="btn-primary disabled:opacity-50 flex items-center space-x-2"
                    >
                      {updateProfileMutation.isLoading ? (
                        <>
                          <LoadingSpinner size="small" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* Security Settings */}
            <div className="bg-netflix-darkGray rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">Security Settings</h3>
                <button
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                  className="flex items-center space-x-2 text-netflix-red hover:text-red-400 transition-colors"
                >
                  <Lock className="h-4 w-4" />
                  <span>{showPasswordForm ? 'Cancel' : 'Change Password'}</span>
                </button>
              </div>

              {showPasswordForm && (
                <motion.form
                  onSubmit={handlePasswordSubmit}
                  className="space-y-4"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3 }}
                >
                  <div>
                    <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => handlePasswordFormChange('currentPassword', e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) => handlePasswordFormChange('newPassword', e.target.value)}
                      className="input-field"
                      minLength={6}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-netflix-lightGray mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => handlePasswordFormChange('confirmPassword', e.target.value)}
                      className="input-field"
                      minLength={6}
                      required
                    />
                  </div>

                  <div className="flex items-center space-x-3 pt-4">
                    <button
                      type="submit"
                      disabled={changePasswordMutation.isLoading}
                      className="btn-primary disabled:opacity-50 flex items-center space-x-2"
                    >
                      {changePasswordMutation.isLoading ? (
                        <>
                          <LoadingSpinner size="small" />
                          <span>Changing...</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4" />
                          <span>Change Password</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}

              {!showPasswordForm && (
                <div className="text-netflix-lightGray">
                  <p className="text-sm">
                    Keep your account secure by using a strong password and changing it regularly.
                  </p>
                </div>
              )}
            </div>

            {/* Danger Zone */}
            <div className="bg-netflix-darkGray rounded-lg p-6 border border-red-900">
              <h3 className="text-xl font-semibold text-white mb-4">Danger Zone</h3>
              <p className="text-netflix-lightGray text-sm mb-4">
                Once you delete your account, there is no going back. Please be certain.
              </p>
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
                    logout();
                  }
                }}
                className="btn-secondary border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
              >
                Delete Account
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;