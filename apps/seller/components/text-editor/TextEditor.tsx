'use client';

import React, { useRef, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const JoditEditor = dynamic(() => import('jodit-react'), { ssr: false });

interface TextEditorProps {
  defaultContent: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const TextEditor: React.FC<TextEditorProps> = ({
  defaultContent,
  onChange,
  placeholder,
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
        height: 300,
        toolbar: true,
        buttons: ['bold', 'italic', '|', 'ul', 'ol'],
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
