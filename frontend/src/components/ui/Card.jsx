import React from 'react';
import './ui.css';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

export const Card = ({ children, className, hoverable = false, ...props }) => {
  return (
    <motion.div 
      className={clsx('card', hoverable && 'card-hover', className)} 
      whileHover={hoverable ? { y: -4, transition: { duration: 0.2 } } : {}}
      {...props}
    >
      {children}
    </motion.div>
  );
};
