import React from 'react';
import { X, FolderPlus, Code2, Camera, Download, BookOpen } from 'lucide-react';
import { PtuLogo } from './PtuLogo';

interface HowToUseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToUseModal: React.FC<HowToUseModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const steps = [
    {
      icon: <FolderPlus className="w-4 h-4 text-[#dcb67a]" />,
      title: '1. Keep Each Program in Its Own Folder',
      desc: 'Click "New Program Folder" or the folder+ icon in the Explorer to create separate folders (e.g., exp-01-profile, exp-02-timetable). You can also add subfolders and files inside any folder.',
    },
    {
      icon: <Code2 className="w-4 h-4 text-[#569cd6]" />,
      title: '2. Edit with Live Preview',
      desc: 'Write HTML, CSS, or JavaScript with VS Code Dark+ syntax highlighting, code folding, and autocomplete. Selecting any HTML or CSS file automatically previews that folder’s webpage live.',
    },
    {
      icon: <Camera className="w-4 h-4 text-[#4ec9b0]" />,
      title: '3. Download Output as PNG for Your Record',
      desc: 'Click "Save Output PNG" in the header or Preview bar to save a crisp 2×/3× PNG screenshot of your output. Choose Clean Output, Browser Frame, or the PTU Record Sheet (with your Register No. & Expt title) — or copy straight to clipboard!',
    },
    {
      icon: <Download className="w-4 h-4 text-[#3794ff]" />,
      title: '4. Save & Export Your Project',
      desc: 'All folders and files auto-save in your browser automatically. Use "Download project" anytime to export your complete multi-folder workspace as a ZIP archive.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-md bg-[#252526] border border-[#454545] shadow-2xl overflow-hidden text-[#cccccc]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-[#1e1e1e] border-b border-[#333333]">
          <div className="flex items-center gap-2.5">
            <PtuLogo size={24} />
            <div>
              <h3 className="text-[13.5px] font-semibold text-white flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#3794ff]" />
                How to use PTU Code Lab
              </h3>
              <p className="text-[11px] text-[#858585]">
                VS Code-style HTML & CSS Lab Workspace for Practical Records
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[#383838] text-[#969696] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {steps.map((step) => (
            <div
              key={step.title}
              className="flex items-start gap-3 p-3 rounded bg-[#1e1e1e] border border-[#333333]"
            >
              <div className="mt-0.5 shrink-0">{step.icon}</div>
              <div>
                <h4 className="text-[12.5px] font-semibold text-white mb-0.5">{step.title}</h4>
                <p className="text-[11.5px] text-[#969696] leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 py-3 bg-[#1e1e1e] border-t border-[#333333] flex items-center justify-between">
          <span className="text-[11px] text-[#858585]">
            Shortcuts: <kbd className="px-1 py-0.5 bg-[#2d2d30] rounded text-[#d4d4d4]">Ctrl+F</kbd>{' '}
            Find · <kbd className="px-1 py-0.5 bg-[#2d2d30] rounded text-[#d4d4d4]">Ctrl+Z</kbd>{' '}
            Undo · <kbd className="px-1 py-0.5 bg-[#2d2d30] rounded text-[#d4d4d4]">Tab</kbd> Indent
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded text-[12px] font-medium bg-[#007acc] hover:bg-[#1177bb] text-white cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
