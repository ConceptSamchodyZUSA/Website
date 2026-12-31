import React from 'react';

const SectionHeading = ({ eyebrow, title, accent, description, align = 'center' }) => (
  <div className={`section-heading ${align === 'center' ? 'section-heading--center' : ''}`}>
    <p className="eyebrow">{eyebrow}</p>
    <h2 className="section-title">
      {title} <span>{accent}</span>
    </h2>
    {description && <p className="section-lead">{description}</p>}
  </div>
);

export default SectionHeading;
