'use client';
import attachFile from '../../assets/fileAttach.png';
import sendIcon from '../../assets/sendIcon.png';
import mentionIcon from '../../assets/Mention.png';
import toast from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import { useEffect, useRef, useState } from 'react';

interface MediaItem {
  id?: string;
  url: string;
  type: string;
}

interface ChatBoxProps {
  media: MediaItem[];
  mentionedPoList: { id: string }[];
  mentionedRfqList: { id: string }[];
  value: string;
  setValue: (value: string) => void;
  sendMessageHandler: () => void;
  setOpenMessageOrder: (open: boolean) => void;
  setOpenRFD: (open: boolean) => void;
  setMedia: React.Dispatch<React.SetStateAction<MediaItem[]>>;
}

const ChatBox: React.FC<ChatBoxProps> = ({
  media = [],
  mentionedPoList = [],
  mentionedRfqList = [],
  value,
  setValue,
  sendMessageHandler,
  setOpenMessageOrder,
  setOpenRFD,
  setMedia,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUploadImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const toastId = toast.loading('Uploading...');
    try {
      if (e.target.files?.length) {
        const uploadPromises = Array.from(e.target.files).map(async (file) => {
          const fileExtension = file.name.split('.').pop();
          const fileName = `WTX-${Math.random()
            .toString(36)
            .substring(2, 15)}.${fileExtension}`;
          const result = await Storage.put(fileName, file, {
            contentType: file.type,
          });
          const url = (
            await Storage.get(result.key, { level: 'public' })
          ).split('?')[0];
          return {
            id: result.key,
            name: result.key,
            type: file.type.split('/')[0],
            url,
          };
        });

        const uploadResults = await Promise.all(uploadPromises);
        setMedia((prev) => [...prev, ...uploadResults]);
        toast.success('Upload successful');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error?.message || 'Upload failed');
    } finally {
      toast.dismiss(toastId);
    }
  };

  const handleRemoveImage = (url: string) => {
    setMedia((prev) => prev.filter((item) => item.url !== url));
  };

  const renderMediaItem = (item: MediaItem) => {
    const isImage = item.type === 'image';
    const isVideo = item.type === 'video';
    const isWordDoc =
      item.type.includes('application/msword') ||
      item.type.includes('officedocument.wordprocessingml');
    const placeholderImg = isWordDoc
      ? 'https://cdn-icons-png.flaticon.com/512/3997/3997559.png'
      : 'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png';

    return (
      <div key={item.id} className="mx-2 position-relative">
        {isImage ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <img
              src={item.url}
              alt="attachment"
              width={160}
              height={100}
              className="rounded object-cover"
            />
          </a>
        ) : isVideo ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="d-flex position-relative bg-light rounded-2"
          >
            <video
              autoPlay
              muted
              loop
              className="rounded"
              width={160}
              height={100}
            >
              <source src={item.url} type="video/mp4" />
            </video>
          </a>
        ) : (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <img
              src={placeholderImg}
              alt="document"
              width={100}
              height={100}
              className="rounded object-contain"
            />
          </a>
        )}
        <i
          className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
          onClick={() => handleRemoveImage(item.url)}
        ></i>
      </div>
    );
  };

  return (
    <div className="input-group chat-box mb-3 ps-5 d-flex flex-column">
      {media.length > 0 && (
        <div className="d-flex pb-5 w-100 overflow-x-scroll">
          {media.map(renderMediaItem)}
        </div>
      )}

      {(mentionedPoList.length > 0 || mentionedRfqList.length > 0) && (
        <div className="mb-3">
          <span className="text-black ms-5">Mentions - </span>
          {[...mentionedPoList, ...mentionedRfqList].map(({ id }) => (
            <span key={id} className="text-info me-2">
              @{id.includes('PO') ? 'PO' : 'RFQ'}_ID_{id}
            </span>
          ))}
        </div>
      )}

      <div className="d-flex">
        <input
          type="text"
          className="form-control chat-textbox mention_class"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Write a message..."
          onKeyUp={(event) => event.key === 'Enter' && sendMessageHandler()}
        />
        <button
          type="button"
          className="mic-button"
          onClick={() => setIsDropdownOpen((prev) => !prev)}
        >
          <img className="mentionIcon" src={mentionIcon.src} alt="mention" />
        </button>
        {isDropdownOpen && (
          <ul className="dropdown-menu show position-absolute mt-2 mention-button">
            <li>
              <button
                className="dropdown-item cursor-pointer"
                onClick={() => {
                  setOpenMessageOrder(true);
                  setIsDropdownOpen(false);
                }}
              >
                Mention PO
              </button>
            </li>
            <li>
              <button
                className="dropdown-item cursor-pointer"
                onClick={() => {
                  setOpenRFD(true);
                  setIsDropdownOpen(false);
                }}
              >
                Mention RFQ
              </button>
            </li>
          </ul>
        )}

        <button className="mic-button">
          <input
            id="fileUpload"
            type="file"
            style={{ display: 'none' }}
            multiple
            accept="image/*, .pdf, .doc, .docx, .mp4"
            onChange={handleUploadImg}
          />
          <label htmlFor="fileUpload">
            <img
              className="micIcon cursor-pointer"
              src={attachFile.src}
              alt="attachment"
            />
          </label>
        </button>

        <button className="input-group-buttons" onClick={sendMessageHandler}>
          <img className="send-button" src={sendIcon.src} alt="sendIcon" />
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
