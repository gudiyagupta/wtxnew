'use client'

import { useRef, useState, useEffect } from 'react'
import dynamic from 'next/dynamic'

const JoditEditor = dynamic(() => import('jodit-react'), { ssr: false })

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  error?: string
  required?: boolean
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Type here',
  label,
  error,
  required = false
}) => {
  const editor = useRef(null)
  const [content, setContent] = useState(value || '')

  useEffect(() => {
    setContent(value || '')
  }, [value])

  const handleBlur = (newContent: string) => {
    setContent(newContent)
    onChange(newContent)
  }

  return (
    <div className='rfq-form-field'>
      {label && (
        <label className='rfq-field-label'>
          {label} {required && <span className='text-danger'>*</span>}
        </label>
      )}
      {error && (
        <div className='rfq-error-message'>
          <i className='bi bi-exclamation-triangle-fill'></i>
          <span>{error}</span>
        </div>
      )}
      <div className='rfq-textarea-wrapper'>
        <JoditEditor
          ref={editor}
          value={content}
          config={{
            readonly: false,
            placeholder: placeholder,
            height: 300,
            toolbar: true,
            buttons: [
              'bold',
              'italic',
              'underline',
              'strikethrough',
              '|',
              'ul',
              'ol',
              '|',
              'outdent',
              'indent',
              '|',
              'font',
              'fontsize',
              'brush',
              'paragraph',
              '|',
              'image',
              'link',
              '|',
              'align',
              '|',
              'undo',
              'redo',
              '|',
              'hr',
              'eraser',
              'copyformat',
              '|',
              'fullsize',
              'selectall',
              'print',
              '|',
              'source',
              '|',
              'table',
              '|',
              'symbol',
              '|',
              'spellcheck'
            ],
            toolbarAdaptive: false,
            showCharsCounter: false,
            showWordsCounter: false,
            showXPathInStatusbar: false,
            askBeforePasteFromWord: false,
            disablePlugins: ['speechRecognition'],
            events: {
              error: () => false
            }
          }}
          onBlur={handleBlur}
        />
      </div>
    </div>
  )
}

export default RichTextEditor

