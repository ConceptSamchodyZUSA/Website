import React from 'react';
import { ArrowUp } from 'lucide-react';

const BackToTop = ({ visible, onClick }) => (
  visible && (
    <button type="button" className="back-to-top" aria-label="Wróć na górę" onClick={onClick}>
      <ArrowUp size={18} />
    </button>
  )
);

export default BackToTop;
