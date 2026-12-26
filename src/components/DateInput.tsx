'use client';

import React from 'react';

interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  required?: boolean;
  id?: string;
  opisId?: string;
  bledne?: boolean;
}

export function formatDate(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`;
}

export function DateInput({ value, onChange, placeholder = 'DD.MM.RRRR', className, style, required, id, opisId, bledne }: DateInputProps) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange(formatDate(e.target.value));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key.length > 1) return; // Enter, Tab, strzałki, Backspace
    if (e.ctrlKey || e.metaKey) return;
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text');
    const { selectionStart, selectionEnd } = e.currentTarget;
    onChange(formatDate(value.slice(0, selectionStart ?? value.length) + pasted + value.slice(selectionEnd ?? value.length)));
  }

  return (
    <input
      id={id}
      aria-describedby={opisId}
      aria-invalid={bledne || undefined}
      type="text"
      inputMode="numeric"
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      placeholder={placeholder}
      maxLength={10}
      className={className}
      style={style}
      required={required}
    />
  );
}
