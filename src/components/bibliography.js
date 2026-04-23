/**
 * Main Bibliography component
 * Orchestrates all sub-components and manages state
 */

import { DSpaceClient } from '../api/dspace.js';
import { Pagination } from './pagination.js';
import { Search } from './search.js';
import { SortControls } from './sortControls.js';
import { createElement, clearElement } from '../utils/dom.js';
import { formatCitation } from '../utils/formatter.js';

export class Bibliography {
  constructor(container, options) {
    this.container = container;
    this.options = {
      apiUrl: options.apiUrl,
      collectionId: options.collectionId,
      itemsPerPage: options.itemsPerPage || 10,
      defaultSort: options.defaultSort || 'dc.title,ASC',
      enableSearch: options.enableSearch !== false,
      enableSort: options.enableSort !== false,
      theme: options.theme || {}
    };

    // State
    this.state = {
      items: [],
      totalElements: 0,
      totalPages: 0,
      currentPage: 0,
      sortBy: this.options.defaultSort,
      searchQuery: ''
    };

    // API client
    this.apiClient = new DSpaceClient(this.options.apiUrl);

    // Initialize UI
    this.init();
  }

  /**
   * Initialize the bibliography widget
   */
  init() {
    // Add root class
    this.container.classList.add('drum-bibliography');

    // Create UI structure
    this.headerContainer = createElement('div', { className: 'drum-bibliography-header' });
    this.itemsContainer = createElement('div', { className: 'drum-bibliography-items' });
    this.paginationContainer = createElement('div', { className: 'drum-bibliography-pagination-container' });

    this.container.appendChild(this.headerContainer);
    this.container.appendChild(this.itemsContainer);
    this.container.appendChild(this.paginationContainer);

    // Initialize pagination
    this.pagination = new Pagination(this.paginationContainer, (page) => this.loadPage(page));

    // Initialize search (if enabled)
    if (this.options.enableSearch) {
      this.search = new Search(this.headerContainer, (query) => this.updateSearch(query));
    }

    // Initialize sort controls (if enabled)
    if (this.options.enableSort) {
      this.sortControls = new SortControls(
        this.headerContainer,
        (sortBy) => this.updateSort(sortBy),
        this.options.defaultSort
      );
    }

    // Initial load
    this.loadItems();
  }

  /**
   * Load items from API
   */
  async loadItems() {
    try {
      this.showLoading();

      const result = await this.apiClient.fetchItems(
        this.options.collectionId,
        this.state.currentPage,
        this.options.itemsPerPage,
        this.state.sortBy,
        this.state.searchQuery
      );

      this.state.items = result.items;
      this.state.totalElements = result.totalElements;
      this.state.totalPages = result.totalPages;

      this.renderItems();
      this.pagination.render(this.state.currentPage, this.state.totalPages);
    } catch (error) {
      this.showError(error.message);
    }
  }

  /**
   * Show loading state
   */
  showLoading() {
    clearElement(this.itemsContainer);
    const loadingEl = createElement('div', { className: 'drum-bibliography-loading' }, 'Loading bibliography...');
    this.itemsContainer.appendChild(loadingEl);
  }

  /**
   * Show error message
   */
  showError(message) {
    clearElement(this.itemsContainer);
    const errorEl = createElement(
      'div',
      { className: 'drum-bibliography-error' },
      `Error loading bibliography: ${message}`
    );
    this.itemsContainer.appendChild(errorEl);
  }

  /**
   * Render bibliography items
   */
  renderItems() {
    clearElement(this.itemsContainer);

    if (this.state.items.length === 0) {
      const emptyEl = createElement(
        'div',
        { className: 'drum-bibliography-empty' },
        'No items found.'
      );
      this.itemsContainer.appendChild(emptyEl);
      return;
    }

    const itemsList = createElement('ol', {
      className: 'drum-bibliography-list',
      start: this.state.currentPage * this.options.itemsPerPage + 1
    });

    this.state.items.forEach(item => {
      const itemEl = this.renderItem(item);
      itemsList.appendChild(itemEl);
    });

    this.itemsContainer.appendChild(itemsList);
  }

  /**
   * Render a single bibliography item
   */
  renderItem(item) {
    const li = createElement('li', { className: 'drum-bibliography-item' });

    // Citation text
    const citationHtml = formatCitation(item);
    const citationEl = createElement('div', { className: 'drum-bibliography-citation' });
    citationEl.innerHTML = citationHtml;

    li.appendChild(citationEl);

    // Abstract (if available)
    if (item.abstract) {
      const abstractEl = createElement('div', { className: 'drum-bibliography-abstract' });
      const abstractText = item.abstract.length > 300
        ? item.abstract.substring(0, 300) + '...'
        : item.abstract;
      abstractEl.textContent = abstractText;
      li.appendChild(abstractEl);
    }

    return li;
  }

  /**
   * Load a specific page
   */
  loadPage(page) {
    this.state.currentPage = page;
    this.loadItems();
  }

  /**
   * Update search query
   */
  updateSearch(query) {
    this.state.searchQuery = query;
    this.state.currentPage = 0; // Reset to first page
    this.loadItems();
  }

  /**
   * Update sort order
   */
  updateSort(sortBy) {
    this.state.sortBy = sortBy;
    this.state.currentPage = 0; // Reset to first page
    this.loadItems();
  }
}
