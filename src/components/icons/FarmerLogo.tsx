import React from 'react';

export function FarmerLogo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 8.5C12 9.88071 13.1193 11 14.5 11C15.8807 11 17 9.88071 17 8.5C17 7.11929 15.8807 6 14.5 6C13.1193 6 12 7.11929 12 8.5Z" />
      <path d="M16 13.0337C16.8953 13.2503 17.5 14.0433 17.5 15V17.5H7.5V15C7.5 14.0433 8.10472 13.2503 9 13.0337" />
      <path d="M20.9999 10C20.9999 7.79086 19.209 6 16.9999 6" />
      <path d="M3 10C3 7.79086 4.79086 6 7 6" />
      <path d="M3,15 C3,15 3.16667,14 4,14 C4.83333,14 5,15 5,15" />
      <path d="M5,15 C5,15 5.16667,14 6,14 C6.83333,14 7,15 7,15" />
      <path d="M18,15 C18,15 18.1667,14 19,14 C19.8333,14 20,15 20,15" />
      <path d="M20,15 C20,15 20.1667,14 21,14 C21.8333,14 22,15 22,15" />
      <path d="M10 20.5C10 20.5 10.8333 21 12 21C13.1667 21 14 20.5 14 20.5" />
    </svg>
  );
}
