import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Image } from 'react-bootstrap';
import { useCMSData } from 'apps/buyer/hooks/useCmsData';

interface Officer {
  name: string;
  title: string;
  image?: string;
  content?: React.ReactNode;
}

const officers: Officer[] = [
  {
    name: 'Jeffrey P. Bezos',
    title: 'Executive Chair',
    image:
      'https://s2.q4cdn.com/299287126/files/images/officers/jeff_bezos.jpg',
    content: (
      <p style={{ marginBottom: 0 }}>
        Jeff Bezos founded Amazon.com in 1994. Amazon’s mission is to be Earth's
        most customer-centric company. Amazon offers low prices and fast
        delivery on millions of items, provides thousands of movies and TV shows
        through Prime Video, designs and builds the bestselling Kindle, Fire and
        Echo devices and Alexa voice recognition service, and empowers companies
        and governments in over 190 countries around the world with the leading
        cloud computing infrastructure through Amazon Web Services. Bezos is
        also the founder of aerospace company Blue Origin, which is working to
        lower the cost and increase the safety of spaceflight, and he is owner
        of the Washington Post. Bezos has launched two philanthropic
        organizations. The Bezos Earth Fund helps fund nonprofits preserving and
        protecting the natural world, and The Bezos Day One Fund provides grants
        to nonprofits to help homeless families and is creating a network of
        preschools in low-income communities. Bezos graduated summa cum laude,
        Phi Beta Kappa in electrical engineering and computer science from
        Princeton University in 1986, and was named TIME Magazine’s Person of
        the Year in 1999.
      </p>
    ),
  },
  {
    name: 'Andy Jassy',
    title: 'President and Chief Executive Officer',
    image:
      'https://s2.q4cdn.com/299287126/files/images/board/brianolsavsky-67_240x240.jpg',
    content: (
      <p style={{ marginBottom: 0 }}>
        Jeff Bezos founded Amazon.com in 1994. Amazon’s mission is to be Earth's
        most customer-centric company. Amazon offers low prices and fast
        delivery on millions of items, provides thousands of movies and TV shows
        through Prime Video, designs and builds the bestselling Kindle, Fire and
        Echo devices and Alexa voice recognition service, and empowers companies
        and governments in over 190 countries around the world with the leading
        cloud computing infrastructure through Amazon Web Services. Bezos is
        also the founder of aerospace company Blue Origin, which is working to
        lower the cost and increase the safety of spaceflight, and he is owner
        of the Washington Post. Bezos has launched two philanthropic
        organizations. The Bezos Earth Fund helps fund nonprofits preserving and
        protecting the natural world, and The Bezos Day One Fund provides grants
        to nonprofits to help homeless families and is creating a network of
        preschools in low-income communities. Bezos graduated summa cum laude,
        Phi Beta Kappa in electrical engineering and computer science from
        Princeton University in 1986, and was named TIME Magazine’s Person of
        the Year in 1999.
      </p>
    ),
  },
  {
    name: 'Brian T. Olsavsky',
    title: 'Senior Vice President and Chief Financial Officer',
    image:
      'https://s2.q4cdn.com/299287126/files/images/officers/jeff_bezos.jpg',
    content: (
      <p style={{ marginBottom: 0 }}>
        Jeff Bezos founded Amazon.com in 1994. Amazon’s mission is to be Earth's
        most customer-centric company. Amazon offers low prices and fast
        delivery on millions of items, provides thousands of movies and TV shows
        through Prime Video, designs and builds the bestselling Kindle, Fire and
        Echo devices and Alexa voice recognition service, and empowers companies
        and governments in over 190 countries around the world with the leading
        cloud computing infrastructure through Amazon Web Services. Bezos is
        also the founder of aerospace company Blue Origin, which is working to
        lower the cost and increase the safety of spaceflight, and he is owner
        of the Washington Post. Bezos has launched two philanthropic
        organizations. The Bezos Earth Fund helps fund nonprofits preserving and
        protecting the natural world, and The Bezos Day One Fund provides grants
        to nonprofits to help homeless families and is creating a network of
        preschools in low-income communities. Bezos graduated summa cum laude,
        Phi Beta Kappa in electrical engineering and computer science from
        Princeton University in 1986, and was named TIME Magazine’s Person of
        the Year in 1999.
      </p>
    ),
  },
  {
    name: 'Matt Garman',
    title: 'Chief Executive Officer, Amazon Web Services',
    image:
      'https://s2.q4cdn.com/299287126/files/images/board/brianolsavsky-67_240x240.jpg',
    content: (
      <p style={{ marginBottom: 0 }}>
        Jeff Bezos founded Amazon.com in 1994. Amazon’s mission is to be Earth's
        most customer-centric company. Amazon offers low prices and fast
        delivery on millions of items, provides thousands of movies and TV shows
        through Prime Video, designs and builds the bestselling Kindle, Fire and
        Echo devices and Alexa voice recognition service, and empowers companies
        and governments in over 190 countries around the world with the leading
        cloud computing infrastructure through Amazon Web Services. Bezos is
        also the founder of aerospace company Blue Origin, which is working to
        lower the cost and increase the safety of spaceflight, and he is owner
        of the Washington Post. Bezos has launched two philanthropic
        organizations. The Bezos Earth Fund helps fund nonprofits preserving and
        protecting the natural world, and The Bezos Day One Fund provides grants
        to nonprofits to help homeless families and is creating a network of
        preschools in low-income communities. Bezos graduated summa cum laude,
        Phi Beta Kappa in electrical engineering and computer science from
        Princeton University in 1986, and was named TIME Magazine’s Person of
        the Year in 1999.
      </p>
    ),
  },
];

const Officers: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
    const { data:reports, loading } = useCMSData<any>('board-members');

  const toggle = (index: number) => {
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="container py-4">
      <h3 className="fw-bold mb-3">Officers and directors</h3>
      <h5 className="mb-4">Officers</h5>

      {officers.map((officer, index) => {
        const isActive = index === activeIndex;
        return (
          <div
            key={index}
            className={`border rounded mb-2 overflow-hidden`}
            style={{
              backgroundColor: isActive ? '#232f3e' : '#f8f9fa',
              color: isActive ? '#fff' : '#000',
            }}
          >
            <button
              className="w-100 border-0 text-start d-flex justify-between align-items-center p-3 "
              onClick={() => toggle(index)}
              style={{
                backgroundColor: 'transparent',
                color: isActive ? '#fff' : '#000',
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div className="fw-bold">{officer.name}</div>
                <small>{officer.title}</small>
              </div>
              {isActive ? <ChevronUp color="#fff" /> : <ChevronDown />}
            </button>

            {isActive && officer.content && (
              <div className="px-4 pb-4 d-flex flex-column flex-md-row bg-light">
                {officer.image && (
                  <Image
                    src={officer.image}
                    alt={officer.name}
                    rounded
                    className="me-4 mb-3 mb-md-0 mt-4"
                    style={{ width: 150, height: 150, objectFit: 'cover' }}
                  />
                )}
                <div className="text-dark mt-4" style={{ maxWidth: 700 }}>
                  {officer.content}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Officers;
