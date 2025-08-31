import Image from 'next/image';

const Tabs = (props: any) => {
  const { options, updateState, selectedTab, selectedTabPO, type } = props;

  return (
    <div>
      <ul
        className={`nav nav-tabs gap-4 display-scroll
      ${type === 'Main-tab' && 'cusom-nav-tab'}
    `}
      >
        {options.map((item: any, index: number) => (
          <li className="nav-item " key={index}>
            <a
              className={`nav-link 
              ${
                type === 'Main-tab'
                  ? item?.status ||
                    selectedTab === index.toString() ||
                    selectedTabPO === index.toString()
                    ? 'custom-nav-link-active'
                    : 'custom-nav-link-not-active'
                  : item?.status ||
                    selectedTab === index.toString() ||
                    selectedTabPO === index.toString()
                  ? 'active'
                  : ''
              }
            `}
              aria-current="page"
              onClick={() => updateState(index)}
            >
              {item?.imgUrl && (
                <Image
                  alt="tab-icon"
                  src={item?.imgUrl}
                  height={20}
                  className={`me-1 ${
                    selectedTab === index.toString() || item?.status
                      ? 'invert-img'
                      : ''
                  }`}
                />
              )}
              {item?.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Tabs;
