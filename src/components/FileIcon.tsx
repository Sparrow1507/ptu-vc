import React from 'react';
import { Folder, FolderOpen, FileCode2, FileText, Image as ImageIcon } from 'lucide-react';

interface FileIconProps {
  name: string;
  type: 'file' | 'folder';
  isOpen?: boolean;
  className?: string;
}

export const FileIcon: React.FC<FileIconProps> = ({
  name,
  type,
  isOpen = false,
  className = '',
}) => {
  if (type === 'folder') {
    const FolderCmp = isOpen ? FolderOpen : Folder;
    return (
      <FolderCmp
        className={`w-4 h-4 shrink-0 text-[#dcb67a] ${className}`}
        strokeWidth={1.75}
      />
    );
  }

  const lower = name.toLowerCase();

  if (lower.endsWith('.html') || lower.endsWith('.htm')) {
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 shrink-0 ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 16 16" className="w-4 h-4">
          <rect
            x="2"
            y="1.5"
            width="12"
            height="13"
            rx="1.5"
            fill="none"
            stroke="#e37933"
            strokeWidth="1.25"
          />
          <path
            d="M6.2 6L4.2 8L6.2 10M9.8 6L11.8 8L9.8 10"
            fill="none"
            stroke="#e37933"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  if (lower.endsWith('.css')) {
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 shrink-0 ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 16 16" className="w-4 h-4">
          <rect
            x="2"
            y="1.5"
            width="12"
            height="13"
            rx="1.5"
            fill="none"
            stroke="#42a5f5"
            strokeWidth="1.25"
          />
          <path
            d="M5.5 6.5H10.5M5.5 9.5H10.5M7 4.7L6.3 11.3M9.7 4.7L9 11.3"
            fill="none"
            stroke="#42a5f5"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>
      </span>
    );
  }

  if (lower.endsWith('.js') || lower.endsWith('.mjs')) {
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 shrink-0 ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 16 16" className="w-4 h-4">
          <rect
            x="2"
            y="1.5"
            width="12"
            height="13"
            rx="1.5"
            fill="none"
            stroke="#f1d35c"
            strokeWidth="1.25"
          />
          <text
            x="8"
            y="11"
            textAnchor="middle"
            fontSize="6.8"
            fontWeight="700"
            fontFamily="monospace"
            fill="#f1d35c"
          >
            JS
          </text>
        </svg>
      </span>
    );
  }

  if (/\.(png|jpe?g|gif|webp|svg)$/i.test(lower)) {
    return <ImageIcon className={`w-4 h-4 shrink-0 text-[#a074c4] ${className}`} strokeWidth={1.75} />;
  }

  if (lower.endsWith('.json')) {
    return <FileCode2 className={`w-4 h-4 shrink-0 text-[#cbcb41] ${className}`} strokeWidth={1.75} />;
  }

  return <FileText className={`w-4 h-4 shrink-0 text-[#9ca3af] ${className}`} strokeWidth={1.75} />;
};
