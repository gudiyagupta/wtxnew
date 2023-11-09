"use client"

import { useEffect, useState } from "react";

const HeaderCartCounter = () => {

    const [cartItems, setCartItems] = useState<string[]>([]);

    useEffect(() => {
        const storedCartItems: string | null = localStorage.getItem('cartItems');
        if (storedCartItems) {
            const parsedCartItems: string[] = JSON.parse(storedCartItems);
            setCartItems(parsedCartItems);
        }
    }, []);


    return (
        <>
            <div className="list-inline-item me-9">
                <a className="text-muted position-relative " href='/cart' role="button" aria-controls="offcanvasRight">
                    <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="feather feather-shopping-bag">
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1={3} y1={6} x2={21} y2={6} />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark">
                        <span className="">{cartItems?.length}</span>
                    </span>
                </a>

            </div>
        </>
    )
}

export default HeaderCartCounter
