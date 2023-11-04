import Layout from 'apps/buyer/components/layout/layout';
import { useState } from 'react';

// export const metadata: Metadata = {
//   title: 'Onboarding - WorldTradeX',
//   description: '',
// };
/* eslint-disable-next-line */
export interface OnboardingProps { }
const businessType = [
  {
    id: 1,
    name: 'ONLINE RETAILER'
  },
  {
    id: 2,
    name: 'OFFLINE RETAILER'
  },
  {
    id: 3,
    name: 'MANUFACTURER'
  },
  {
    id: 4,
    name: 'WHOLESALER'
  },
  {
    id: 5,
    name: 'SERVICE PROVIDER'
  },
  {
    id: 6,
    name: 'INDIVIDUAL'
  },
  {
    id: 7,
    name: 'OTHERS'
  }
]

const categoriesData = [
  { id: 1, name: 'Fruits' },
  { id: 2, name: 'Milk' },
  { id: 3, name: 'Spices' },
  { id: 4, name: 'Cocoa' },
  { id: 5, name: 'Rubber' },
  { id: 6, name: 'Food Grains' },
  { id: 7, name: 'Poultry' },
  { id: 8, name: 'Cotton' },
  { id: 9, name: 'Seeds' },
  { id: 10, name: 'Large Grains' }
]


function Onboarding(props: OnboardingProps) {
  // const [onboarding, setOnboarding] = useState(false)
  // const [activeButton, setActiveButton] = useState(null);
  // const [categoriesSelected, setCategoriesSelected] = useState<number[]>([])

  // const handleCategorySelect = (index: number) => {
  //   if (categoriesSelected.includes(index)) {
  //     const categoriesArr: number[] = categoriesSelected;
  //     categoriesArr.splice(categoriesArr.indexOf(index), 1);
  //     setCategoriesSelected(prev => [...categoriesArr])
  //   } else {
  //     setCategoriesSelected(prev => [...prev, index]);
  //   }
  // }


  // const handleButtonClick = (index: any) => {
  //   setActiveButton(index);
  // };
  return (
    <Layout>
      <h1 className='text-center'>Coming Soon</h1>
    </Layout>
    // <div className='container p-5'>
    //   <div className='onboarding-header d-flex justify-content-between w-100'>
    //     {onboarding ? <h2>Tell us more about you</h2> : <h2>Hey, John</h2>}
    //     <button className='btn btn-primary rounded-pill'>Logout</button>
    //   </div>

    //   <div className='container-sm w-100 w-lg-50 w-md-75 w-sm-100 my-10'>
    //     {onboarding ? <form>
    //       <div className='mb-3'>
    //         <label className='form-label'>Email address</label>
    //         <input type='email' className='form-control' aria-describedby='emailHelp' />
    //       </div>
    //       <div className='mb-5'>
    //         <label className='form-label'>Business Name</label>
    //         <input type='text' className='form-control' />
    //       </div>
    //       <div className='mb-5'>
    //         <label className='form-label'>Which of the following best describes your business?</label>
    //         <div className='d-flex flex-wrap gap-3'>
    //           {
    //             businessType.map((type, index) => (
    //               <button key={type.id} type='button' className={`btn btn-outline-primary rounded-pill ${activeButton === index ? 'btn-primary text-light' : ''
    //                 }`}
    //                 onClick={() => handleButtonClick(index)}>{type.name}</button>
    //             ))
    //           }
    //         </div>
    //       </div>

    //       <div className='mb-3 mt-8'>
    //         <h5>Add your top categories</h5>
    //         <label className='form-label'>Select at least 3 preferences.</label>
    //         <div className='d-flex flex-wrap gap-3'>
    //           {
    //             categoriesData.map((type, index) => (
    //               <button key={type.id} type='button' className={`btn btn-outline-primary rounded-pill ${categoriesSelected.includes(index) ? 'btn-primary text-light' : ''
    //                 }`}
    //                 onClick={() => handleCategorySelect(index)}>{type.name}</button>
    //             ))
    //           }
    //         </div>
    //       </div>


    //       <button type='submit' className='btn btn-primary rounded-pill mt-5 w-100' >Submit</button>
    //     </form>
    //       :
    //       <div className='d-flex flex-column justify-content-center align-items-center mt-20'>
    //         <p>John is not linked with any buyer profile</p>
    //         <button type='submit' className='btn btn-primary rounded-pill mt-5 w-100' onClick={() => setOnboarding(true)}>Create Buyer Profile</button>
    //       </div>
    //     }
    //   </div>

    // </div>
  );
}

export default Onboarding;