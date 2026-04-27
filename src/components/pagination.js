/**
 * Pagination component
 */

import { createElement } from '../utils/dom.js';

export class Pagination {
  constructor(container, onPageChange) {
    this.container = container;
    this.onPageChange = onPageChange;
    this.currentPage = 0;
    this.totalPages = 0;
  }

  /**
   * Render pagination controls
   * @param {number} currentPage - Current page (0-indexed)
   * @param {number} totalPages - Total number of pages
   */
  render(currentPage, totalPages) {
    this.currentPage = currentPage;
    this.totalPages = totalPages;

    // Clear container
    this.container.innerHTML = '';

    if (totalPages <= 1) {
      return; // No pagination needed
    }

    const paginationEl = createElement('div', { className: 'drum-pagination' });

    // Previous button
    const prevBtn = createElement(
      'button',
      {
        className: `drum-pagination-btn ${currentPage === 0 ? 'disabled' : ''}`,
        disabled: currentPage === 0,
        onClick: () => this.goToPage(currentPage - 1)
      },
      '← Previous'
    );
    paginationEl.appendChild(prevBtn);

    // Page numbers
    const pageNumbers = this.getPageNumbers(currentPage, totalPages);
    const pageNumbersContainer = createElement('div', { className: 'drum-pagination-numbers' });

    pageNumbers.forEach(pageNum => {
      if (pageNum === '...') {
        const ellipsis = createElement('span', { className: 'drum-pagination-ellipsis' }, '...');
        pageNumbersContainer.appendChild(ellipsis);
      } else {
        const pageBtn = createElement(
          'button',
          {
            className: `drum-pagination-number ${pageNum === currentPage ? 'active' : ''}`,
            onClick: () => this.goToPage(pageNum)
          },
          String(pageNum + 1) // Display as 1-indexed
        );
        pageNumbersContainer.appendChild(pageBtn);
      }
    });

    paginationEl.appendChild(pageNumbersContainer);

    // Next button
    const nextBtn = createElement(
      'button',
      {
        className: `drum-pagination-btn ${currentPage === totalPages - 1 ? 'disabled' : ''}`,
        disabled: currentPage === totalPages - 1,
        onClick: () => this.goToPage(currentPage + 1)
      },
      'Next →'
    );
    paginationEl.appendChild(nextBtn);

    this.container.appendChild(paginationEl);
  }

  /**
   * Calculate which page numbers to show
   * @private
   */
  getPageNumbers(current, total) {
    const pages = [];
    const maxVisible = 7; // Maximum number of page buttons to show

    if (total <= maxVisible) {
      // Show all pages
      for (let i = 0; i < total; i++) {
        pages.push(i);
      }
    } else {
      // Show first, last, current, and neighbors with ellipsis
      pages.push(0); // Always show first page

      if (current > 2) {
        pages.push('...');
      }

      // Show pages around current
      for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) {
        pages.push(i);
      }

      if (current < total - 3) {
        pages.push('...');
      }

      pages.push(total - 1); // Always show last page
    }

    return pages;
  }

  /**
   * Navigate to a specific page
   * @private
   */
  goToPage(page) {
    console.log('goToPage called:', {
      requestedPage: page,
      currentPage: this.currentPage,
      totalPages: this.totalPages,
      willNavigate: page >= 0 && page < this.totalPages && page !== this.currentPage
    });

    if (page >= 0 && page < this.totalPages && page !== this.currentPage) {
      this.onPageChange(page);
    }
  }
}
