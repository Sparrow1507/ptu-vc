export type FileLanguage = 'html' | 'css' | 'javascript' | 'text';

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  parentId: string | null;
  content?: string;
  language?: FileLanguage;
}

export interface LabImage {
  id: string;
  name: string;
  url: string;
  isBuiltIn: boolean;
  description: string;
}

export type SidebarTab = 'files' | 'images' | 'guide';

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export interface CursorPosition {
  line: number;
  col: number;
}

export type RecordExportStyle = 'output' | 'browser' | 'record-sheet';
export type RecordCaptureArea = 'full' | 'viewport';

export interface RecordExportSettings {
  style: RecordExportStyle;
  captureArea: RecordCaptureArea;
  scale: 2 | 3;
  studentName: string;
  registerNo: string;
  experimentNo: string;
  experimentTitle: string;
  date: string;
}

export type FolderTemplateId = 'html-css' | 'empty' | 'profile-card' | 'timetable' | 'registration-form';
