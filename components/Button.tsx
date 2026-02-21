import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-6 py-2 rounded font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg active:scale-95";
  
  const variants = {
    primary: "bg-gold-500 hover:bg-gold-400 text-stone-900 border border-gold-600",
    secondary: "bg-stone-700 hover:bg-stone-600 text-stone-200 border border-stone-600",
    danger: "bg-red-800 hover:bg-red-700 text-white border border-red-900",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
