import { useEffect, useRef } from 'react';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { python } from '@codemirror/lang-python';
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { Compartment, EditorState } from '@codemirror/state';
import {
  drawSelection,
  dropCursor,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { tags } from '@lezer/highlight';

interface PythonCodeEditorProps {
  initialValue: string;
  externalSync?: { seq: number; value: string };
  onChange: (nextValue: string) => void;
  onRunShortcut: () => void;
  readOnly?: boolean;
}

const TOUCH_SYMBOLS = ['Tab', '(', ')', '"', ':', '=', '[', ']', '{', '}', '#'];

const tlpHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: '#F0884E', fontWeight: '600' },
  { tag: tags.controlKeyword, color: '#F0884E', fontWeight: '600' },
  { tag: tags.operatorKeyword, color: '#F0884E' },
  { tag: tags.definitionKeyword, color: '#F6A979', fontWeight: '600' },
  { tag: tags.string, color: '#6EE7B7' },
  { tag: tags.number, color: '#7DD3FC' },
  { tag: tags.bool, color: '#7DD3FC', fontWeight: '600' },
  { tag: tags.comment, color: '#64748B', fontStyle: 'italic' },
  { tag: tags.function(tags.variableName), color: '#FDE68A' },
  { tag: tags.variableName, color: '#E2E8F0' },
  { tag: tags.operator, color: '#94A3B8' },
  { tag: tags.punctuation, color: '#94A3B8' },
]);

const tlpEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#090D15',
      color: '#E2E8F0',
      fontSize: '15px',
      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '12px',
      overflow: 'hidden',
      height: '100%',
      transition: 'border-color 150ms ease, box-shadow 150ms ease',
    },
    '.cm-scroller': {
      overflow: 'auto',
      lineHeight: '1.6',
      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      WebkitOverflowScrolling: 'touch',
      touchAction: 'auto',
    },
    '.cm-content': {
      padding: '12px 10px',
      caretColor: '#EA7338',
      minHeight: '150px',
      userSelect: 'text',
      WebkitUserSelect: 'text',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#EA7338',
      borderLeftWidth: '2px',
    },
    '.cm-gutters': {
      backgroundColor: '#0C111B',
      color: '#5B677A',
      borderRight: '1px solid rgba(255, 255, 255, 0.06)',
      paddingLeft: '4px',
      paddingRight: '4px',
      userSelect: 'none',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(234, 115, 56, 0.06)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(234, 115, 56, 0.1)',
      color: '#F39361',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(234, 115, 56, 0.25) !important',
    },
    '&.cm-focused': {
      outline: 'none',
      borderColor: 'rgba(234, 115, 56, 0.65)',
      boxShadow: '0 0 0 3px rgba(234, 115, 56, 0.12)',
    },
  },
  { dark: true },
);

export function PythonCodeEditor({
  initialValue,
  externalSync,
  onChange,
  onRunShortcut,
  readOnly = false,
}: PythonCodeEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const readOnlyCompRef = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRunShortcut);
  const lastSyncSeqRef = useRef(0);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    onRunRef.current = onRunShortcut;
  }, [onRunShortcut]);

  useEffect(() => {
    if (!hostRef.current) return;

    const runKeymap = keymap.of([
      ...defaultKeymap,
      ...historyKeymap,
      indentWithTab,
      {
        key: 'Mod-Enter',
        run: () => {
          onRunRef.current();
          return true;
        },
      },
    ]);

    const state = EditorState.create({
      doc: initialValue,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightSpecialChars(),
        history(),
        drawSelection(),
        dropCursor(),
        indentOnInput(),
        bracketMatching(),
        highlightActiveLine(),
        EditorState.tabSize.of(4),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          autocorrect: 'off',
          autocapitalize: 'off',
          autocomplete: 'off',
          spellcheck: 'false',
        }),
        python(),
        syntaxHighlighting(tlpHighlightStyle),
        tlpEditorTheme,
        runKeymap,
        readOnlyCompRef.current.of(EditorState.readOnly.of(readOnly)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: hostRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Mount once; external value synchronization handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync explicit external resets (e.g., clicking Reset or Load into Editor)
  useEffect(() => {
    if (!externalSync || externalSync.seq === lastSyncSeqRef.current) return;
    lastSyncSeqRef.current = externalSync.seq;
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== externalSync.value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: externalSync.value },
      });
    }
  }, [externalSync]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompRef.current.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  }, [readOnly]);

  const insertToken = (token: string) => {
    const view = viewRef.current;
    if (!view) return;
    const insertText = token === 'Tab' ? '    ' : token;
    const sel = view.state.selection.main;
    view.dispatch({
      changes: { from: sel.from, to: sel.to, insert: insertText },
      selection: { anchor: sel.from + insertText.length },
    });
    view.focus();
  };

  return (
    <div className="flex h-full min-h-[210px] flex-col gap-2">
      <div ref={hostRef} className="min-h-[185px] flex-1 overflow-hidden rounded-xl" />

      {/* Mobile & Quick-Insert Python Symbol Strip */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-white/10 bg-[#0D121C] p-1.5 touch-pan-x"
        role="toolbar"
        aria-label="Python symbol bar"
      >
        {TOUCH_SYMBOLS.map((sym) => (
          <button
            key={sym}
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              insertToken(sym);
            }}
            className="min-h-[40px] min-w-[40px] shrink-0 touch-manipulation rounded-lg border border-white/10 bg-[#151C2B] px-2.5 font-mono-tech text-xs text-[#E2E8F0] transition-colors active:bg-[#EA7338] active:text-[#07080A] hover:border-[#EA7338]/70 hover:bg-[#1B2436]"
          >
            {sym}
          </button>
        ))}
      </div>
    </div>
  );
}
