import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Check, X } from 'lucide-react';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message, isDestructive = false, children }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <React.Fragment>
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={onClose}
            className="fixed inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm z-[100]" 
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: -20 }} 
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[101] w-[90%] max-w-md glass bg-white dark:bg-surface/90 rounded-3xl shadow-2xl border border-gray-200 dark:border-white/10 overflow-hidden"
          >
            <div className="p-8 text-center flex flex-col items-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 shadow-xl ${isDestructive ? 'bg-red-500/10 text-red-500 shadow-red-500/20' : 'bg-primary/10 text-primary shadow-primary/20'}`}>
                    {isDestructive ? <AlertTriangle size={32} /> : <Check size={32} />}
                </div>
                <h3 className="text-2xl font-black mb-2 text-gray-900 dark:text-white">{title}</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-8">{message}</p>
                {children}
                <div className="flex gap-4 w-full">
                    <button onClick={onClose} className="flex-1 py-3 px-4 rounded-xl font-bold bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 transition active:scale-95 flex items-center justify-center gap-2">
                        <X size={18}/> Cancel
                    </button>
                    <button onClick={() => { onConfirm(); onClose(); }} className={`flex-1 py-3 px-4 rounded-xl font-bold text-white transition shadow-lg active:scale-95 flex items-center justify-center gap-2 ${isDestructive ? 'bg-gradient-to-r from-red-500 to-red-600 shadow-red-500/30' : 'bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-emerald-500/30'}`}>
                        {isDestructive ? 'Delete' : 'Confirm'}
                    </button>
                </div>
            </div>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
