import type { InputHTMLAttributes } from 'react';

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export function CustomCheckbox({ className = '', checked, onChange, ...rest }: CheckboxProps) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
        {...rest}
      />
      <div
        className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border-2 transition ${
          checked
            ? 'border-blue-600 bg-blue-600'
            : 'border-blue-900 bg-white'
        }`}
        style={{ border: '1px solid #E2E3E6' }}
      >
        {checked && (
          <svg
            className="h-3 w-3 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </div>
  );
}

type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export function CustomRadio({ className = '', checked, onChange, ...rest }: RadioProps) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <input
        type="radio"
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
        {...rest}
      />
      <div
        className={`pointer-events-none flex h-4 w-4 cursor-pointer items-center justify-center rounded-full border-2 transition ${
          checked
            ? 'border-blue-600 bg-blue-600'
            : 'border-blue-900 bg-white'
        }`}
        style={{ border: '1px solid #E2E3E6' }}
      >
        {checked && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
      </div>
    </div>
  );
}