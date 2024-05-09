import React from 'react';

interface ExpandableContentProps {
  content: string[];
}

const ExpandableContent: React.FC<ExpandableContentProps> = ({ content }) => {
  // Parse the content string into an object
  //   const parsedContent = JSON?.parse(content);

  return (
    <tr className="expanded-row">
      <td colSpan={8}>
        <table className="logistic-table tables-font-size">
          <tbody>
            <tr>
              <th className="fw-bolder">Logistic PO ID</th>
              <th
                className="ps-8 mb-5 fw-bolder"
                style={{ paddingRight: '30px' }}
              >
                Total Amount
              </th>
              <th
                className="ps-6 mb-5 fw-bolder"
                style={{ paddingRight: '74px' }}
              >
                Created At
              </th>
              <th className="mb-5 fw-bolder">Status</th>
            </tr>
            <tr>
              <td>{content[0]}</td>
              <td className="ps-8 ">{content[1]}</td>
              <td className="ps-7 ">{content[2]}</td>
              <td className="">{content[3]}</td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  );
};

export default ExpandableContent;
