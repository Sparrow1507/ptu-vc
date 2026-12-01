import React, { useState, useRef, useEffect } from 'react';
import {
  Code2,
  Image as ImageIcon,
  BookOpen,
  FilePlus,
  FolderPlus,
  ChevronsDownUp,
  ChevronRight,
  ChevronDown,
  Pencil,
  Trash2,
  Folder,
  FolderOpen,
} from 'lucide-react';
import { FileNode, LabImage, SidebarTab } from '../types/workspace';
import { getSortedChildren } from '../utils/fileSystem';
import { FileIcon } from './FileIcon';
import { ImagesPanel } from './ImagesPanel';
import { GuidePanel } from './GuidePanel';

interface ExplorerSidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  nodes: FileNode[];
  images: LabImage[];
  activeFileId: string | null;
  selectedFolderId: string | null;
  expandedFolders: Set<string>;
  onToggleFolder: (folderId: string) => void;
  onCollapseAll: () => void;
  onSelectFile: (fileId: string) => void;
  onSelectFolder: (folderId: string) => void;
  onCreateFile: (parentId: string | null, fileName: string) => void;
  onOpenNewFolderModal: (parentId: string | null) => void;
  onRenameNode: (nodeId: string, newName: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onUploadImages: (newImages: LabImage[]) => void;
  onDeleteImage: (imageId: string) => void;
  onInsertSnippet: (snippet: string) => void;
  onOpenExportModal: () => void;
  onNotify: (msg: string) => void;
}

export const ExplorerSidebar: React.FC<ExplorerSidebarProps> = ({
  activeTab,
  onTabChange,
  nodes,
  images,
  activeFileId,
  selectedFolderId,
  expandedFolders,
  onToggleFolder,
  onCollapseAll,
  onSelectFile,
  onSelectFolder,
  onCreateFile,
  onOpenNewFolderModal,
  onRenameNode,
  onDeleteNode,
  onUploadImages,
  onDeleteImage,
  onInsertSnippet,
  onOpenExportModal,
  onNotify,
}) => {
  const [creatingFileInFolderId, setCreatingFileInFolderId] = useState<string | null | undefined>(
    undefined
  );
  const [newFileName, setNewFileName] = useState('');
  const [renamingNodeId, setRenamingNodeId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [imagesExpanded, setImagesExpanded] = useState(false);

  const newFileInputRef = useRef<HTMLInputElement | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (creatingFileInFolderId !== undefined) {
      newFileInputRef.current?.focus();
    }
  }, [creatingFileInFolderId]);

  useEffect(() => {
    if (renamingNodeId) {
      renameInputRef.current?.focus();
      renameInputRef.current?.select();
    }
  }, [renamingNodeId]);

  const startNewFileIn = (parentId: string | null) => {
    if (parentId && !expandedFolders.has(parentId)) {
      onToggleFolder(parentId);
    }
    setCreatingFileInFolderId(parentId);
    setNewFileName('');
  };

  const commitNewFile = () => {
    const trimmed = newFileName.trim();
    if (trimmed && creatingFileInFolderId !== undefined) {
      onCreateFile(creatingFileInFolderId, trimmed);
    }
    setCreatingFileInFolderId(undefined);
    setNewFileName('');
  };

  const startRename = (node: FileNode) => {
    setRenamingNodeId(node.id);
    setRenameValue(node.name);
  };

  const commitRename = () => {
    const trimmed = renameValue.trim();
    if (renamingNodeId && trimmed) {
      onRenameNode(renamingNodeId, trimmed);
    }
    setRenamingNodeId(null);
    setRenameValue('');
  };

  // Determine default target folder for header "New File" action
  const getTargetFolderForNewFile = (): string | null => {
    if (selectedFolderId && nodes.some((n) => n.id === selectedFolderId && n.type === 'folder')) {
      return selectedFolderId;
    }
    if (activeFileId) {
      const activeNode = nodes.find((n) => n.id === activeFileId);
      if (activeNode?.parentId) return activeNode.parentId;
    }
    const firstRootFolder = nodes.find((n) => n.type === 'folder' && n.parentId === null);
    return firstRootFolder ? firstRootFolder.id : null;
  };

  const renderInlineNewFileInput = (depth: number) => (
    <div
      className="flex items-center gap-1.5 py-1 pr-2 bg-[#2a2d2e]"
      style={{ paddingLeft: `${depth * 14 + 26}px` }}
    >
      <FileIcon name={newFileName || 'new.html'} type="file" />
      <input
        ref={newFileInputRef}
        type="text"
        value={newFileName}
        onChange={(e) => setNewFileName(e.target.value)}
        placeholder="filename.html"
        onKeyDown={(e) => {
          if (e.key === 'Enter') commitNewFile();
          if (e.key === 'Escape') {
            setCreatingFileInFolderId(undefined);
            setNewFileName('');
          }
        }}
        onBlur={commitNewFile}
        className="w-full bg-[#1e1e1e] text-[#ffffff] text-[12px] px-1.5 py-0.5 rounded-sm border border-[#007acc] outline-none font-mono"
      />
    </div>
  );

  const renderTree = (parentId: string | null, depth: number): React.ReactNode => {
    const children = getSortedChildren(parentId, nodes);

    return (
      <>
        {children.map((node) => {
          const isFolder = node.type === 'folder';
          const isOpen = isFolder && expandedFolders.has(node.id);
          const isSelectedFile = !isFolder && activeFileId === node.id;
          const isSelectedFolder = isFolder && selectedFolderId === node.id;
          const isRenaming = renamingNodeId === node.id;

          return (
            <div key={node.id}>
              <div
                onClick={() => {
                  if (isRenaming) return;
                  if (isFolder) {
                    onSelectFolder(node.id);
                    onToggleFolder(node.id);
                  } else {
                    onSelectFile(node.id);
                  }
                }}
                style={{ paddingLeft: `${depth * 14 + 8}px` }}
                className={`group flex items-center justify-between pr-2 h-[28px] cursor-pointer text-[13px] border border-transparent transition-colors ${
                  isSelectedFile
                    ? 'bg-[#094771] text-white border-[#007acc]'
                    : isSelectedFolder
                    ? 'bg-[#37373d] text-white'
                    : 'text-[#cccccc] hover:bg-[#2a2d2e]'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  {isFolder ? (
                    isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#c5c5c5]" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#c5c5c5]" />
                    )
                  ) : (
                    <span className="w-3.5 shrink-0" />
                  )}

                  <FileIcon name={node.name} type={node.type} isOpen={isOpen} />

                  {isRenaming ? (
                    <input
                      ref={renameInputRef}
                      type="text"
                      value={renameValue}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename();
                        if (e.key === 'Escape') setRenamingNodeId(null);
                      }}
                      onBlur={commitRename}
                      className="w-full bg-[#1e1e1e] text-white text-[12px] px-1.5 py-0.5 border border-[#007acc] outline-none rounded-sm font-mono"
                    />
                  ) : (
                    <span className="truncate select-none">{node.name}</span>
                  )}
                </div>

                {/* Hover row actions (VS Code style) */}
                {!isRenaming && (
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    {isFolder && (
                      <>
                        <button
                          type="button"
                          title={`New File inside ${node.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            startNewFileIn(node.id);
                          }}
                          className="p-1 rounded hover:bg-[#3e3e42] text-[#cccccc] hover:text-white cursor-pointer"
                        >
                          <FilePlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title={`New Subfolder inside ${node.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenNewFolderModal(node.id);
                          }}
                          className="p-1 rounded hover:bg-[#3e3e42] text-[#cccccc] hover:text-white cursor-pointer"
                        >
                          <FolderPlus className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      title={`Rename ${node.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        startRename(node);
                      }}
                      className="p-1 rounded hover:bg-[#3e3e42] text-[#cccccc] hover:text-white cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title={`Delete ${node.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNode(node.id);
                      }}
                      className="p-1 rounded hover:bg-[#5a1d1d] text-[#cccccc] hover:text-[#f87171] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              {isFolder && isOpen && (
                <div className="relative">
                  {/* Subtle VS Code vertical indent guide */}
                  <div
                    className="absolute top-0 bottom-0 w-px bg-[#404040]/55 pointer-events-none"
                    style={{ left: `${depth * 14 + 15}px` }}
                  />
                  {creatingFileInFolderId === node.id && renderInlineNewFileInput(depth + 1)}
                  {renderTree(node.id, depth + 1)}
                </div>
              )}
            </div>
          );
        })}
      </>
    );
  };

  return (
    <aside className="flex flex-col h-full bg-[#252526] border-r border-[#333333] select-none shrink-0">
      {/* Sidebar Primary Tabs: Files | Images | Guide */}
      <div className="flex items-stretch h-[38px] bg-[#252526] border-b border-[#333333] shrink-0">
        <button
          type="button"
          onClick={() => onTabChange('files')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 text-[12px] font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'files'
              ? 'text-white border-[#007acc] bg-[#1e1e1e]/40'
              : 'text-[#969696] border-transparent hover:text-[#d4d4d4]'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          Files
        </button>
        <button
          type="button"
          onClick={() => onTabChange('images')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 text-[12px] font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'images'
              ? 'text-white border-[#007acc] bg-[#1e1e1e]/40'
              : 'text-[#969696] border-transparent hover:text-[#d4d4d4]'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          Images
        </button>
        <button
          type="button"
          onClick={() => onTabChange('guide')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 text-[12px] font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'guide'
              ? 'text-white border-[#007acc] bg-[#1e1e1e]/40'
              : 'text-[#969696] border-transparent hover:text-[#d4d4d4]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Guide
        </button>
      </div>

      {/* Sidebar Active Panel */}
      {activeTab === 'images' ? (
        <ImagesPanel
          images={images}
          onUploadImages={onUploadImages}
          onDeleteImage={onDeleteImage}
          onInsertSnippet={onInsertSnippet}
          onNotify={onNotify}
        />
      ) : activeTab === 'guide' ? (
        <GuidePanel
          onInsertSnippet={onInsertSnippet}
          onOpenNewFolder={() => onOpenNewFolderModal(null)}
          onOpenExportModal={onOpenExportModal}
        />
      ) : (
        <div className="flex flex-col flex-1 min-h-0">
          {/* EXPLORER Header with New File, New Folder, Collapse All */}
          <div className="flex items-center justify-between px-3 py-2 shrink-0">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-[#bbbbbb]">
              EXPLORER
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                title="New File in active folder"
                onClick={() => startNewFileIn(getTargetFolderForNewFile())}
                className="p-1 rounded hover:bg-[#383838] text-[#cccccc] hover:text-white transition-colors cursor-pointer"
              >
                <FilePlus className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="New Program Folder"
                onClick={() => onOpenNewFolderModal(null)}
                className="p-1 rounded hover:bg-[#383838] text-[#dcb67a] hover:text-[#f0cc8b] transition-colors cursor-pointer"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Collapse All Folders"
                onClick={onCollapseAll}
                className="p-1 rounded hover:bg-[#383838] text-[#cccccc] hover:text-white transition-colors cursor-pointer"
              >
                <ChevronsDownUp className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dedicated compact action pill for creating a new Program Folder */}
          <div className="px-2.5 pb-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenNewFolderModal(null)}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded text-[12px] font-medium bg-[#2d2d30] hover:bg-[#37373d] text-[#e0e0e0] border border-[#3e3e42] hover:border-[#007acc]/70 transition-colors cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5 text-[#dcb67a]" />
              <span>New Program Folder</span>
            </button>
          </div>

          {/* File Tree */}
          <div className="flex-1 overflow-y-auto pb-2">
            {creatingFileInFolderId === null && renderInlineNewFileInput(0)}
            {renderTree(null, 0)}

            {/* Shared images library folder row matching screenshot (images  4) */}
            <div className="mt-1">
              <div
                onClick={() => setImagesExpanded((prev) => !prev)}
                style={{ paddingLeft: '8px' }}
                className="flex items-center justify-between pr-3 h-[28px] cursor-pointer text-[13px] text-[#cccccc] hover:bg-[#2a2d2e] transition-colors"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {imagesExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#c5c5c5]" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#c5c5c5]" />
                  )}
                  {imagesExpanded ? (
                    <FolderOpen className="w-4 h-4 shrink-0 text-[#dcb67a]" strokeWidth={1.75} />
                  ) : (
                    <Folder className="w-4 h-4 shrink-0 text-[#dcb67a]" strokeWidth={1.75} />
                  )}
                  <span className="truncate">images</span>
                </div>
                <span className="text-[11px] text-[#858585] font-medium">{images.length}</span>
              </div>

              {imagesExpanded && (
                <div className="relative">
                  <div
                    className="absolute top-0 bottom-0 w-px bg-[#404040]/55 pointer-events-none"
                    style={{ left: '15px' }}
                  />
                  {images.map((img) => (
                    <div
                      key={img.id}
                      onClick={() => onTabChange('images')}
                      style={{ paddingLeft: '36px' }}
                      title={`Click to view or insert images/${img.name}`}
                      className="flex items-center gap-1.5 pr-2 h-[26px] cursor-pointer text-[12px] text-[#bbbbbb] hover:bg-[#2a2d2e] hover:text-white transition-colors"
                    >
                      <FileIcon name={img.name} type="file" />
                      <span className="truncate">{img.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bottom helper block matching the screenshot */}
          <div className="px-3.5 py-3.5 border-t border-[#333333] bg-[#252526] shrink-0">
            <h4 className="text-[12px] font-semibold text-[#e0e0e0] mb-1">
              Try something new
            </h4>
            <p className="text-[11.5px] text-[#969696] leading-relaxed mb-2">
              Keep each program in its own folder, or open Images to add a picture. The preview
              updates as you type.
            </p>
            <button
              type="button"
              onClick={() => onTabChange('guide')}
              className="text-[11.5px] text-[#3794ff] hover:text-[#5fb0ff] hover:underline cursor-pointer"
            >
              A quick guide to the workspace
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
