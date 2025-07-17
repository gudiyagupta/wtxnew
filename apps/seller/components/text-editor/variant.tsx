import React, { useState } from 'react';
import dynamic from 'next/dynamic';

const QuillEditor = dynamic(() => import('react-quill'), { ssr: false });

const TextEditor = ({
  defaultContent,
  setFieldValue,
  setNotes,
  placeholder,
}: any) => {
  const [content, setContent] = useState(defaultContent);

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link', 'image'],
      [{ align: [] }],
      [{ color: [] }],
      ['code-block'],
      ['clean'],
    ],
  };

  const quillFormats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'blockquote',
    'list',
    'bullet',
    'link',
    'image',
    'align',
    'color',
    'code-block',
  ];

  const handleEditorChange = (newContent: React.SetStateAction<string>) => {
    setContent(newContent);
    setNotes(newContent);
    setFieldValue('details', newContent);
  };

  return (
    <QuillEditor
      value={content}
      onChange={handleEditorChange}
      modules={quillModules}
      formats={quillFormats}
      placeholder={placeholder}
      className="w-100 h-70 mt-2 bg-white ql-container "
    />
  );
};

export default TextEditor;
