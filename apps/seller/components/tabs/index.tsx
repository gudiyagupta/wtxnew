import React from 'react';

const Tabs = (props: any) => {
  const { options, updateState } = props;
  return (
    <div>
      <ul className="nav nav-tabs seller_tabs mt-1 tab-card">
        {options.map((item: any, index: number) => (
          <li className="nav-item tabs_item" key={index}>
            <a
              className={`nav-link ${item?.status && 'active'}`}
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
