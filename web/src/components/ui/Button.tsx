import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  primary?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  primary = false,
  type = 'button',
  ...rest
}) => {
  const mode = primary
    ? 'bg-blue-600 text-white hover:bg-blue-700'
    : 'bg-gray-200 text-gray-800 hover:bg-gray-300';

  return (
    <button
      type={type}
      className={`px-4 py-2 rounded-md font-medium transition-colors ${mode}`}
      {...rest}
    >
      {label}
    </button>
  );
};
