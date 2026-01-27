 'use client';

 import { ReactNode, useEffect, useState } from 'react';
 import { createPortal } from 'react-dom';
 import clsx from 'clsx';

 import styles from './RightSidebarModal.module.css';

 interface RightSidebarModalProps {
   open: boolean;
   onClose: () => void;
   title?: string;
   description?: string;
   footer?: ReactNode;
   children: ReactNode;
   width?: number | string;
   className?: string;
   contentClassName?: string;
   showCloseButton?: boolean;
   closeLabel?: string;
   ariaLabel?: string;
 }

 const RightSidebarModal = ({
   open,
   onClose,
   title,
   description,
   footer,
   children,
   width,
   className,
   contentClassName,
   showCloseButton = true,
   closeLabel = 'Close',
   ariaLabel,
 }: RightSidebarModalProps) => {
  const [portalRoot, setPortalRoot] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    let root = document.querySelector(
      '[data-right-sidebar-modal-root="true"]'
    ) as HTMLDivElement | null;

    if (!root) {
      root = document.createElement('div');
      root.setAttribute('data-right-sidebar-modal-root', 'true');
      document.body.appendChild(root);
    }

    setPortalRoot(root);
  }, []);

   useEffect(() => {
     if (!open) return;

     const originalOverflow = document.body.style.overflow;
     document.body.style.overflow = 'hidden';

     return () => {
       document.body.style.overflow = originalOverflow;
     };
   }, [open]);

   if (!portalRoot || !open) {
     return null;
   }

   const widthStyle =
     typeof width !== 'undefined'
       ? ({
           '--modal-width':
             typeof width === 'number' ? `${width}px` : width,
         } as React.CSSProperties)
       : undefined;

   const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
     if (event.target === event.currentTarget) {
       onClose?.();
     }
   };

   const modalContent = (
     <div
       className={styles.overlay}
       role="dialog"
      aria-modal="true"
      aria-label={ariaLabel || title || 'Sidebar dialog'}
       onClick={handleOverlayClick}
     >
       <aside
         className={clsx(styles.panel, className)}
         style={widthStyle}
         onClick={(event) => event.stopPropagation()}
       >
         {showCloseButton && (
           <button
             type="button"
             className={styles.closeButton}
             aria-label={closeLabel}
             onClick={onClose}
           >
             <span aria-hidden="true">&times;</span>
           </button>
         )}
         {(title || description) && (
           <header className={styles.header}>
             {title && <h2 className={styles.title}>{title}</h2>}
             {description && (
               <p className={styles.description}>{description}</p>
             )}
           </header>
         )}
         <div className={clsx(styles.content, contentClassName)}>
           {children}
         </div>
         {footer && <footer className={styles.footer}>{footer}</footer>}
       </aside>
     </div>
   );

   return createPortal(modalContent, portalRoot);
 };

 export default RightSidebarModal;

