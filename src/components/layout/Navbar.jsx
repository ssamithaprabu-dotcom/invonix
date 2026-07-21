import React, { useContext } from 'react';
import { FiMenu, FiSearch, FiSun, FiMoon, FiUser } from 'react-icons/fi';
import { ThemeContext } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';
import { AppContext } from '../../context/AppContext';
import { format } from 'date-fns';
import { FiLogOut } from 'react-icons/fi';

const Navbar = ({ toggleSidebar }) => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { user: appUser } = useContext(AppContext);
  const { user, logout } = useContext(AuthContext);
  const [showDropdown, setShowDropdown] = React.useState(false);

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 lg:px-8 transition-colors duration-300">
      <div className="flex items-center">
        <button 
          onClick={toggleSidebar}
          className="mr-4 lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <FiMenu size={24} />
        </button>
      </div>

      <div className="flex items-center space-x-4 lg:space-x-6">
        <div className="hidden md:block text-sm font-medium text-gray-600 dark:text-gray-400">
          {format(new Date(), 'MMM dd, yyyy')}
        </div>



        <button 
          onClick={toggleTheme}
          className="text-gray-500 hover:text-primary dark:text-gray-400 dark:hover:text-primary transition-colors"
        >
          {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
        </button>

        <div className="relative">
          <div 
            className="flex items-center space-x-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
              <FiUser size={16} />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200 leading-tight">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">{user?.designation || user?.role || 'Guest'}</p>
            </div>
          </div>
          
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 z-50">
              <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700 sm:hidden">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{user?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
              </div>
              <button
                onClick={logout}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center transition-colors"
              >
                <FiLogOut className="mr-2" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
