import { useState, type InputHTMLAttributes } from 'react'

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export function AuthField({ label, error, id, className = '', ...props }: FieldProps) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-sm font-medium text-[#F5D5E0]">{label}</span>
      <input
        id={id}
        className={`w-full rounded-lg border bg-[#420D4B] px-3.5 py-3 text-sm text-[#F5D5E0] outline-none transition placeholder:text-[#F5D5E0]/40 focus:ring-4 ${
          error
            ? 'border-[#7B337E] focus:border-[#F5D5E0] focus:ring-[#7B337E]/20'
            : 'border-[#F5D5E0]/15 focus:border-[#6667AB] focus:ring-[#6667AB]/20'
        } ${className}`}
        {...props}
      />
      {error && <span className="mt-1.5 block text-sm text-[#F5D5E0]">{error}</span>}
    </label>
  )
}

export function PasswordField({ label, error, id, ...props }: FieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-sm font-medium text-[#F5D5E0]">{label}</span>
      <span className="relative block">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          className={`w-full rounded-lg border bg-[#420D4B] px-3.5 py-3 pr-12 text-sm text-[#F5D5E0] outline-none transition placeholder:text-[#F5D5E0]/40 focus:ring-4 ${
            error
              ? 'border-[#7B337E] focus:border-[#F5D5E0] focus:ring-[#7B337E]/20'
              : 'border-[#F5D5E0]/15 focus:border-[#6667AB] focus:ring-[#6667AB]/20'
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          className="absolute inset-y-0 right-0 px-3 text-sm font-medium text-[#F5D5E0]/70 hover:text-[#F5D5E0]"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </span>
      {error && <span className="mt-1.5 block text-sm text-[#F5D5E0]">{error}</span>}
    </label>
  )
}
