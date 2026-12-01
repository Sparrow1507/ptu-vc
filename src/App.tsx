import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  PanelLeft,
  BookOpen,
  RotateCcw,
  Camera,
  Download,
  Plus,
  X,
  ChevronRight,
  Folder,
  Check,
  Code2,
  WrapText,
  FolderPlus,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import {
  CursorPosition,
  FileNode,
  FolderTemplateId,
  LabImage,
  RecordExportSettings,
  SidebarTab,
  ViewportMode,
} from './types/workspace';
import {
  BUILT_IN_IMAGES,
  DEFAULT_INDEX_HTML,
  DEFAULT_STYLE_CSS,
  FOLDER_TEMPLATES,
  INITIAL_FILES,
  SAMPLE_WEBPAGE_CSS,
  SAMPLE_WEBPAGE_HTML,
} from './data/defaultWorkspace';
import {
  buildPreviewSrcDoc,
  detectLanguage,
  exportWorkspaceAsZip,
  getDescendantIds,
  getNodePath,
  getNodePathParts,
  isHtmlBodyEmpty,
  resolveRelativeFile,
  toDataUrl,
} from './utils/fileSystem';
import {
  buildOutputFileName,
  captureOutputCanvas,
  downloadCanvasAsPng,
} from './utils/exportOutputImage';
import { PtuLogo } from './components/PtuLogo';
import { FileIcon } from './components/FileIcon';
import { CodeEditor, CodeEditorHandle } from './components/CodeEditor';
import { ExplorerSidebar } from './components/ExplorerSidebar';
import { PreviewPane } from './components/PreviewPane';
import { NewFolderModal } from './components/NewFolderModal';
import { RecordExportModal } from './components/RecordExportModal';
import { HowToUseModal } from './components/HowToUseModal';

const STORAGE_FILES_KEY = 'ptu-codelab-files-v1';
const STORAGE_CUSTOM_IMAGES_KEY = 'ptu-codelab-custom-images-v1';
const STORAGE_RECORD_SETTINGS_KEY = 'ptu-codelab-record-settings-v1';

function formatSavedTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getTodayFormatted(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function loadInitialFiles(): FileNode[] {
  try {
    const raw = localStorage.getItem(STORAGE_FILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to starter workspace
  }
  return INITIAL_FILES;
}

function loadInitialCustomImages(): LabImage[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_IMAGES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read issue
  }
  return [];
}

function loadInitialRecordSettings(): RecordExportSettings {
  const defaults: RecordExportSettings = {
    style: 'record-sheet',
    captureArea: 'full',
    scale: 2,
    studentName: '',
    registerNo: '',
    experimentNo: 'Expt 01',
    experimentTitle: '',
    date: getTodayFormatted(),
  };
  try {
    const raw = localStorage.getItem(STORAGE_RECORD_SETTINGS_KEY);
    if (raw) {
      return { ...defaults, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore
  }
  return defaults;
}

export function App() {
  // Core Multi-Folder File System State
  const [nodes, setNodes] = useState<FileNode[]>(loadInitialFiles);
  const [customImages, setCustomImages] = useState<LabImage[]>(loadInitialCustomImages);
  const allImages = useMemo(() => [...BUILT_IN_IMAGES, ...customImages], [customImages]);

  // Preloaded data URLs for built-in images so PNG canvas capture is always 100% CORS-free
  const [imageDataUrlMap, setImageDataUrlMap] = useState<Map<string, string>>(new Map());

  // Open Tabs, Active File, Selected Folder, Expanded Folders
  const [openTabIds, setOpenTabIds] = useState<string[]>(() => {
    const initial = loadInitialFiles();
    const firstHtml = initial.find((n) => n.type === 'file' && n.name.endsWith('.html'));
    const firstCss = initial.find((n) => n.type === 'file' && n.name.endsWith('.css'));
    const tabs: string[] = [];
    if (firstHtml) tabs.push(firstHtml.id);
    if (firstCss && firstCss.id !== firstHtml?.id) tabs.push(firstCss.id);
    if (tabs.length === 0) {
      const anyFile = initial.find((n) => n.type === 'file');
      if (anyFile) tabs.push(anyFile.id);
    }
    return tabs;
  });

  const [activeFileId, setActiveFileId] = useState<string | null>(() => {
    const initial = loadInitialFiles();
    const firstHtml = initial.find((n) => n.type === 'file' && n.name.endsWith('.html'));
    return firstHtml?.id || initial.find((n) => n.type === 'file')?.id || null;
  });

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(() => {
    const initial = loadInitialFiles();
    return initial.find((n) => n.type === 'folder' && n.parentId === null)?.id || null;
  });

  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(() => {
    const initial = loadInitialFiles();
    return new Set(initial.filter((n) => n.type === 'folder').map((n) => n.id));
  });

  // Preview State
  const [previewFileId, setPreviewFileId] = useState<string | null>(() => {
    const initial = loadInitialFiles();
    return initial.find((n) => n.type === 'file' && n.name.endsWith('.html'))?.id || null;
  });
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [refreshKey, setRefreshKey] = useState(0);

  // Layout & UI State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('files');
  const [sidebarWidth, setSidebarWidth] = useState(250);
  const [previewRatio, setPreviewRatio] = useState(0.42); // fraction of editor+preview container
  const [resizingTarget, setResizingTarget] = useState<'sidebar' | 'preview' | null>(null);
  const [wordWrap, setWordWrap] = useState(true);
  const [cursorPos, setCursorPos] = useState<CursorPosition>({ line: 1, col: 1 });
  const [savedTime, setSavedTime] = useState<string>(() => formatSavedTime(new Date()));

  // Modals & Notifications
  const [newFolderParentId, setNewFolderParentId] = useState<string | null | undefined>(undefined);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isHowToOpen, setIsHowToOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isQuickCapturing, setIsQuickCapturing] = useState(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [recordSettings, setRecordSettings] = useState<RecordExportSettings>(
    loadInitialRecordSettings
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const editorRef = useRef<CodeEditorHandle | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const mainAreaRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  // Preload built-in sample images to Data URLs once for zero-CORS PNG output capture
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const map = new Map<string, string>();
      await Promise.all(
        BUILT_IN_IMAGES.map(async (img) => {
          try {
            const dataUrl = await toDataUrl(img.url);
            map.set(img.id, dataUrl);
          } catch {
            map.set(img.id, img.url);
          }
        })
      );
      if (!cancelled) {
        setImageDataUrlMap(map);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist files to localStorage automatically
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FILES_KEY, JSON.stringify(nodes));
      setSavedTime(formatSavedTime(new Date()));
    } catch {
      // Ignore quota issues
    }
  }, [nodes]);

  // Authentic VS Code Ctrl+S / Cmd+S shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setSavedTime(formatSavedTime(new Date()));
        showToast('Workspace saved automatically.');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showToast]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_IMAGES_KEY, JSON.stringify(customImages));
    } catch {
      // Ignore quota issues
    }
  }, [customImages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RECORD_SETTINGS_KEY, JSON.stringify(recordSettings));
    } catch {
      // Ignore quota issues
    }
  }, [recordSettings]);

  // Derived data
  const htmlFiles = useMemo(
    () =>
      nodes
        .filter((n) => n.type === 'file' && (n.name.toLowerCase().endsWith('.html') || n.name.toLowerCase().endsWith('.htm')))
        .sort((a, b) => getNodePath(a.id, nodes).localeCompare(getNodePath(b.id, nodes))),
    [nodes]
  );

  const activeFile = useMemo(
    () => nodes.find((n) => n.id === activeFileId && n.type === 'file') || null,
    [nodes, activeFileId]
  );

  const activePreviewFile = useMemo(() => {
    const exact = htmlFiles.find((f) => f.id === previewFileId);
    return exact || htmlFiles[0] || null;
  }, [htmlFiles, previewFileId]);

  // Keep previewFileId valid if its file was deleted
  useEffect(() => {
    if (activePreviewFile && activePreviewFile.id !== previewFileId) {
      setPreviewFileId(activePreviewFile.id);
    } else if (!activePreviewFile && previewFileId !== null) {
      setPreviewFileId(null);
    }
  }, [activePreviewFile, previewFileId]);

  const previewPath = useMemo(
    () => (activePreviewFile ? getNodePath(activePreviewFile.id, nodes) : 'index.html'),
    [activePreviewFile, nodes]
  );

  const previewSrcDoc = useMemo(() => {
    if (!activePreviewFile) return '';
    return buildPreviewSrcDoc(activePreviewFile, nodes, allImages, imageDataUrlMap);
  }, [activePreviewFile, nodes, allImages, imageDataUrlMap]);

  const previewIsEmpty = useMemo(() => {
    if (!activePreviewFile) return true;
    return isHtmlBodyEmpty(activePreviewFile.content || '');
  }, [activePreviewFile]);

  const rootFolderCount = useMemo(
    () => nodes.filter((n) => n.type === 'folder' && n.parentId === null).length,
    [nodes]
  );

  // Detect duplicate open tab names (e.g. two folders both have index.html open)
  const duplicateTabNames = useMemo(() => {
    const counts = new Map<string, number>();
    openTabIds.forEach((id) => {
      const node = nodes.find((n) => n.id === id);
      if (node) {
        counts.set(node.name.toLowerCase(), (counts.get(node.name.toLowerCase()) || 0) + 1);
      }
    });
    return counts;
  }, [openTabIds, nodes]);

  // Pointer resizing for Sidebar and Preview split
  useEffect(() => {
    if (!resizingTarget) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (resizingTarget === 'sidebar') {
        const nextWidth = Math.min(Math.max(e.clientX, 190), 420);
        setSidebarWidth(nextWidth);
      } else if (resizingTarget === 'preview' && mainAreaRef.current) {
        const rect = mainAreaRef.current.getBoundingClientRect();
        const rightPx = rect.right - e.clientX;
        const ratio = Math.min(Math.max(rightPx / rect.width, 0.24), 0.7);
        setPreviewRatio(ratio);
      }
    };

    const handleMouseUp = () => {
      setResizingTarget(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
    };
  }, [resizingTarget]);

  // Helper: Select file -> open tab, update selected folder, and auto-switch preview to that folder's HTML
  const handleSelectFile = useCallback(
    (fileId: string) => {
      const file = nodes.find((n) => n.id === fileId && n.type === 'file');
      if (!file) return;

      setActiveFileId(file.id);
      setOpenTabIds((prev) => (prev.includes(file.id) ? prev : [...prev, file.id]));
      if (file.parentId) {
        setSelectedFolderId(file.parentId);
      }

      if (file.language === 'html' || file.name.toLowerCase().endsWith('.html')) {
        setPreviewFileId(file.id);
      } else if (file.parentId) {
        // When clicking a CSS/JS file inside a folder, switch preview to that folder's index.html (or first html)
        const folderHtml =
          nodes.find(
            (n) =>
              n.type === 'file' &&
              n.parentId === file.parentId &&
              n.name.toLowerCase() === 'index.html'
          ) ||
          nodes.find(
            (n) =>
              n.type === 'file' &&
              n.parentId === file.parentId &&
              n.name.toLowerCase().endsWith('.html')
          );
        if (folderHtml) {
          setPreviewFileId(folderHtml.id);
        }
      }
    },
    [nodes]
  );

  const handleCloseTab = (fileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenTabIds((prev) => {
      const next = prev.filter((id) => id !== fileId);
      if (activeFileId === fileId) {
        const idx = prev.indexOf(fileId);
        const fallback = next[Math.min(idx, next.length - 1)] || null;
        setActiveFileId(fallback);
      }
      return next;
    });
  };

  const handleCodeChange = useCallback(
    (newValue: string) => {
      if (!activeFileId) return;
      setNodes((prev) =>
        prev.map((n) => (n.id === activeFileId ? { ...n, content: newValue } : n))
      );
    },
    [activeFileId]
  );

  const handleToggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });
  };

  const handleCollapseAll = () => {
    setExpandedFolders(new Set());
  };

  const handleCreateFile = (parentId: string | null, rawName: string) => {
    const cleanName = rawName.trim().replace(/[\\/]/g, '');
    if (!cleanName) return;

    // Prevent duplicate name in same folder
    const duplicate = nodes.some(
      (n) => n.parentId === parentId && n.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      showToast(`"${cleanName}" already exists in this folder.`);
      return;
    }

    const lang = detectLanguage(cleanName);
    const starterContent =
      lang === 'html'
        ? DEFAULT_INDEX_HTML
        : lang === 'css'
        ? DEFAULT_STYLE_CSS
        : lang === 'javascript'
        ? `// Write your JavaScript code here\nconsole.log('Hello from PTU Code Lab!');\n`
        : '';

    const newFile: FileNode = {
      id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      type: 'file',
      parentId,
      language: lang,
      content: starterContent,
    };

    setNodes((prev) => [...prev, newFile]);
    if (parentId) {
      setExpandedFolders((prev) => new Set(prev).add(parentId));
      setSelectedFolderId(parentId);
    }
    setOpenTabIds((prev) => [...prev, newFile.id]);
    setActiveFileId(newFile.id);
    if (lang === 'html') {
      setPreviewFileId(newFile.id);
    }
    showToast(`Created ${cleanName}`);
  };

  const handleQuickNewTabFile = () => {
    // Quick create next available file in active folder from tab strip `+` button
    const parentId =
      activeFile?.parentId ??
      selectedFolderId ??
      nodes.find((n) => n.type === 'folder' && n.parentId === null)?.id ??
      null;

    const siblings = nodes.filter((n) => n.parentId === parentId).map((n) => n.name.toLowerCase());
    let candidate = 'page2.html';
    if (!siblings.includes('script.js') && siblings.includes('index.html')) {
      candidate = 'script.js';
    } else {
      let i = 2;
      while (siblings.includes(`page${i}.html`)) i++;
      candidate = `page${i}.html`;
    }
    handleCreateFile(parentId, candidate);
  };

  const handleCreateFolder = (folderName: string, templateId: FolderTemplateId) => {
    const parentId = newFolderParentId ?? null;
    const folderId = `folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const folderNode: FileNode = {
      id: folderId,
      name: folderName,
      type: 'folder',
      parentId,
    };

    const template = FOLDER_TEMPLATES.find((t) => t.id === templateId);
    const createdFiles: FileNode[] = (template?.files || []).map((f, idx) => ({
      id: `file-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      type: 'file',
      parentId: folderId,
      language: f.language,
      content: f.content,
    }));

    setNodes((prev) => [...prev, folderNode, ...createdFiles]);
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      next.add(folderId);
      if (parentId) next.add(parentId);
      return next;
    });
    setSelectedFolderId(folderId);

    // Open created starter HTML & CSS files automatically
    if (createdFiles.length > 0) {
      const htmlFile = createdFiles.find((f) => f.language === 'html') || createdFiles[0];
      setOpenTabIds((prev) => [...prev, ...createdFiles.map((f) => f.id)]);
      setActiveFileId(htmlFile.id);
      if (htmlFile.language === 'html') {
        setPreviewFileId(htmlFile.id);
      }
    }

    showToast(`Created program folder "${folderName}"`);
  };

  const handleRenameNode = (nodeId: string, rawNewName: string) => {
    const newName = rawNewName.trim().replace(/[\\/]/g, '');
    if (!newName) return;

    const target = nodes.find((n) => n.id === nodeId);
    if (!target || target.name === newName) return;

    const duplicate = nodes.some(
      (n) =>
        n.id !== nodeId &&
        n.parentId === target.parentId &&
        n.name.toLowerCase() === newName.toLowerCase()
    );
    if (duplicate) {
      showToast(`"${newName}" already exists in this folder.`);
      return;
    }

    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              name: newName,
              language: n.type === 'file' ? detectLanguage(newName) : undefined,
            }
          : n
      )
    );
    showToast(`Renamed to ${newName}`);
  };

  const handleDeleteNode = (nodeId: string) => {
    const target = nodes.find((n) => n.id === nodeId);
    if (!target) return;

    const toRemove = new Set<string>([nodeId, ...getDescendantIds(nodeId, nodes)]);
    const remaining = nodes.filter((n) => !toRemove.has(n.id));
    setNodes(remaining);

    setOpenTabIds((prev) => {
      const next = prev.filter((id) => !toRemove.has(id));
      if (activeFileId && toRemove.has(activeFileId)) {
        setActiveFileId(next[next.length - 1] || remaining.find((n) => n.type === 'file')?.id || null);
      }
      return next;
    });

    if (selectedFolderId && toRemove.has(selectedFolderId)) {
      setSelectedFolderId(remaining.find((n) => n.type === 'folder')?.id || null);
    }

    showToast(`Deleted ${target.name}`);
  };

  const handleResetWorkspace = () => {
    setNodes(INITIAL_FILES);
    setOpenTabIds(['file-my-webpage-index', 'file-my-webpage-style']);
    setActiveFileId('file-my-webpage-index');
    setSelectedFolderId('folder-my-webpage');
    setExpandedFolders(new Set(['folder-my-webpage']));
    setPreviewFileId('file-my-webpage-index');
    setIsResetModalOpen(false);
    showToast('Workspace reset to default starter files.');
  };

  const handleLoadSampleIntoCurrent = () => {
    if (!activePreviewFile) return;
    const folderId = activePreviewFile.parentId;
    const siblingCss = nodes.find(
      (n) => n.type === 'file' && n.parentId === folderId && n.name.toLowerCase() === 'style.css'
    );

    setNodes((prev) =>
      prev.map((n) => {
        if (n.id === activePreviewFile.id) {
          return { ...n, content: SAMPLE_WEBPAGE_HTML };
        }
        if (siblingCss && n.id === siblingCss.id) {
          return { ...n, content: SAMPLE_WEBPAGE_CSS };
        }
        return n;
      })
    );
    showToast('Loaded sample PTU webpage! Try clicking Save Output PNG.');
  };

  const handleInsertSnippet = (snippet: string) => {
    if (!activeFile) {
      showToast('Open a file in the editor first to insert snippets.');
      return;
    }
    editorRef.current?.insertAtCursor(snippet);
    showToast('Inserted snippet into editor.');
  };

  const handleQuickDownloadPng = async () => {
    const iframe = iframeRef.current;
    if (!iframe || !activePreviewFile) return;

    setIsQuickCapturing(true);
    try {
      const captured = await captureOutputCanvas(iframe, previewPath, {
        ...recordSettings,
        style: 'output',
        captureArea: 'full',
        scale: 2,
      });
      const fileName = buildOutputFileName(previewPath, 'output');
      downloadCanvasAsPng(captured.canvas, fileName);
      showToast(`Downloaded ${fileName} (ready for lab record!)`);
    } catch {
      showToast('Could not capture output image. Try opening Record Sheet modal.');
    } finally {
      setIsQuickCapturing(false);
    }
  };

  const handleDownloadProjectZip = async () => {
    setIsDownloadingZip(true);
    try {
      await exportWorkspaceAsZip(nodes, allImages, 'ptu-code-lab-workspace');
      showToast('Downloaded project ZIP with all folders & images.');
    } catch {
      showToast('Failed to create project ZIP.');
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const handleNavigateRelativeHtml = useCallback(
    (href: string) => {
      if (!activePreviewFile) return;
      const target = resolveRelativeFile(activePreviewFile.parentId, href, nodes);
      if (target && target.type === 'file' && target.name.toLowerCase().endsWith('.html')) {
        setPreviewFileId(target.id);
        setActiveFileId(target.id);
        setOpenTabIds((prev) => (prev.includes(target.id) ? prev : [...prev, target.id]));
      }
    },
    [activePreviewFile, nodes]
  );

  // Compute suggested name and siblings for NewFolderModal
  const newFolderModalParentPath =
    newFolderParentId ? getNodePath(newFolderParentId, nodes) : null;

  const newFolderSiblings = useMemo(() => {
    if (newFolderParentId === undefined) return [];
    return nodes.filter((n) => n.parentId === newFolderParentId).map((n) => n.name);
  }, [nodes, newFolderParentId]);

  const suggestedFolderName = useMemo(() => {
    if (newFolderParentId) {
      const base = 'components';
      if (!newFolderSiblings.includes(base)) return base;
      let i = 2;
      while (newFolderSiblings.includes(`subfolder-${i}`)) i++;
      return `subfolder-${i}`;
    }
    let idx = rootFolderCount + 1;
    while (newFolderSiblings.includes(`program-${idx}`)) idx++;
    return `program-${idx}`;
  }, [newFolderParentId, newFolderSiblings, rootFolderCount]);

  // Active editor breadcrumb segments
  const breadcrumbParts = useMemo(
    () => (activeFile ? getNodePathParts(activeFile.id, nodes) : []),
    [activeFile, nodes]
  );

  const languageBadgeLabel = useMemo(() => {
    if (!activeFile) return 'Plain Text';
    switch (activeFile.language) {
      case 'html':
        return 'HTML';
      case 'css':
        return 'CSS';
      case 'javascript':
        return 'JavaScript';
      default:
        return 'Plain Text';
    }
  }, [activeFile]);

  return (
    <div className="flex flex-col h-screen w-screen bg-[#1e1e1e] text-[#cccccc] overflow-hidden">
      {/* TOP HEADER BAR — Authentic PTU Code Lab VS Code Dark Header */}
      <header className="h-[48px] bg-[#1e1e1e] border-b border-[#2d2d30] px-3 flex items-center justify-between gap-3 shrink-0 z-20">
        {/* Left: Sidebar Toggle + PTU Crest + Brand Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            title={sidebarOpen ? 'Hide Explorer Sidebar' : 'Show Explorer Sidebar'}
            className={`p-1.5 rounded transition-colors cursor-pointer ${
              sidebarOpen
                ? 'text-[#cccccc] hover:bg-[#2d2d30] hover:text-white'
                : 'text-[#3794ff] bg-[#094771]/50 hover:bg-[#094771]'
            }`}
          >
            <PanelLeft className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <PtuLogo size={26} />
            <div className="min-w-0 leading-tight">
              <h1 className="text-[14px] font-semibold text-white tracking-tight truncate">
                PTU Code Lab
              </h1>
              <p className="text-[11px] text-[#969696] truncate">
                HTML &amp; CSS practice workspace
              </p>
            </div>
          </div>
        </div>

        {/* Right: Clean Action Bar (How to use, Reset, Save Output PNG, Download project — NO Windows/Vercel ZIP buttons) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsHowToOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[12.5px] font-medium text-[#d4d4d4] hover:text-white hover:bg-[#2d2d30] transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#cccccc]" />
            <span>How to use</span>
          </button>

          <button
            type="button"
            onClick={() => setIsResetModalOpen(true)}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[12.5px] font-medium text-[#d4d4d4] hover:text-white hover:bg-[#2d2d30] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#cccccc]" />
            <span>Reset</span>
          </button>

          {/* Primary Lab Record Feature: Save Output as Image */}
          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            disabled={!activePreviewFile}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[12.5px] font-medium bg-[#16825d] hover:bg-[#1a986d] disabled:opacity-50 text-white border border-[#1f9d72] transition-colors cursor-pointer shadow-sm"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Save Output PNG</span>
          </button>

          {/* Primary VS Code Blue: Download Project */}
          <button
            type="button"
            onClick={handleDownloadProjectZip}
            disabled={isDownloadingZip}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-[12.5px] font-semibold bg-[#007acc] hover:bg-[#1177bb] disabled:opacity-60 text-white transition-colors cursor-pointer shadow-sm"
          >
            {isDownloadingZip ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Download project</span>
            <span className="sm:hidden">ZIP</span>
          </button>
        </div>
      </header>

      {/* MAIN THREE-PANE WORKSPACE */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        {/* 1. LEFT EXPLORER SIDEBAR */}
        {sidebarOpen && (
          <>
            <div style={{ width: `${sidebarWidth}px` }} className="h-full shrink-0">
              <ExplorerSidebar
                activeTab={sidebarTab}
                onTabChange={setSidebarTab}
                nodes={nodes}
                images={allImages}
                activeFileId={activeFileId}
                selectedFolderId={selectedFolderId}
                expandedFolders={expandedFolders}
                onToggleFolder={handleToggleFolder}
                onCollapseAll={handleCollapseAll}
                onSelectFile={handleSelectFile}
                onSelectFolder={setSelectedFolderId}
                onCreateFile={handleCreateFile}
                onOpenNewFolderModal={(parentId) => setNewFolderParentId(parentId)}
                onRenameNode={handleRenameNode}
                onDeleteNode={handleDeleteNode}
                onUploadImages={(imgs) => setCustomImages((prev) => [...prev, ...imgs])}
                onDeleteImage={(id) => {
                  setCustomImages((prev) => prev.filter((img) => img.id !== id));
                  showToast('Removed image.');
                }}
                onInsertSnippet={handleInsertSnippet}
                onOpenExportModal={() => setIsExportModalOpen(true)}
                onNotify={showToast}
              />
            </div>

            {/* Sidebar Resize Handle */}
            <div
              onMouseDown={() => setResizingTarget('sidebar')}
              className={`vsc-resizer ${resizingTarget === 'sidebar' ? 'is-resizing' : ''}`}
              title="Drag to resize sidebar"
            />
          </>
        )}

        {/* 2 + 3. CENTER EDITOR + RIGHT PREVIEW CONTAINER */}
        <div ref={mainAreaRef} className="flex flex-1 min-w-0 h-full overflow-hidden">
          {/* 2. CENTER CODE EDITOR PANE */}
          <main
            style={{ width: `${Math.round((1 - previewRatio) * 100)}%` }}
            className="flex flex-col h-full min-w-[260px] bg-[#1e1e1e] overflow-hidden"
          >
            {/* Editor Tab Strip (38px height) */}
            <div className="flex items-stretch h-[38px] bg-[#252526] border-b border-[#333333] overflow-x-auto vsc-tabs-scroll shrink-0">
              {openTabIds.map((tabId) => {
                const file = nodes.find((n) => n.id === tabId && n.type === 'file');
                if (!file) return null;
                const isActive = file.id === activeFileId;
                const parentFolder = file.parentId
                  ? nodes.find((n) => n.id === file.parentId)
                  : null;
                const showFolderDisambig =
                  (duplicateTabNames.get(file.name.toLowerCase()) || 0) > 1 && parentFolder;

                return (
                  <div
                    key={file.id}
                    onClick={() => handleSelectFile(file.id)}
                    className={`group flex items-center gap-2 px-3 border-r border-[#2d2d30] cursor-pointer text-[12.5px] shrink-0 transition-colors relative ${
                      isActive
                        ? 'bg-[#1e1e1e] text-white'
                        : 'bg-[#2d2d2d] text-[#969696] hover:bg-[#2a2a2a] hover:text-[#cccccc]'
                    }`}
                  >
                    {/* Top active accent line matching VS Code */}
                    {isActive && (
                      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-[#007acc]" />
                    )}

                    <FileIcon name={file.name} type="file" />
                    <span className="truncate max-w-[140px]">{file.name}</span>
                    {showFolderDisambig && (
                      <span className="text-[11px] text-[#858585] truncate max-w-[85px]">
                        {parentFolder.name}
                      </span>
                    )}

                    <button
                      type="button"
                      title={`Close ${file.name}`}
                      onClick={(e) => handleCloseTab(file.id, e)}
                      className={`p-0.5 rounded hover:bg-[#3e3e42] transition-opacity cursor-pointer ${
                        isActive
                          ? 'opacity-80 hover:opacity-100 text-[#cccccc]'
                          : 'opacity-0 group-hover:opacity-80 hover:!opacity-100'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}

              {/* Quick + New File Tab Button matching screenshot */}
              <button
                type="button"
                title="New file in active folder"
                onClick={handleQuickNewTabFile}
                className="inline-flex items-center justify-center px-3 text-[#969696] hover:text-white hover:bg-[#2a2d2e] transition-colors shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Editor Breadcrumb Bar (26px height) */}
            <div className="flex items-center justify-between px-3 h-[26px] bg-[#1e1e1e] border-b border-[#2b2b2b] text-[12px] text-[#a9a9a9] shrink-0">
              <div className="flex items-center gap-1 min-w-0 overflow-hidden">
                {activeFile ? (
                  breadcrumbParts.map((part, idx) => {
                    const isLast = idx === breadcrumbParts.length - 1;
                    return (
                      <React.Fragment key={`${part}-${idx}`}>
                        {idx > 0 && (
                          <ChevronRight className="w-3 h-3 text-[#6e6e6e] shrink-0" />
                        )}
                        <span
                          className={`inline-flex items-center gap-1.5 truncate ${
                            isLast ? 'text-[#e0e0e0]' : 'text-[#a9a9a9]'
                          }`}
                        >
                          {idx === 0 && breadcrumbParts.length > 1 && (
                            <Folder className="w-3.5 h-3.5 text-[#dcb67a] shrink-0" />
                          )}
                          <span className="truncate">{part}</span>
                        </span>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <span className="text-[#6e6e6e]">No file selected</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setWordWrap((w) => !w)}
                title={wordWrap ? 'Disable Word Wrap' : 'Enable Word Wrap'}
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] transition-colors cursor-pointer shrink-0 ${
                  wordWrap
                    ? 'text-[#3794ff] bg-[#094771]/35'
                    : 'text-[#858585] hover:text-[#cccccc]'
                }`}
              >
                <WrapText className="w-3 h-3" />
                <span className="hidden lg:inline">Wrap</span>
              </button>
            </div>

            {/* CodeMirror 6 Editor Surface */}
            <div className="flex-1 min-h-0 relative bg-[#1e1e1e]">
              {activeFile ? (
                <CodeEditor
                  ref={editorRef}
                  fileId={activeFile.id}
                  value={activeFile.content || ''}
                  language={activeFile.language || detectLanguage(activeFile.name)}
                  wordWrap={wordWrap}
                  onChange={handleCodeChange}
                  onCursorChange={setCursorPos}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-6 text-[#858585]">
                  <Code2 className="w-12 h-12 mb-3 opacity-30" />
                  <p className="text-[14px] text-[#cccccc] font-medium mb-1">
                    No file open in editor
                  </p>
                  <p className="text-[12px] max-w-xs mb-4">
                    Select a file from the Explorer or create a new program folder to start coding.
                  </p>
                  <button
                    type="button"
                    onClick={() => setNewFolderParentId(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[12px] font-medium bg-[#007acc] hover:bg-[#1177bb] text-white cursor-pointer"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    New Program Folder
                  </button>
                </div>
              )}
            </div>
          </main>

          {/* Center-Right Resize Handle */}
          <div
            onMouseDown={() => setResizingTarget('preview')}
            className={`vsc-resizer ${resizingTarget === 'preview' ? 'is-resizing' : ''}`}
            title="Drag to resize preview pane"
          />

          {/* 3. RIGHT LIVE PREVIEW PANE */}
          <div
            style={{ width: `${Math.round(previewRatio * 100)}%` }}
            className="h-full min-w-[260px] flex-1 overflow-hidden relative"
          >
            {/* Pointer-events shield during drag resizing so iframe doesn't swallow mousemove */}
            {resizingTarget && <div className="absolute inset-0 z-30" />}

            <PreviewPane
              iframeRef={iframeRef}
              htmlFiles={htmlFiles}
              allNodes={nodes}
              previewFileId={activePreviewFile?.id || null}
              srcDoc={previewSrcDoc}
              isBodyEmpty={previewIsEmpty}
              viewportMode={viewportMode}
              refreshKey={refreshKey}
              isQuickCapturing={isQuickCapturing}
              onSelectPreviewFile={setPreviewFileId}
              onViewportChange={setViewportMode}
              onRefresh={() => setRefreshKey((k) => k + 1)}
              onQuickDownloadPng={handleQuickDownloadPng}
              onOpenExportModal={() => setIsExportModalOpen(true)}
              onLoadSampleIntoCurrent={handleLoadSampleIntoCurrent}
              onNavigateRelativeHtml={handleNavigateRelativeHtml}
            />
          </div>
        </div>
      </div>

      {/* BOTTOM VS CODE BLUE STATUS BAR (24px) */}
      <footer className="h-[24px] bg-[#007acc] text-white px-3 flex items-center justify-between text-[11.5px] shrink-0 select-none z-20">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Code2 className="w-3.5 h-3.5" />
            Practice mode
          </span>
          <span className="hidden sm:inline opacity-90">Copy &amp; paste enabled</span>
          <span className="hidden md:inline opacity-80">
            · {rootFolderCount} program {rootFolderCount === 1 ? 'folder' : 'folders'}
          </span>
        </div>

        <div className="flex items-center gap-3.5 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1 opacity-95">
            <Check className="w-3 h-3" />
            Saved {savedTime}
          </span>
          <span className="font-mono text-[11px]">
            Ln {cursorPos.line}, Col {cursorPos.col}
          </span>
          <span className="hidden sm:inline">Spaces: 4</span>
          <span className="hidden md:inline">UTF-8</span>
          <span className="font-medium">{languageBadgeLabel}</span>
        </div>
      </footer>

      {/* MODALS */}
      <NewFolderModal
        isOpen={newFolderParentId !== undefined}
        parentFolderPath={newFolderModalParentPath}
        suggestedName={suggestedFolderName}
        existingSiblingNames={newFolderSiblings}
        onClose={() => setNewFolderParentId(undefined)}
        onCreate={handleCreateFolder}
      />

      <RecordExportModal
        isOpen={isExportModalOpen}
        iframeRef={iframeRef}
        previewPath={previewPath}
        isBodyEmpty={previewIsEmpty}
        settings={recordSettings}
        onUpdateSettings={setRecordSettings}
        onClose={() => setIsExportModalOpen(false)}
        onNotify={showToast}
      />

      <HowToUseModal isOpen={isHowToOpen} onClose={() => setIsHowToOpen(false)} />

      {/* Reset Confirmation Modal */}
      {isResetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          onClick={() => setIsResetModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-md bg-[#252526] border border-[#454545] shadow-2xl overflow-hidden text-[#cccccc]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 px-4 py-3 bg-[#1e1e1e] border-b border-[#333333]">
              <AlertTriangle className="w-4 h-4 text-[#cca700]" />
              <h3 className="text-[13px] font-semibold text-white">Reset Workspace?</h3>
            </div>
            <div className="p-4 text-[12.5px] text-[#bbbbbb] leading-relaxed">
              This will restore the default <code className="text-[#9cdcfe]">my-webpage</code>{' '}
              starter files and remove all folders you created in this browser. Tip: click{' '}
              <strong className="text-white">Download project</strong> first if you want a backup.
            </div>
            <div className="flex items-center justify-end gap-2 px-4 py-3 bg-[#1e1e1e] border-t border-[#333333]">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="px-3 py-1.5 rounded text-[12px] bg-[#2d2d30] hover:bg-[#3c3c3c] text-[#cccccc] border border-[#3e3e42] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetWorkspace}
                className="px-3.5 py-1.5 rounded text-[12px] font-semibold bg-[#c53030] hover:bg-[#dc2626] text-white cursor-pointer"
              >
                Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle VS Code Bottom-Right Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-8 right-4 z-50 flex items-center gap-2 px-3.5 py-2 rounded bg-[#252526] border border-[#007acc] shadow-2xl text-[12px] text-white">
          <Check className="w-3.5 h-3.5 text-[#4ec9b0] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
