import React from 'react';

const Tabs = (props: any) => {
  const { options, updateState, selectedTab, selectedTabPO } = props;

  return (
    <div>
      <ul className="nav nav-tabs">
        {options.map((item: any, index: number) => (
          <li className="nav-item" key={index}>
            <a
              className={`nav-link ${
                (item?.status ||
                  selectedTab === index.toString() ||
                  selectedTabPO === index.toString()) &&
                'active'
              }`}
              aria-current="page"
              onClick={() => updateState(index)}
            >
              {item?.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Tabs;
