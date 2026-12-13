import React from 'react';

export const CategoryPagination = ({ currentPage = 1, totalPages = 5, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  const changePage = (nextPage) => {
    onPageChange(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (currentPage > 1) {
      changePage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      changePage(currentPage + 1);
    }
  };

  return (
    <nav className="category-pagination-nav" aria-label="Products pagination">
      <ul className="category-pagination-list">
        {/* Previous Button */}
        <li>
          <button
            type="button"
            className="pagination-btn pagination-arrow"
            onClick={handlePrev}
            disabled={currentPage === 1}
            aria-label="Previous Page"
          >
            ‹
          </button>
        </li>

        {/* Page Numbers */}
        {pages.map((p) => (
          <li key={p}>
            <button
              type="button"
              className={`pagination-btn pagination-num ${currentPage === p ? 'active' : ''}`}
              onClick={() => changePage(p)}
              aria-current={currentPage === p ? 'page' : undefined}
            >
              {p}
            </button>
          </li>
        ))}

        {/* Next Button */}
        <li>
          <button
            type="button"
            className="pagination-btn pagination-arrow"
            onClick={handleNext}
            disabled={currentPage === totalPages}
            aria-label="Next Page"
          >
            ›
          </button>
        </li>
      </ul>
    </nav>
  );
};
