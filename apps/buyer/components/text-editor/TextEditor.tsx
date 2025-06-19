'use client';
// third party
import { useRef, useState, useEffect } from 'react';
import JoditEditor from 'jodit-react';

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
        placeholder: placeholder || 'Start typing...',
        height: 300,
      }}
      onBlur={handleBlur}
    />
  );
};

export default TextEditor;
