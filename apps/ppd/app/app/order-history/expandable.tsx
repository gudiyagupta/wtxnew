import React from 'react';

interface ExpandableContentProps {
  content: string[];
}

const ExpandableContent: React.FC<ExpandableContentProps> = ({ content }) => {
  // Parse the content string into an object
  //   const parsedContent = JSON?.parse(content);

  return (
    <tr className="expanded-row">
      <td colSpan={4}>
        <table className="logistic-table">
          <tbody>
            <tr>
              <th className='fw-bolder fs-5'>Logistic PO ID</th>
              <th className="ps-7 mb-5 fw-bolder fs-5">Total Amount</th>
              <th className="ps-7 mb-5 fw-bolder fs-5">Created At</th>
              <th className="ps-7 mb-5 fw-bolder fs-5">Status</th>
            </tr>
            <tr>
              <td>{content[0]}</td>
              <td className='ps-7 '>{content[1]}</td>
              <td>{content[2]}</td>
              <td className='ps-7 '>{content[3]}</td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  );
};

export default ExpandableContent;
