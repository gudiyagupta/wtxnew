'use client';

import { algolia } from '@wtx/helper';
import { searchChats } from 'apps/buyer/app/(store)/product/[id]/[sellerId]/sellerChat';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

const SearchProduct = () => {
  const router = useRouter();
  const [products, setProducts] = useState<any>();
  const [search, setSearch] = useState<string>('');
  const [searchDrop, setSearchDrop] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // useEffect(() => {
  //     handleGetProduct()
  // }, [search])

  // const handleGetProduct = async () => {
  //     if (search) {
  //         let searchProductData: any = await algolia.initIndex('product').search(search, {
  //             hitsPerPage: 10,
  //             page: 0,
  //         })
  //         setProducts(searchProductData?.hits)
  //     } else {
  //         setProducts([])
  //     }
  // }
  const changeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    localStorage.setItem('searchValue', value);
    setSearch(value);
    setSearchDrop(true);
  };
  // useEffect(() => {
  //   if (window !== undefined) {
  //     const SearchData = localStorage?.getItem('searchValue') || '';
  //     setSearch(SearchData);
  //   }
  // }, []);
  console.log('search', search);
  const onClickOutsideHandler = useCallback(
    (event: any) => {
      if (searchDrop && !inputRef?.current?.contains(event.target)) {
        inputRef.current?.blur();
        setSearchDrop(false);
      }
    },
    [searchDrop]
  );

  const handleGotoProduct = (productId: string) => {
    setSearchDrop(false);
    // window.location.href = `/product/${productId}`
  };

  useEffect(() => {
    document.addEventListener('visibilitychange', onClickOutsideHandler);
    window.addEventListener('click', onClickOutsideHandler);

    const timer = setTimeout(async () => {
      if (search.length > 0 && searchDrop) {
        setSearchDrop(true);
        let searchProductData: any = await algolia
          .initIndex('product')
          .search(search, {
            hitsPerPage: 1000,
            page: 0,
          });
        setProducts(searchProductData?.hits);
      } else {
        setProducts([]);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [search, onClickOutsideHandler, searchDrop]);

  useEffect(() => {
    const escClose = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setSearch('');
        setSearchDrop(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', escClose);
    return () => {
      window.removeEventListener('keydown', escClose);
    };
  }, []);

  return (
    <section className="position-relative">
      {/* <form action='#'> */}
      <div className="search_bar">
        <input
          className="form-control rounded"
          type="search"
          ref={inputRef}
          onKeyPress={(e: any) => {
            if (e.key === 'Enter') {
              if (search.length) {
                window.location.href = `/search-page/${search}`;
              }
               // GTI
              // search.length && routerr.push(`/search-page/${search}`);
            }
          }}
          onChange={changeHandler}
          onFocus={changeHandler}
          placeholder="Search"
        />
        <div
          className="search_icon cursor-pointer"
          onClick={() => {
            if (search.length) {
              window.location.href = `/search-page/${search}`;
            }
          }}
          // GTI
          // search.length && routerr.push(`/search-page/${search}`);
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#767676"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="feather feather-search"
          >
            <circle cx={11} cy={11} r={8} />
            <line x1={21} y1={21} x2="16.65" y2="16.65" />
          </svg>
        </div>
      </div>
      {/* {products?.length > 0 && searchDrop && (
        <section
          className="rounded search_dropdown" 
        >
          {products?.map((item: any, index: number) => (
            <div
              className="item"
              key={index}
              onClick={() => handleGotoProduct(item?.id)}
            >
              {item?.name}
            </div>
          ))}
        </section>
      )} */}
      {/* </form> */}
    </section>
  );
};

export default SearchProduct;
