import React from 'react';

const BRANDS = ['Dodge', 'Jeep', 'Chrysler', 'Ford', 'Chevrolet', 'Alfa Romeo', 'Fiat'];

const BrandStrip = () => (
  <div className="brand-strip">
    <div className="brand-strip-track">
      {[false, true].map((isCopy) => (
        <ul key={String(isCopy)} aria-hidden={isCopy || undefined} aria-label={isCopy ? undefined : 'Marki, które sprowadzamy'}>
          {BRANDS.map((brand) => <li key={brand}>{brand}</li>)}
        </ul>
      ))}
    </div>
  </div>
);

export default BrandStrip;
