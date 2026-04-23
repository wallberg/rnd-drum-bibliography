/**
 * Search component with debouncing
 */

import { createElement } from '../utils/dom.js';

export class Search {
  constructor(container, onSearch) {
    this.container = container;
    this.onSearch = onSearch;
    this.debounceTimer = null;
    this.debounceDelay = 300; // milliseconds
    this.render();
  }

  /**
   * Render search input
   */
  render() {
    const searchContainer = createElement('div', { className: 'drum-search' });

    this.input = createElement('input', {
      className: 'drum-search-input',
      type: 'text',
      placeholder: 'Search bibliography...',
      onInput: (e) => this.handleInput(e)
    });

    this.clearButton = createElement(
      'button',
      {
        className: 'drum-search-clear',
        style: { display: 'none' },
        onClick: () => this.clearSearch()
      },
      '×'
    );

    searchContainer.appendChild(this.input);
    searchContainer.appendChild(this.clearButton);

    this.container.appendChild(searchContainer);
  }

  /**
   * Handle input with debouncing
   */
  handleInput(event) {
    const query = event.target.value;

    // Show/hide clear button
    this.clearButton.style.display = query ? 'block' : 'none';

    // Debounce the search
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.onSearch(query);
    }, this.debounceDelay);
  }

  /**
   * Clear search input
   */
  clearSearch() {
    this.input.value = '';
    this.clearButton.style.display = 'none';
    this.onSearch('');
  }
}
