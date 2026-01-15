import React from 'react';

const NumberedPagination = ({
  current = 1,
  pages = 1,
  onPrev,
  onNext,
  onChange,
  isRTL = false,
  className = '',
}) => {
  if (!pages || pages <= 1) return null;

  const chevronLeft = isRTL ? 'fa fa-angle-right' : 'fa fa-angle-left';
  const chevronRight = isRTL ? 'fa fa-angle-left' : 'fa fa-angle-right';

  return (
    <div className={`pagination-wrapper ${className}`.trim()}>
      <ul className="custom-pagination" style={{ justifyContent: 'center', direction: isRTL ? 'rtl' : 'ltr' }}>
        <li>
          <button
            onClick={onPrev}
            disabled={current <= 1}
            className="pagination-btn"
            aria-label={t('common.previousPage', 'Previous page')}
          >
            <i className={chevronLeft}></i>
          </button>
        </li>
        {Array.from({ length: pages }).map((_, idx) => (
          <li key={idx} className={current === (idx + 1) ? 'active' : ''}>
            <button
              onClick={() => onChange?.(idx + 1)}
              className="pagination-btn"
              aria-label={`Go to page ${idx + 1}`}
            >
              {idx + 1}
            </button>
          </li>
        ))}
        <li>
          <button
            onClick={onNext}
            disabled={current >= pages}
            className="pagination-btn"
            aria-label={t('common.nextPage', 'Next page')}
          >
            <i className={chevronRight}></i>
          </button>
        </li>
      </ul>
    </div>
  );
};

export default NumberedPagination;
