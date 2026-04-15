import React from 'react';
import './ui.css';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

export const Button = ({ children, variant = 'primary', className, ...props }) => {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      className={clsx(`btn btn-${variant}`, className)}
      {...props}
    >
      {children}
    </motion.button>
  );
};
