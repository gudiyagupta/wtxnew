import React from 'react';
import attachFile from '../../assets/fileAttach.png';
import sendIcon from '../../assets/sendIcon.png';
import mentionIcon from '../../assets/Mention.png';
import toast from 'react-hot-toast';
import { Storage } from 'aws-amplify';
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
    
  // Upload attachements
  const handleUploadImg = async (
    e: React.ChangeEvent<HTMLInputElement>,
    state: any,
    setState: any
  ) => {
    const toastId = toast.loading('Uploading...');
    try {
      e.preventDefault();

      if (e?.target?.files && e?.target?.files?.length > 0) {
        const uploadPromises = Array.from(e?.target?.files).map(
          async (item: any) => {
            const file = item;
            const result: any = await Storage.put(
              `WTX-${Math.random().toString(36).substring(2, 15)}.${
                file.name.split('.')[1]
              }`,
              file,
              { contentType: file.type }
            );
            const url = await Storage.get(result.key, { level: 'public' });
            const ImageUrl = url.split('?')[0];

            return {
              id: result.key,
              name: result.key,
              type: file?.type.includes('application')
                ? file.type
                : file?.type.substring(0, file?.type.indexOf('/')),
              url: ImageUrl,
            };
          }
        );

        const uploadResults = await Promise.all(uploadPromises);
        const newState = [...state, ...uploadResults];
        setState(newState);
        toast.success('Uploaded');
      }
    } catch (error: any) {
      console.log('err', error);
      toast.error(error?.message);
    } finally {
      toast.dismiss(toastId);
    }
  };

  // Remove attachements
  const handleRemoveImage = (url: any, setState: any) => {
    setState((prev: any) => prev.filter((item: any) => item?.url !== url));
  };
  return (
    <div className="input-group chat-box chat-box-expanded mb-3 ps-5 d-flex flex-column">
      {media?.length > 0 && (
        <div className="d-flex pb-5 w-100  overflow-x-scroll">
          {media?.map((item: any, index: any) => (
            <div key={index} className="mx-2 position-relative">
              {item?.type === 'image' ? (
                <div className="d-flex gap-2">
                  <a href={item?.url} target="_blank">
                    <img
                      alt="product_image"
                      src={item?.url}
                      height={100}
                      width={160}
                      style={{
                        cursor: 'pointer',
                        objectFit: 'cover',
                        borderRadius: 7,
                      }}
                    />
                  </a>
                  <i
                    className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                    key={item?.id}
                    onClick={() => handleRemoveImage(item?.url, setMedia)}
                  ></i>
                </div>
              ) : item?.type === 'video' ? (
                <a
                  href={item?.url}
                  target="_blank"
                  className="d-flex gap-2 mx-2 position-relative bg-light rounded-2 text-dark"
                  key={index}
                >
                  <video
                    autoPlay
                    muted
                    loop
                    className="d-block "
                    style={{
                      width: '160px',
                      height: '100px',
                      borderRadius: '10px',
                    }}
                  >
                    <source src={item?.url} type="video/mp4" />
                  </video>
                  <i
                    className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                    key={item?.url}
                    onClick={() => handleRemoveImage(item?.url, setMedia)}
                  ></i>
                </a>
              ) : item?.type === 'application/msword' ||
                item?.type ==
                  'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ? (
                <div className="d-flex gap-2">
                  <a href={item?.url} target="_blank">
                    <img
                      alt="product_image"
                      src={
                        'https://cdn-icons-png.flaticon.com/512/3997/3997559.png'
                      }
                      height={100}
                      width={100}
                      style={{
                        cursor: 'pointer',
                        objectFit: 'contain',
                        borderRadius: 7,
                      }}
                    />
                  </a>
                  <i
                    className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                    key={item?.id}
                    onClick={() => handleRemoveImage(item?.url, setMedia)}
                  ></i>
                </div>
              ) : (
                <div className="d-flex gap-2">
                  <a href={item?.url} target="_blank">
                    <img
                      alt="product_image"
                      src={
                        'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                      }
                      height={100}
                      width={100}
                      style={{
                        cursor: 'pointer',
                        objectFit: 'contain',
                        borderRadius: 7,
                      }}
                    />
                  </a>
                  <i
                    className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                    key={item?.id}
                    onClick={() => handleRemoveImage(item?.url, setMedia)}
                  ></i>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {(mentionedPoList.length > 0 || mentionedRfqList?.length > 0) && (
        <div className="mb-3">
          <span className="mb-0 text-black ms-5">Mentions - </span>
          {mentionedPoList?.map((item: any) => (
            <span key={item} className="text-info m-0 p-0 me-2">
              @PO_ID_{item?.id}{' '}
            </span>
          ))}
          {mentionedRfqList?.map((item: any) => (
            <span key={item} className="text-info m-0 p-0 me-2">
              @RFQ_ID_{item?.id}{' '}
            </span>
          ))}
        </div>
      )}
      <div className="d-flex">
        <input
          type="text"
          className=" card flex justify-content-center form-control chat-textbox mention_class"
          value={value}
          // onInput={handleInputChange}
          onChange={(e: any) => setValue(e.target.value)}
          placeholder="Write a message..."
          onKeyUp={(event: any) => {
            if (event.key === 'Enter') {
              sendMessageHandler();
            }
          }}
        />
        <button
          className="mic-button"
          // onClick={() => setOpenRFD(true)}
          id="dropdownRFQ"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <img className="mentionIcon" src={mentionIcon.src} alt="mention" />
        </button>
        <div className="shadow-sm">
          <ul
            className="dropdown-menu message-dropdown-menu"
            aria-labelledby="dropdownRFQ"
          >
            <li>
              <a
                className="dropdown-item cursor-pointer"
                onClick={() => setOpenMessageOrder(true)}
              >
                <p className="user-option-text">Mention PO</p>
              </a>
            </li>
            <li>
              <a
                onClick={() => setOpenRFD(true)}
                className="dropdown-item cursor-pointer"
              >
                <p className="user-option-text">Mention RFQ</p>
              </a>
            </li>
          </ul>
        </div>

        <button className="mic-button">
          <input
            id="fileUpload"
            type="file"
            style={{ display: 'none' }}
            multiple
            accept="image/*, .pdf, .doc, .docx, .mp4"
            onChange={(e) => handleUploadImg(e, media, setMedia)}
          />
          <label htmlFor="fileUpload">
            <img
              className="micIcon cursor-pointer"
              src={attachFile.src}
              alt="attachement"
            />
          </label>
        </button>
        <button
          className="input-group-buttons object-fit-contain"
          onClick={sendMessageHandler}
        >
          <img className="send-button" src={sendIcon.src} alt="sendIcon" />
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
