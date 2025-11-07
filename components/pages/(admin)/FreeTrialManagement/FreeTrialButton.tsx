'use client'

import React from 'react';
import { cn } from '@/lib/utils';

interface FreeTrialButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger' | 'success' | 'gray';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const FreeTrialButton: React.FC<FreeTrialButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const baseStyles = 'font-medium rounded-md transition-all duration-200 focus:outline-none';
  
  const variantStyles = {
    primary: 'bg-coral-red text-white hover:bg-coral-red/80',
    danger: 'bg-coral-red text-white hover:bg--coral-red/80',
    success: 'bg-green text-white hover:bg-green-700',
    gray: 'bg-gray-200 text-gray-700 hover:bg-gray-300'
  };
  
  const sizeStyles = {
    sm: 'py-1 px-2 text-xs',
    md: 'py-2 px-4 text-sm',
    lg: 'py-3 px-6 text-base'
  };
  
  return (
    <button
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      aria-label={`ui-${variant}-button`}
      {...props}
    >
      {children}
    </button>
  );
};

export default FreeTrialButton; 