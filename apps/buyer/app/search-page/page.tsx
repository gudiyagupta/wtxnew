'use client';
import SearchPage from './[id]/page';

const Search = () => {
  return (
    <div style={{width:"100vw", height:"calc(100vh - 90px)", marginTop:"90px", overflowY:"auto", scrollbarWidth:"none"}} className="d-flex flex-column flex-md-row gap-4 pl-2 pr-5">
      <SearchPage params={{ id: '' }} />
    </div>
  );
};

export default Search;
