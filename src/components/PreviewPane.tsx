import React, { useEffect } from 'react';
import {
  Eye,
  Monitor,
  Tablet,
  Smartphone,
  RotateCw,
  ChevronDown,
  Camera,
  Loader2,
  Sparkles,
  Code2,
} from 'lucide-react';
import { FileNode, ViewportMode } from '../types/workspace';
import { getNodePath } from '../utils/fileSystem';

interface PreviewPaneProps {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  htmlFiles: FileNode[];
  allNodes: FileNode[];
  previewFileId: string | null;
  srcDoc: string;
  isBodyEmpty: boolean;
  viewportMode: ViewportMode;
  refreshKey: number;
  isQuickCapturing: boolean;
  onSelectPreviewFile: (fileId: string) => void;
  onViewportChange: (mode: ViewportMode) => void;
  onRefresh: () => void;
  onQuickDownloadPng: () => void;
  onOpenExportModal: () => void;
  onLoadSampleIntoCurrent: () => void;
  onNavigateRelativeHtml: (href: string) => void;
}

export const PreviewPane: React.FC<PreviewPaneProps> = ({
  iframeRef,
  htmlFiles,
  allNodes,
  previewFileId,
  srcDoc,
  isBodyEmpty,
  viewportMode,
  refreshKey,
  isQuickCapturing,
  onSelectPreviewFile,
  onViewportChange,
  onRefresh,
  onQuickDownloadPng,
  onOpenExportModal,
  onLoadSampleIntoCurrent,
  onNavigateRelativeHtml,
}) => {
  const activePreviewNode = htmlFiles.find((f) => f.id === previewFileId) || htmlFiles[0] || null;
  const activePath = activePreviewNode
    ? getNodePath(activePreviewNode.id, allNodes)
    : 'No HTML file';
  const displayPath = activePath.replace(/\//g, ' / ');

  // Listen for internal <a href="..."> navigation messages from preview iframe
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'PTU_NAVIGATE_HTML' && typeof event.data.href === 'string') {
        onNavigateRelativeHtml(event.data.href);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onNavigateRelativeHtml]);

  const frameWidthStyle: React.CSSProperties =
    viewportMode === 'mobile'
      ? { width: '375px', maxWidth: '100%' }
      : viewportMode === 'tablet'
      ? { width: '768px', maxWidth: '100%' }
      : { width: '100%' };

  return (
    <section className="flex flex-col h-full bg-[#1e1e1e] border-l border-[#333333] min-w-0">
      {/* Preview Top Toolbar (matches 38px tab height) */}
      <div className="flex items-center justify-between gap-2 px-2.5 h-[38px] bg-[#252526] border-b border-[#333333] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 text-[12px] text-[#cccccc] font-medium shrink-0">
            <Eye className="w-3.5 h-3.5 text-[#3794ff]" />
            <span>Preview</span>
          </div>

          {/* HTML File Dropdown */}
          <div className="relative flex items-center min-w-0 max-w-[190px]">
            <select
              aria-label="Select HTML file to preview"
              value={activePreviewNode?.id || ''}
              onChange={(e) => onSelectPreviewFile(e.target.value)}
              disabled={htmlFiles.length === 0}
              className="appearance-none bg-[#1e1e1e] hover:bg-[#2d2d30] text-[#e0e0e0] text-[12px] pl-2.5 pr-6 py-1 rounded border border-[#3c3c3c] focus:border-[#007acc] outline-none truncate max-w-full cursor-pointer transition-colors"
            >
              {htmlFiles.length === 0 ? (
                <option value="">No HTML file</option>
              ) : (
                htmlFiles.map((file) => {
                  const fullPath = getNodePath(file.id, allNodes);
                  return (
                    <option key={file.id} value={file.id} className="bg-[#252526] text-[#e0e0e0]">
                      {htmlFiles.length > 1 ? fullPath : file.name}
                    </option>
                  );
                })
              )}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#969696] pointer-events-none absolute right-1.5" />
          </div>
        </div>

        {/* Viewport Switcher + Refresh + Quick Output PNG */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center rounded border border-[#3c3c3c] bg-[#1e1e1e] overflow-hidden">
            <button
              type="button"
              title="Desktop preview"
              onClick={() => onViewportChange('desktop')}
              className={`p-1.5 transition-colors cursor-pointer ${
                viewportMode === 'desktop'
                  ? 'bg-[#007acc] text-white'
                  : 'text-[#969696] hover:text-white hover:bg-[#2d2d30]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Tablet preview (768px)"
              onClick={() => onViewportChange('tablet')}
              className={`p-1.5 transition-colors cursor-pointer ${
                viewportMode === 'tablet'
                  ? 'bg-[#007acc] text-white'
                  : 'text-[#969696] hover:text-white hover:bg-[#2d2d30]'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Mobile preview (375px)"
              onClick={() => onViewportChange('mobile')}
              className={`p-1.5 transition-colors cursor-pointer ${
                viewportMode === 'mobile'
                  ? 'bg-[#007acc] text-white'
                  : 'text-[#969696] hover:text-white hover:bg-[#2d2d30]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            title="Refresh preview"
            onClick={onRefresh}
            className="p-1.5 rounded text-[#cccccc] hover:text-white hover:bg-[#383838] transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            title="Quick download output as PNG image"
            disabled={!activePreviewNode || isQuickCapturing}
            onClick={onQuickDownloadPng}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11.5px] font-medium bg-[#16825d] hover:bg-[#1a986d] disabled:opacity-50 text-white transition-colors cursor-pointer"
          >
            {isQuickCapturing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Camera className="w-3.5 h-3.5" />
            )}
            <span className="hidden xl:inline">PNG</span>
          </button>
        </div>
      </div>

      {/* Preview Breadcrumb / Meta Strip (matches 26px editor breadcrumb height) */}
      <div className="flex items-center justify-between px-3 h-[26px] bg-[#1e1e1e] border-b border-[#2b2b2b] text-[11.5px] text-[#858585] shrink-0">
        <span className="truncate font-mono text-[11px]">{displayPath}</span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenExportModal}
            className="text-[11px] text-[#4ec9b0] hover:underline cursor-pointer"
          >
            Record Sheet
          </button>
          <span className="text-[#444]">·</span>
          <span>
            {viewportMode === 'desktop'
              ? 'Fit / Auto refresh'
              : viewportMode === 'tablet'
              ? '768px / Auto refresh'
              : '375px / Auto refresh'}
          </span>
        </div>
      </div>

      {/* Rendered Output Canvas */}
      <div
        className={`flex-1 relative overflow-auto flex justify-center ${
          viewportMode === 'desktop' ? 'bg-white' : 'bg-[#181818] p-4'
        }`}
      >
        {!activePreviewNode ? (
          <div className="flex flex-col items-center justify-center h-full w-full bg-white text-[#4b5563] p-6 text-center">
            <Code2 className="w-10 h-10 text-[#9ca3af] mb-3" />
            <h3 className="text-[16px] font-semibold text-[#1f2937] mb-1">
              No HTML file in workspace
            </h3>
            <p className="text-[13px] text-[#6b7280] max-w-xs">
              Create an <code className="bg-[#f3f4f6] px-1.5 py-0.5 rounded">index.html</code> file
              inside a folder to preview your output live.
            </p>
          </div>
        ) : (
          <div
            style={frameWidthStyle}
            className={`relative h-full bg-white transition-all duration-200 ${
              viewportMode !== 'desktop'
                ? 'shadow-2xl border border-[#3e3e42] rounded overflow-hidden'
                : ''
            }`}
          >
            <iframe
              key={`${activePreviewNode.id}-${refreshKey}`}
              ref={iframeRef}
              title={`Live Preview — ${activePath}`}
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
              className="w-full h-full border-0 bg-white block"
            />

            {/* Empty <body> state overlay matching the screenshot */}
            {isBodyEmpty && (
              <div className="absolute inset-0 bg-white flex flex-col items-center justify-center p-6 text-center select-none">
                <div className="text-[#9ca3af] mb-3">
                  <Code2 className="w-9 h-9 mx-auto" strokeWidth={1.6} />
                </div>
                <h3 className="text-[18px] font-semibold text-[#1f2937] mb-2">
                  Your page starts here
                </h3>
                <p className="text-[13px] text-[#6b7280] leading-relaxed">
                  Write or paste HTML inside{' '}
                  <code className="text-[#374151] font-mono bg-[#f3f4f6] px-1 py-0.5 rounded text-[12px]">
                    &lt;body&gt;
                  </code>
                  .
                </p>
                <p className="text-[13px] text-[#6b7280] mt-0.5 mb-5">
                  Your changes will appear here automatically.
                </p>

                <button
                  type="button"
                  onClick={onLoadSampleIntoCurrent}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-[12px] font-medium bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0b3b68] border border-[#cbd5e1] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#007acc]" />
                  Insert Sample Webpage
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
