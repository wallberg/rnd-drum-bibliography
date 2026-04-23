/**
 * Sort controls component
 */

import { createElement } from '../utils/dom.js';

export class SortControls {
  constructor(container, onSort, defaultSort = 'dc.title,ASC') {
    this.container = container;
    this.onSort = onSort;
    this.currentSort = defaultSort;
    this.render();
  }

  /**
   * Render sort dropdown
   */
  render() {
    const sortContainer = createElement('div', { className: 'drum-sort' });

    const label = createElement('span', { className: 'drum-sort-label' }, 'Sort by:');

    this.select = createElement('select', {
      className: 'drum-sort-select',
      onChange: (e) => this.handleChange(e)
    });

    // Sort options
    const options = [
      { value: 'dc.title,ASC', label: 'Title (A-Z)' },
      { value: 'dc.title,DESC', label: 'Title (Z-A)' },
      { value: 'dc.date.issued,DESC', label: 'Date (Newest)' },
      { value: 'dc.date.issued,ASC', label: 'Date (Oldest)' },
      { value: 'dc.contributor.author,ASC', label: 'Author (A-Z)' },
      { value: 'dc.contributor.author,DESC', label: 'Author (Z-A)' }
    ];

    options.forEach(opt => {
      const option = createElement('option', { value: opt.value }, opt.label);
      if (opt.value === this.currentSort) {
        option.selected = true;
      }
      this.select.appendChild(option);
    });

    sortContainer.appendChild(label);
    sortContainer.appendChild(this.select);

    this.container.appendChild(sortContainer);
  }

  /**
   * Handle sort change
   */
  handleChange(event) {
    this.currentSort = event.target.value;
    this.onSort(this.currentSort);
  }
}
