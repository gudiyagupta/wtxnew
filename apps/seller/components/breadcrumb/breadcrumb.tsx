import Link from 'next/link';
import './breadcrumb.css';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <nav aria-label="breadcrumb" className="breadcrumb ">
      <ol className="breadcrumb-list mt-2">
        {items.map((item, index) => (
          <li key={index}>
            {item.href ? (
              <Link href={item.href} className="breadcrumb-link fw-bold fs-6">
                {item.label}
              </Link>
            ) : (
              <span className="breadcrumb-current fw-bold fs-6">{item.label}</span>
            )}
            {index < items.length - 1 && (
              <span className="breadcrumb-separator">{'>'}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
