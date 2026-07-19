import React, { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  LuUser, LuMail, LuPhone, LuBriefcase, 
  LuBadge, LuShieldCheck, LuBuilding, LuKey, 
  LuCircleCheck, LuPen, LuSave
} from 'react-icons/lu';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    mobile: user?.phone || user?.mobile || '',
    department: user?.department || 'Administration',
    designation: user?.role || user?.designation || 'Administrator',
  });

  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = () => {
    // In a real app, update context/backend here
    setIsEditing(false);
  };

  const handleUpdatePassword = () => {
    // In a real app, submit password change
    setPasswordData({ current: '', new: '', confirm: '' });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your account profile and security.</p>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="bg-primary/10 dark:bg-primary/20 h-32 relative"></div>
        <div className="px-6 pb-6 relative">
          <div className="flex flex-col sm:flex-row sm:items-end -mt-16 sm:-mt-12 mb-6 space-y-4 sm:space-y-0 sm:space-x-6">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-white dark:bg-gray-900 p-1.5 shadow-md">
              <div className="w-full h-full rounded-full bg-primary text-white flex items-center justify-center text-4xl sm:text-5xl font-bold">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            </div>
            <div className="flex-1 pb-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.name || 'User'}</h2>
                  <p className="text-primary font-medium">{user?.role || 'Administrator'}</p>
                </div>
                <div className="mt-3 sm:mt-0">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400`}>
                    <LuCircleCheck className="mr-1.5" size={16} />
                    Active
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-start space-x-3">
              <LuBadge className="text-gray-400 dark:text-gray-500 mt-0.5" size={20} />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Employee ID</p>
                <p className="font-medium text-gray-900 dark:text-white">{user?.id || 'EMP-001'}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <LuBuilding className="text-gray-400 dark:text-gray-500 mt-0.5" size={20} />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Department</p>
                <p className="font-medium text-gray-900 dark:text-white">{user?.department || 'Administration'}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <LuBriefcase className="text-gray-400 dark:text-gray-500 mt-0.5" size={20} />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Designation</p>
                <p className="font-medium text-gray-900 dark:text-white">{user?.role || 'Administrator'}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <LuMail className="text-gray-400 dark:text-gray-500 mt-0.5" size={20} />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Email Address</p>
                <p className="font-medium text-gray-900 dark:text-white">{user?.email || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <LuPhone className="text-gray-400 dark:text-gray-500 mt-0.5" size={20} />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Mobile Number</p>
                <p className="font-medium text-gray-900 dark:text-white">{user?.phone || user?.mobile || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <LuShieldCheck className="text-gray-400 dark:text-gray-500 mt-0.5" size={20} />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Role</p>
                <p className="font-medium text-gray-900 dark:text-white">{user?.role || 'Admin'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Information */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center">
              <LuUser className="mr-2 text-primary" size={20} />
              Personal Information
            </h2>
            {!isEditing ? (
              <button 
                onClick={() => setIsEditing(true)}
                className="flex items-center text-sm font-medium text-primary hover:text-primary/80 transition-colors"
              >
                <LuPen className="mr-1.5" size={16} /> Edit Profile
              </button>
            ) : (
              <button 
                onClick={handleSaveProfile}
                className="flex items-center text-sm font-medium bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                <LuSave className="mr-1.5" size={16} /> Save Changes
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
              <input 
                type="text" 
                name="name"
                value={formData.name} 
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-60 disabled:bg-gray-50 dark:disabled:bg-gray-900/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
              <input 
                type="email" 
                name="email"
                value={formData.email} 
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-60 disabled:bg-gray-50 dark:disabled:bg-gray-900/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Mobile Number</label>
              <input 
                type="text" 
                name="mobile"
                value={formData.mobile} 
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-60 disabled:bg-gray-50 dark:disabled:bg-gray-900/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Department</label>
              <input 
                type="text" 
                name="department"
                value={formData.department} 
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-60 disabled:bg-gray-50 dark:disabled:bg-gray-900/50"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Designation</label>
              <input 
                type="text" 
                name="designation"
                value={formData.designation} 
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-60 disabled:bg-gray-50 dark:disabled:bg-gray-900/50"
              />
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <LuKey className="mr-2 text-primary" size={20} />
            Security
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Current Password</label>
              <input 
                type="password" 
                name="current"
                value={passwordData.current}
                onChange={handlePasswordChange}
                placeholder="••••••••"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">New Password</label>
              <input 
                type="password" 
                name="new"
                value={passwordData.new}
                onChange={handlePasswordChange}
                placeholder="••••••••"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
              <input 
                type="password" 
                name="confirm"
                value={passwordData.confirm}
                onChange={handlePasswordChange}
                placeholder="••••••••"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
            <button 
              onClick={handleUpdatePassword}
              disabled={!passwordData.current || !passwordData.new || !passwordData.confirm}
              className="w-full mt-2 bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Update Password
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;
