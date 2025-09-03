'use client';

import React, { useRef, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const JoditEditor = dynamic(() => import('jodit-react'), { ssr: false });

interface TextEditorProps {
  defaultContent: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: any;
}

const TextEditor: React.FC<TextEditorProps> = ({
  defaultContent,
  onChange,
  placeholder,
  type,
}) => {
  const editor = useRef(null);
  const [content, setContent] = useState('');

  useEffect(() => {
    setContent(defaultContent || '');
  }, [defaultContent]);

  const handleBlur = (newContent: string) => {
    setContent(newContent);
    onChange(newContent);
  };

  return (
    <JoditEditor
      ref={editor}
      value={content}
      config={{
        readonly: false,
        placeholder: placeholder || '',
        height: type === 'product' ? 200 : 300,
        toolbar: true,

        buttons:
          type === 'product'
            ? [
                'paragraph', // for paragraphs
                'h1',
                'h2',
                'h3', // Headings
                '|',
                'bold',
                'italic',
                'underline', // Text formatting
                '|',
                'ul',
                'ol', // Lists
                '|',
                'table', // Insert table
                'link', // Hyperlink
                'image', // Insert image
                '|',
                'eraser',
                'undo',
                'redo', // extra controls
              ]
            : ['bold', 'italic', '|', 'ul', 'ol'],
        removeButtons: [], // leave empty to not override minimal set
        toolbarAdaptive: false,
        showCharsCounter: false,
        showWordsCounter: false,
        showXPathInStatusbar: false,
        askBeforePasteFromWord: false,
        disablePlugins: ['speechRecognition'],
        events: {
          error: () => false,
        },
      }}
      onBlur={handleBlur}
    />
  );
};

export default TextEditor;
