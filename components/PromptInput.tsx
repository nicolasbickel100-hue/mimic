'use client';

import { useState } from 'react';

export function PromptInput({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder = 'Describe the image...',
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div
      className={`rounded-md border bg-white transition-colors ${
        focused ? 'border-accent' : 'border-line'
      } ${disabled ? 'opacity-60' : ''}`}
    >
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        disabled={disabled}
        placeholder={placeholder}
        className="w-full resize-none bg-transparent p-4 text-lg outline-none placeholder:text-muted"
        rows={4}
        maxLength={500}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            if (!disabled && value.trim()) onSubmit();
          }
        }}
      />
      <div className="flex items-center justify-between border-t border-line px-4 py-2 text-xs text-muted">
        <span>{value.length}/500 · ⌘+Enter to submit</span>
        <button
          onClick={onSubmit}
          disabled={disabled || !value.trim()}
          className="rounded bg-ink px-3 py-1.5 text-xs font-medium text-paper hover:bg-accent disabled:opacity-40 disabled:hover:bg-ink transition-colors"
        >
          Submit
        </button>
      </div>
    </div>
  );
}
