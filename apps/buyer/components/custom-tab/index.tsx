import Image from 'next/image';

const Tabs = (props: any) => {
  const { options, updateState, selectedTab, selectedTabPO, type, activeIndex } = props;

  return (
    <div>
      <ul
        className={`nav nav-tabs gap-4 display-scroll
      ${type === 'Main-tab' && 'cusom-nav-tab'}
    `}
      >
        {options.map((item: any, index: number) => {
           const isActive =
            activeIndex !== undefined
              ? activeIndex === index
              : item?.status ||
                selectedTab === index.toString() ||
                selectedTabPO === index.toString();
          return (
          <li className="nav-item " key={index}>
            <a
              className={`nav-link 
              ${
                    type === 'Main-tab'
                      ? isActive
                        ? 'custom-nav-link-active'
                        : 'custom-nav-link-not-active'
                      : isActive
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
          )}
        )}
      </ul>
    </div>
  );
};

export default Tabs;
