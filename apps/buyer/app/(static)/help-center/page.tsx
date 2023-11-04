import Layout from 'apps/buyer/components/layout/layout';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Help Center - WorldTradeX',
  description: '',
};

function HelpCenter() {
  return (
    <Layout>
      <div className='position-relative'>
        <img src='https://cdn.worldtradex.com/img/success-banner.jpg' className='w-100' height={300} />
        <div className='position-absolute' style={{ top: '50%', left: '50%', transform: 'translate(-50%, -30%)' }}>
          <div className=' w-100 ms-4  d-none d-lg-block '>
            <form action='#'>
              <div className='input-group '>
                <input className='form-control rounded' type='search' placeholder='Enter a question keyword' />
                <span className='input-group-append'>
                  <button className='btn bg-white border border-start-0 ms-n10 rounded-0 rounded-end' type='button'>
                    <svg xmlns='http://www.w3.org/2000/svg' width={16} height={16} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round' className='feather feather-search'>
                      <circle cx={11} cy={11} r={8} /><line x1={21} y1={21} x2='16.65' y2='16.65' />
                    </svg>
                  </button>
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div className='container-fluid mt-5'>
        <div className='container text-center'>
          <h4><u>Learning Center</u></h4>
        </div>
      </div>
    </Layout>
  );
}

export default HelpCenter;