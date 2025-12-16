'use client';

import React, { useRef, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const JoditEditor = dynamic(() => import('jodit-react'), { ssr: false });

interface TextEditorProps {
  defaultContent: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'product' | 'simple';
  hideToolbar?: boolean;
}

const TextEditor: React.FC<TextEditorProps> = ({
  defaultContent,
  onChange,
  placeholder,
  type,
  hideToolbar,
}) => {
  const editor = useRef(null);
  const [content, setContent] = useState('');
  const toolbarEnabled = !hideToolbar;

  useEffect(() => {
    setContent(defaultContent || '');
  }, [defaultContent]);
    const cleanContent = (html: string) => {
    const text = html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, '').trim();
    return text.length === 0 ? '' : html;
  };
  const handleBlur = (newContent: string) => {
    const cleaned = cleanContent(newContent);
    setContent(cleaned);
    onChange(cleaned); // <-- will be '' if empty
  };

  return (
    <JoditEditor
      ref={editor}
      value={content}
      config={{
        readonly: false,
        placeholder: placeholder || '',
        height: type === 'product' ? 250 : 300,
        toolbar: toolbarEnabled,
        // toolbar buttons
        buttons: toolbarEnabled
          ? type === 'product'
            ? [
                'paragraph',
                'h1',
                'h2',
                'h3',
                '|',
                'bold',
                'italic',
                'underline',
                '|',
                'ul',
                'ol',
                '|',
                'table',
                'link',
                'image',
                '|',
                'eraser',
                'undo',
                'redo',
              ]
            : ['bold', 'italic', '|', 'ul', 'ol']
          : [],

        removeButtons: [],
        toolbarAdaptive: false,

        askBeforePasteFromWord: false,
        disablePlugins: ['speechRecognition'],

        // ✅ Character Counter
        showCharsCounter: true,
        showWordsCounter: true,
        showXPathInStatusbar: false,
        limitChars: 5000, // max characters

        // ✅ Allow pasting anything
        askBeforePasteHTML: false,

        defaultActionOnPaste: 'insert_clear_html',

        // ✅ Remove "Powered by Jodit"
        hidePoweredByJodit: true,
      }}
      onBlur={handleBlur}
    />
  );
};

export default TextEditor;
