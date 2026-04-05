import React from 'react';
import { Link } from 'react-router-dom';
import { Hexagon } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 backdrop-blur-md bg-white/80 dark:bg-background/80 border-b border-gray-200 dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <Hexagon className="w-8 h-8 text-primary group-hover:rotate-180 transition-transform duration-500" />
          <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">CivicFixIt 3D</span>
        </Link>
        <div className="flex gap-4 items-center">
          <ThemeToggle />
          <Link to="/login" className="px-5 py-2 rounded-full font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 transition">
            Log In
          </Link>
          <Link to="/register" className="px-5 py-2 bg-primary text-white rounded-full hover:bg-primary-dark transition font-bold shadow-lg shadow-primary/20">
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}
