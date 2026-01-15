// custom
import { FILE_ICONS } from 'apps/seller/utils';

interface RenderMediaProps {
  item: {
    url: string;
    type: string; // MIME type (e.g., image/png, video/mp4)
  };
  onRemove?: () => void;
}

const RenderMedia: React.FC<RenderMediaProps> = ({ item, onRemove }) => {
  const fileType = item?.type || '';
  const ext = item?.url?.split('.')?.pop()?.toLowerCase();

  return (
    <div className="position-relative mb-3 me-3">
      {/* Remove Icon */}
      {onRemove && (
        <i
          className="bi bi-x-circle-fill position-absolute top-0 end-0 m-1 cursor-pointer fs-5 z-1"
          onClick={onRemove}
        />
      )}

      {/* Media Preview */}
      <div
        style={{width:"100px", height:"100px", border:"1px solid lightgray", borderRadius:"15px"}}
      >
        {fileType?.startsWith('image') ? (
          <a href={item?.url} target="_blank" rel="noopener noreferrer">
            <img
              src={item?.url}
              alt="uploaded-image"
              height={100}
              className="w-100 rounded object-cover"
            style={{width:"100%", height:"100%", objectFit:"contain"}}

            />
          </a>
        ) : fileType?.startsWith('video') ? (
          <video height={100}  controls className="w-100 rounded"
              style={{width:"100%", height:"100%", objectFit:"contain"}}
          >
            <source src={item?.url} />
          </video>
        ) : fileType?.startsWith('audio') ? (
          <audio controls className="w-100 rounded">
            <source src={item?.url} />
          </audio>
        ) : (
          <a href={item?.url} target="_blank" rel="noopener noreferrer">
            <img
              src={FILE_ICONS?.[ext || ''] || FILE_ICONS?.default}
              alt={ext}
              height={100}
              className="w-100 rounded"
            style={{width:"100%", height:"100%", objectFit:"contain"}}

            />
          </a>
        )}
      </div>

    </div>
  );
};

export default RenderMedia;
