import React, { useEffect, useState, useCallback } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  Loader2,
  Camera,
  Monitor,
  FileCheck2,
  Maximize2,
  AlertCircle,
} from 'lucide-react';
import {
  RecordCaptureArea,
  RecordExportSettings,
  RecordExportStyle,
} from '../types/workspace';
import {
  buildOutputFileName,
  captureOutputCanvas,
  CapturedOutputResult,
  copyCanvasToClipboard,
  downloadCanvasAsPng,
} from '../utils/exportOutputImage';

interface RecordExportModalProps {
  isOpen: boolean;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  previewPath: string;
  isBodyEmpty: boolean;
  settings: RecordExportSettings;
  onUpdateSettings: (next: RecordExportSettings) => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const RecordExportModal: React.FC<RecordExportModalProps> = ({
  isOpen,
  iframeRef,
  previewPath,
  isBodyEmpty,
  settings,
  onUpdateSettings,
  onClose,
  onNotify,
}) => {
  const [capturing, setCapturing] = useState(false);
  const [result, setResult] = useState<CapturedOutputResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runCapture = useCallback(async () => {
    const iframe = iframeRef.current;
    if (!iframe) {
      setError('Preview frame is not available.');
      return;
    }
    setCapturing(true);
    setError(null);
    try {
      const captured = await captureOutputCanvas(iframe, previewPath, settings);
      setResult(captured);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to capture preview output right now.'
      );
    } finally {
      setCapturing(false);
    }
  }, [iframeRef, previewPath, settings]);

  // Regenerate live PNG preview whenever modal opens or settings change (debounced)
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      runCapture();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [isOpen, runCapture]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!result) return;
    const suffix =
      settings.style === 'record-sheet'
        ? 'record'
        : settings.style === 'browser'
        ? 'preview'
        : 'output';
    const fileName = buildOutputFileName(previewPath, suffix);
    downloadCanvasAsPng(result.canvas, fileName);
    onNotify(`Saved ${fileName}`);
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await copyCanvasToClipboard(result.canvas);
      setCopied(true);
      onNotify('Output PNG copied! Paste (Ctrl+V) directly into Word or Docs.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Clipboard copy unavailable here — use Download PNG instead.');
    }
  };

  const styleOptions: Array<{
    id: RecordExportStyle;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'output',
      label: 'Clean Output',
      desc: 'Pure rendered webpage',
      icon: <Maximize2 className="w-3.5 h-3.5" />,
    },
    {
      id: 'browser',
      label: 'Browser Frame',
      desc: 'Includes folder URL bar',
      icon: <Monitor className="w-3.5 h-3.5" />,
    },
    {
      id: 'record-sheet',
      label: 'PTU Record Sheet',
      desc: 'Crest + Expt & Reg. No.',
      icon: <FileCheck2 className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-md bg-[#252526] border border-[#454545] shadow-2xl overflow-hidden text-[#cccccc]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#1e1e1e] border-b border-[#333333] shrink-0">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#4ec9b0]" />
            <div>
              <h3 className="text-[13.5px] font-semibold text-white">
                Download Output Image for Lab Record
              </h3>
              <p className="text-[11px] text-[#858585]">
                Source: <span className="font-mono text-[#9cdcfe]">{previewPath}</span>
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

        {/* Body: Left Controls + Right Live PNG Preview */}
        <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
          {/* Controls Column */}
          <div className="w-full md:w-[310px] border-b md:border-b-0 md:border-r border-[#333333] p-4 overflow-y-auto space-y-4 bg-[#252526] shrink-0">
            {isBodyEmpty && (
              <div className="flex items-start gap-2 p-2.5 rounded bg-[#3a2f1b] border border-[#735c2a] text-[11.5px] text-[#f3d19c]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Your HTML <code className="font-mono">&lt;body&gt;</code> is currently empty. Add
                  content to capture a full webpage output.
                </span>
              </div>
            )}

            {/* Layout Style */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#bbbbbb] mb-2">
                Image Style
              </label>
              <div className="space-y-1.5">
                {styleOptions.map((opt) => {
                  const active = settings.style === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, style: opt.id })}
                      className={`w-full text-left px-3 py-2 rounded border transition-colors cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-[#094771]/80 border-[#007acc] text-white'
                          : 'bg-[#1e1e1e] border-[#333333] hover:border-[#505050] text-[#cccccc]'
                      }`}
                    >
                      <span className={active ? 'text-[#4ec9b0]' : 'text-[#969696]'}>
                        {opt.icon}
                      </span>
                      <div>
                        <div className="text-[12px] font-medium leading-tight">{opt.label}</div>
                        <div className="text-[11px] text-[#969696]">{opt.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Capture Area & Quality */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#bbbbbb] mb-1.5">
                  Capture Area
                </label>
                <div className="flex rounded overflow-hidden border border-[#3e3e42] bg-[#1e1e1e]">
                  {(['full', 'viewport'] as RecordCaptureArea[]).map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, captureArea: area })}
                      className={`flex-1 py-1.5 text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                        settings.captureArea === area
                          ? 'bg-[#007acc] text-white'
                          : 'text-[#969696] hover:text-white'
                      }`}
                    >
                      {area === 'full' ? 'Full Page' : 'Viewport'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#bbbbbb] mb-1.5">
                  Quality
                </label>
                <div className="flex rounded overflow-hidden border border-[#3e3e42] bg-[#1e1e1e]">
                  {([2, 3] as Array<2 | 3>).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, scale: sc })}
                      className={`flex-1 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                        settings.scale === sc
                          ? 'bg-[#007acc] text-white'
                          : 'text-[#969696] hover:text-white'
                      }`}
                    >
                      {sc === 2 ? '2× HD' : '3× Print'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Record Sheet Header Fields */}
            {settings.style === 'record-sheet' && (
              <div className="space-y-2.5 pt-2 border-t border-[#333333]">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#bbbbbb]">
                  Lab Record Header Details
                </span>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#969696] mb-1">Expt No.</label>
                    <input
                      type="text"
                      value={settings.experimentNo}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, experimentNo: e.target.value })
                      }
                      placeholder="Expt 01"
                      className="w-full bg-[#1e1e1e] text-white text-[12px] px-2 py-1.5 rounded border border-[#3e3e42] focus:border-[#007acc] outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] text-[#969696] mb-1">Program Title</label>
                    <input
                      type="text"
                      value={settings.experimentTitle}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, experimentTitle: e.target.value })
                      }
                      placeholder={previewPath}
                      className="w-full bg-[#1e1e1e] text-white text-[12px] px-2 py-1.5 rounded border border-[#3e3e42] focus:border-[#007acc] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#969696] mb-1">
                    Student Name (optional)
                  </label>
                  <input
                    type="text"
                    value={settings.studentName}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, studentName: e.target.value })
                    }
                    placeholder="e.g., Priya Dharshini"
                    className="w-full bg-[#1e1e1e] text-white text-[12px] px-2.5 py-1.5 rounded border border-[#3e3e42] focus:border-[#007acc] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#969696] mb-1">Register No.</label>
                    <input
                      type="text"
                      value={settings.registerNo}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, registerNo: e.target.value })
                      }
                      placeholder="23CS0105"
                      className="w-full bg-[#1e1e1e] text-white text-[12px] px-2 py-1.5 rounded border border-[#3e3e42] focus:border-[#007acc] outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#969696] mb-1">Date</label>
                    <input
                      type="text"
                      value={settings.date}
                      onChange={(e) => onUpdateSettings({ ...settings, date: e.target.value })}
                      placeholder="DD/MM/YYYY"
                      className="w-full bg-[#1e1e1e] text-white text-[12px] px-2 py-1.5 rounded border border-[#3e3e42] focus:border-[#007acc] outline-none font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Live PNG Preview Stage */}
          <div className="flex-1 bg-[#181818] p-5 overflow-auto flex flex-col items-center justify-center relative min-h-[280px]">
            {capturing && (
              <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#252526]/95 border border-[#3e3e42] text-[11px] text-[#cccccc] z-10">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#007acc]" />
                Rendering PNG...
              </div>
            )}

            {error ? (
              <div className="text-center max-w-sm space-y-2">
                <AlertCircle className="w-8 h-8 text-[#f48771] mx-auto" />
                <p className="text-[12.5px] text-[#f48771]">{error}</p>
                <button
                  type="button"
                  onClick={runCapture}
                  className="px-3 py-1.5 rounded text-[12px] bg-[#2d2d30] hover:bg-[#3c3c3c] text-white cursor-pointer"
                >
                  Retry Capture
                </button>
              </div>
            ) : result ? (
              <div className="flex flex-col items-center gap-2.5 max-w-full">
                <img
                  src={result.dataUrl}
                  alt="Rendered Output PNG Preview"
                  className="max-w-full max-h-[54vh] object-contain rounded shadow-xl border border-[#333333] bg-white"
                />
                <span className="text-[11px] text-[#858585] font-mono">
                  PNG Resolution: {result.width} × {result.height} px ({settings.scale}× DPI)
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#858585]">
                <Loader2 className="w-6 h-6 animate-spin text-[#007acc]" />
                <span className="text-[12px]">Preparing high-resolution output preview...</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#1e1e1e] border-t border-[#333333] shrink-0">
          <span className="text-[11.5px] text-[#858585]">
            Tip: Attach directly into MS Word, Google Docs, or print for your PTU record notebook.
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!result || capturing}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[12px] font-medium bg-[#2d2d30] hover:bg-[#3c3c3c] disabled:opacity-50 text-[#e0e0e0] border border-[#3e3e42] transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#4ec9b0]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? 'Copied PNG!' : 'Copy Image'}
            </button>

            <button
              type="button"
              disabled={!result || capturing}
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded text-[12px] font-semibold bg-[#16825d] hover:bg-[#1a986d] disabled:opacity-50 text-white transition-colors cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
