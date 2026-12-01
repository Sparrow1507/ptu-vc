import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
} from '@codemirror/view';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from '@codemirror/commands';
import {
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentOnInput,
  indentUnit,
  HighlightStyle,
  syntaxHighlighting,
} from '@codemirror/language';
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { tags as t } from '@lezer/highlight';
import { CursorPosition, FileLanguage } from '../types/workspace';

export interface CodeEditorHandle {
  insertAtCursor: (text: string) => void;
  focus: () => void;
}

interface CodeEditorProps {
  fileId: string;
  value: string;
  language: FileLanguage;
  wordWrap: boolean;
  onChange: (newValue: string) => void;
  onCursorChange: (pos: CursorPosition) => void;
}

// Authentic VS Code Dark+ syntax highlighting palette matching PTU Code Lab
const vscodeDarkPlusHighlight = HighlightStyle.define([
  { tag: t.comment, color: '#6a9955', fontStyle: 'italic' },
  { tag: t.documentMeta, color: '#6a9955' },
  { tag: t.processingInstruction, color: '#6a9955' },
  { tag: t.meta, color: '#6a9955' },
  { tag: t.angleBracket, color: '#808080' },
  { tag: t.tagName, color: '#4ec9b0' },
  { tag: t.attributeName, color: '#9cdcfe' },
  { tag: t.attributeValue, color: '#ce9178' },
  { tag: t.string, color: '#ce9178' },
  { tag: t.special(t.string), color: '#ce9178' },
  { tag: t.keyword, color: '#569cd6' },
  { tag: t.controlKeyword, color: '#c586c0' },
  { tag: t.operator, color: '#d4d4d4' },
  { tag: t.punctuation, color: '#d4d4d4' },
  { tag: t.propertyName, color: '#9cdcfe' },
  { tag: t.variableName, color: '#9cdcfe' },
  { tag: t.definition(t.variableName), color: '#9cdcfe' },
  { tag: t.function(t.variableName), color: '#dcdcaa' },
  { tag: t.function(t.propertyName), color: '#dcdcaa' },
  { tag: t.className, color: '#d7ba7d' },
  { tag: t.typeName, color: '#4ec9b0' },
  { tag: t.number, color: '#b5cea8' },
  { tag: t.bool, color: '#569cd6' },
  { tag: t.null, color: '#569cd6' },
  { tag: t.atom, color: '#ce9178' },
  { tag: t.unit, color: '#b5cea8' },
  { tag: t.color, color: '#ce9178' },
  { tag: t.content, color: '#d4d4d4' },
  { tag: t.invalid, color: '#f44747' },
]);

const vscodeDarkTheme = EditorView.theme(
  {
    '&': {
      color: '#d4d4d4',
      backgroundColor: '#1e1e1e',
      height: '100%',
    },
    '.cm-content': {
      caretColor: '#aeafad',
      paddingTop: '10px',
      paddingBottom: '40px',
    },
    '.cm-line': {
      paddingLeft: '4px',
      paddingRight: '16px',
    },
    '&.cm-focused .cm-matchingBracket, &.cm-focused .cm-nonmatchingBracket': {
      backgroundColor: '#00640033',
      outline: '1px solid #888888',
    },
  },
  { dark: true }
);

function getLanguageExtension(lang: FileLanguage) {
  switch (lang) {
    case 'html':
      return html({ autoCloseTags: true, matchClosingTags: true });
    case 'css':
      return css();
    case 'javascript':
      return javascript();
    default:
      return [];
  }
}

export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(
  ({ fileId, value, language, wordWrap, onChange, onCursorChange }, ref) => {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const viewRef = useRef<EditorView | null>(null);
    const langCompartment = useRef(new Compartment());
    const wrapCompartment = useRef(new Compartment());
    const onChangeRef = useRef(onChange);
    const onCursorRef = useRef(onCursorChange);
    const isExternalSyncRef = useRef(false);

    onChangeRef.current = onChange;
    onCursorRef.current = onCursorChange;

    useImperativeHandle(ref, () => ({
      insertAtCursor: (text: string) => {
        const view = viewRef.current;
        if (!view) return;
        const { from, to } = view.state.selection.main;
        view.dispatch({
          changes: { from, to, insert: text },
          selection: { anchor: from + text.length },
        });
        view.focus();
      },
      focus: () => {
        viewRef.current?.focus();
      },
    }));

    // Recreate editor state cleanly when switching files so undo history stays per-file session
    useEffect(() => {
      const parent = hostRef.current;
      if (!parent) return;

      const updateListener = EditorView.updateListener.of((update) => {
        if (update.docChanged && !isExternalSyncRef.current) {
          onChangeRef.current(update.state.doc.toString());
        }
        if (update.selectionSet || update.docChanged) {
          const head = update.state.selection.main.head;
          const line = update.state.doc.lineAt(head);
          onCursorRef.current({
            line: line.number,
            col: head - line.from + 1,
          });
        }
      });

      const foldMarkerDom = (open: boolean) => {
        const span = document.createElement('span');
        span.textContent = open ? '⌄' : '›';
        span.style.fontSize = '12px';
        span.style.lineHeight = '1';
        span.style.opacity = open ? '0.75' : '0.95';
        return span;
      };

      const state = EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          history(),
          foldGutter({ markerDOM: foldMarkerDom }),
          drawSelection(),
          dropCursor(),
          EditorState.allowMultipleSelections.of(true),
          indentOnInput(),
          indentUnit.of('    '),
          bracketMatching(),
          closeBrackets(),
          autocompletion(),
          rectangularSelection(),
          crosshairCursor(),
          highlightActiveLine(),
          highlightSelectionMatches(),
          vscodeDarkTheme,
          syntaxHighlighting(vscodeDarkPlusHighlight),
          langCompartment.current.of(getLanguageExtension(language)),
          wrapCompartment.current.of(wordWrap ? EditorView.lineWrapping : []),
          keymap.of([
            indentWithTab,
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...searchKeymap,
            ...historyKeymap,
            ...foldKeymap,
            ...completionKeymap,
          ]),
          updateListener,
        ],
      });

      const view = new EditorView({
        state,
        parent,
      });

      viewRef.current = view;

      // Initialize cursor status cleanly
      const line = view.state.doc.lineAt(0);
      onCursorRef.current({ line: line.number, col: 1 });

      return () => {
        view.destroy();
        viewRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fileId]);

    // Sync external value updates (e.g., reset or template insertion) without losing editor instance
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const currentDoc = view.state.doc.toString();
      if (currentDoc !== value) {
        isExternalSyncRef.current = true;
        view.dispatch({
          changes: { from: 0, to: currentDoc.length, insert: value },
        });
        isExternalSyncRef.current = false;
      }
    }, [value]);

    // Dynamically update language extension if file was renamed
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: langCompartment.current.reconfigure(getLanguageExtension(language)),
      });
    }, [language]);

    // Dynamically update word wrap setting
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: wrapCompartment.current.reconfigure(
          wordWrap ? EditorView.lineWrapping : []
        ),
      });
    }, [wordWrap]);

    return (
      <div
        ref={hostRef}
        className="w-full h-full overflow-hidden bg-[#1e1e1e]"
        data-testid="code-editor"
      />
    );
  }
);

CodeEditor.displayName = 'CodeEditor';
