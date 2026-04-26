'use client'

import { cn } from '@/lib/utils'
import { type ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'yes' | 'no'
  size?: 'sm' | 'md' | 'lg' | 'full'
  active?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', active, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold rounded-xl transition-all min-h-[48px] min-w-[48px] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
          {
            'bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700': variant === 'primary',
            'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 active:bg-gray-100': variant === 'secondary',
            'bg-danger text-white hover:bg-red-600 active:bg-red-700': variant === 'danger',
            'text-gray-600 hover:bg-gray-100 active:bg-gray-200': variant === 'ghost',
            'bg-white text-green-700 border-2 border-green-500 hover:bg-green-50': variant === 'yes' && !active,
            'bg-green-500 text-white border-2 border-green-500': variant === 'yes' && active,
            'bg-white text-red-700 border-2 border-red-400 hover:bg-red-50': variant === 'no' && !active,
            'bg-red-500 text-white border-2 border-red-500': variant === 'no' && active,
          },
          {
            'px-3 py-2 text-sm': size === 'sm',
            'px-4 py-3 text-base': size === 'md',
            'px-6 py-4 text-lg': size === 'lg',
            'px-4 py-4 text-lg w-full': size === 'full',
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

export { Button }
