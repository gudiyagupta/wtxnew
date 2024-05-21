import React, { useState } from 'react';
import dynamic from 'next/dynamic';

// Static imports
import CloseIcon from '../../assets/Close.png';
import 'react-quill/dist/quill.snow.css';
import BackIcon from '../../assets/Chevron-left.png';
import { useRouter } from 'next/navigation';
const QuillEditor = dynamic(() => import('react-quill'), { ssr: false });

const ViewFullScreen = (props: any) => {
  const [content, _] = useState(props?.content);
  const router = useRouter();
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
    props?.setContent(newContent);
  };

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080', zIndex: 99999 }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog modal-dialog-centered modal-fullscreen-xxl-down"
          role="document"
        >
          <div className="modal-content position-relative">
            <div
              className="position-absolute d-flex align-items-center cursor-pointer"
              style={{ left: '13px', top: '13px' }}
              onClick={props.onClose}
            >
              <img src={BackIcon?.src} alt="back" className="w-20 h-20" />
              <p className="text-dark mb-0">Go Back</p>
            </div>

            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle"></h5>
            </div>
            <div className="modal-body mt-0">
              <div className="container">
                <div className="row">
                  <h4 className="text-center">
                    Packaging Requirements and additional notes
                  </h4>
                  <QuillEditor
                    value={content}
                    onChange={handleEditorChange}
                    modules={quillModules}
                    formats={quillFormats}
                    className="w-100 h-100 bg-white mt-5"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewFullScreen;
