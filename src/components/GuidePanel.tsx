import React from 'react';
import { FolderPlus, Camera, Plus, Code2, Layers, Sparkles } from 'lucide-react';

interface GuidePanelProps {
  onInsertSnippet: (snippet: string) => void;
  onOpenNewFolder: () => void;
  onOpenExportModal: () => void;
}

const QUICK_SNIPPETS = [
  {
    label: 'Heading + Paragraph',
    code: `<h1>Welcome to My Webpage</h1>\n<p>This is my HTML & CSS practical program.</p>\n`,
  },
  {
    label: 'Styled HTML Table',
    code: `<table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">\n    <tr>\n        <th>S.No</th>\n        <th>Subject</th>\n        <th>Credits</th>\n    </tr>\n    <tr>\n        <td>1</td>\n        <td>Web Technologies</td>\n        <td>4</td>\n    </tr>\n</table>\n`,
  },
  {
    label: 'Input Form Block',
    code: `<form>\n    <label>Student Name:</label><br>\n    <input type="text" placeholder="Enter your name"><br><br>\n    <button type="submit">Submit</button>\n</form>\n`,
  },
  {
    label: 'Flexbox 2-Column Card',
    code: `<div style="display: flex; gap: 16px;">\n    <div style="flex: 1; padding: 16px; border: 1px solid #cbd5e1; border-radius: 8px;">\n        <h3>Column 1</h3>\n        <p>First content card.</p>\n    </div>\n    <div style="flex: 1; padding: 16px; border: 1px solid #cbd5e1; border-radius: 8px;">\n        <h3>Column 2</h3>\n        <p>Second content card.</p>\n    </div>\n</div>\n`,
  },
];

export const GuidePanel: React.FC<GuidePanelProps> = ({
  onInsertSnippet,
  onOpenNewFolder,
  onOpenExportModal,
}) => {
  return (
    <div className="flex flex-col h-full bg-[#252526] text-[#cccccc]">
      <div className="px-3 py-2.5 border-b border-[#333333]">
        <span className="text-[11px] font-semibold tracking-wider uppercase text-[#bbbbbb]">
          Quick Workspace Guide
        </span>
      </div>

      <div className="p-3 overflow-y-auto flex-1 space-y-4 text-[12px]">
        {/* Step 1: Folders */}
        <div className="rounded border border-[#333333] bg-[#1e1e1e] p-2.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[#e0e0e0] font-semibold">
            <FolderPlus className="w-3.5 h-3.5 text-[#dcb67a]" />
            <span>1. One Folder per Program</span>
          </div>
          <p className="text-[11px] text-[#969696] leading-relaxed">
            Keep each lab experiment tidy inside its own folder (for example,{' '}
            <code className="text-[#9cdcfe]">exp-01-profile</code>,{' '}
            <code className="text-[#9cdcfe]">exp-02-timetable</code>). Each folder links its own{' '}
            <code className="text-[#ce9178]">style.css</code> automatically.
          </p>
          <button
            type="button"
            onClick={onOpenNewFolder}
            className="mt-1 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#2d2d30] hover:bg-[#094771] text-[#e0e0e0] border border-[#3e3e42] transition-colors cursor-pointer"
          >
            <FolderPlus className="w-3 h-3 text-[#dcb67a]" />
            Create New Program Folder
          </button>
        </div>

        {/* Step 2: Save Output Image for Record */}
        <div className="rounded border border-[#333333] bg-[#1e1e1e] p-2.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[#e0e0e0] font-semibold">
            <Camera className="w-3.5 h-3.5 text-[#4ec9b0]" />
            <span>2. Save Output as Record PNG</span>
          </div>
          <p className="text-[11px] text-[#969696] leading-relaxed">
            Click <strong className="text-[#e0e0e0]">Save Output PNG</strong> in the header or
            preview bar to capture your rendered webpage at 2×/3× print resolution. Attach it
            directly to Word / PDF lab records or copy to clipboard!
          </p>
          <button
            type="button"
            onClick={onOpenExportModal}
            className="mt-1 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#16825d] hover:bg-[#1a986d] text-white transition-colors cursor-pointer"
          >
            <Camera className="w-3 h-3" />
            Open Record Image Exporter
          </button>
        </div>

        {/* Step 3: Linking Files */}
        <div className="rounded border border-[#333333] bg-[#1e1e1e] p-2.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[#e0e0e0] font-semibold">
            <Layers className="w-3.5 h-3.5 text-[#569cd6]" />
            <span>3. Linking CSS, JS & Images</span>
          </div>
          <ul className="text-[11px] text-[#969696] space-y-1 list-disc list-inside leading-relaxed">
            <li>
              CSS: <code className="text-[#ce9178]">&lt;link rel=&quot;stylesheet&quot; href=&quot;style.css&quot;&gt;</code>
            </li>
            <li>
              JS: <code className="text-[#ce9178]">&lt;script src=&quot;script.js&quot;&gt;&lt;/script&gt;</code>
            </li>
            <li>
              Image: <code className="text-[#ce9178]">&lt;img src=&quot;images/campus.jpg&quot;&gt;</code>
            </li>
          </ul>
        </div>

        {/* Step 4: Quick Insert Snippets */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#bbbbbb]">
            <Sparkles className="w-3.5 h-3.5 text-[#dcdcaa]" />
            <span>Quick Snippets</span>
          </div>
          <div className="space-y-1.5">
            {QUICK_SNIPPETS.map((snip) => (
              <div
                key={snip.label}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded border border-[#333333] bg-[#1e1e1e]"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Code2 className="w-3.5 h-3.5 text-[#e37933] shrink-0" />
                  <span className="text-[11px] text-[#d4d4d4] truncate">{snip.label}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onInsertSnippet(snip.code)}
                  className="shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[11px] bg-[#2d2d30] hover:bg-[#094771] text-[#e0e0e0] border border-[#3e3e42] transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Insert
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
