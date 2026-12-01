import React, { useState, useEffect, useRef } from 'react';
import { FolderPlus, X, Check } from 'lucide-react';
import { FOLDER_TEMPLATES } from '../data/defaultWorkspace';
import { FolderTemplateId } from '../types/workspace';

interface NewFolderModalProps {
  isOpen: boolean;
  parentFolderPath: string | null;
  suggestedName: string;
  existingSiblingNames: string[];
  onClose: () => void;
  onCreate: (folderName: string, templateId: FolderTemplateId) => void;
}

export const NewFolderModal: React.FC<NewFolderModalProps> = ({
  isOpen,
  parentFolderPath,
  suggestedName,
  existingSiblingNames,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState(suggestedName);
  const [templateId, setTemplateId] = useState<FolderTemplateId>(
    parentFolderPath ? 'empty' : 'html-css'
  );
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(suggestedName);
      setTemplateId(parentFolderPath ? 'empty' : 'html-css');
      setError('');
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 30);
    }
  }, [isOpen, suggestedName, parentFolderPath]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim().replace(/[\\/]/g, '-');
    if (!cleaned) {
      setError('Please enter a folder name.');
      return;
    }
    if (existingSiblingNames.some((n) => n.toLowerCase() === cleaned.toLowerCase())) {
      setError(`A folder or file named "${cleaned}" already exists here.`);
      return;
    }
    onCreate(cleaned, templateId);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-md bg-[#252526] border border-[#454545] shadow-2xl overflow-hidden text-[#cccccc]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-[#1e1e1e] border-b border-[#333333]">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-[#dcb67a]" />
            <h3 className="text-[13px] font-semibold text-white">
              {parentFolderPath ? 'New Subfolder' : 'New Program Folder'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[#383838] text-[#969696] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#bbbbbb] mb-1.5">
              Folder Name
            </label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g., exp-01-timetable"
              className="w-full bg-[#1e1e1e] text-white text-[13px] font-mono px-3 py-2 rounded border border-[#3e3e42] focus:border-[#007acc] outline-none"
            />
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#858585]">
              <span>
                Path:{' '}
                <code className="text-[#9cdcfe]">
                  {parentFolderPath ? `${parentFolderPath}/` : ''}
                  {name.trim() || '...'}
                </code>
              </span>
            </div>
            {error && <p className="mt-1.5 text-[11.5px] text-[#f48771]">{error}</p>}
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#bbbbbb] mb-2">
              Starter Template
            </label>
            <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-0.5">
              {FOLDER_TEMPLATES.map((tpl) => {
                const selected = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`w-full text-left px-3 py-2 rounded border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                      selected
                        ? 'bg-[#094771]/70 border-[#007acc] text-white'
                        : 'bg-[#1e1e1e] border-[#333333] hover:border-[#505050] text-[#cccccc]'
                    }`}
                  >
                    <div>
                      <div className="text-[12.5px] font-medium">{tpl.label}</div>
                      <div className="text-[11px] text-[#969696] mt-0.5">{tpl.description}</div>
                    </div>
                    {selected && <Check className="w-4 h-4 text-[#4ec9b0] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#333333]">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded text-[12px] font-medium bg-[#2d2d30] hover:bg-[#3c3c3c] text-[#cccccc] border border-[#3e3e42] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded text-[12px] font-medium bg-[#007acc] hover:bg-[#1177bb] text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              Create Folder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
