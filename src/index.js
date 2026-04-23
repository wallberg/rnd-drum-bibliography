/**
 * DRUM Bibliography Widget
 * Main entry point
 */

import { Bibliography } from './components/bibliography.js';
import './styles/widget.css';

/**
 * Initialize the DRUM Bibliography widget
 * @param {HTMLElement|string} container - DOM element or selector
 * @param {Object} options - Configuration options
 * @returns {Bibliography} - Bibliography instance
 */
export function init(container, options) {
  // Validate options
  if (!options.apiUrl) {
    throw new Error('apiUrl is required');
  }
  if (!options.collectionId) {
    throw new Error('collectionId is required');
  }

  // Get container element
  const containerElement = typeof container === 'string'
    ? document.querySelector(container)
    : container;

  if (!containerElement) {
    throw new Error('Container element not found');
  }

  // Create and return bibliography instance
  return new Bibliography(containerElement, options);
}

// Export for UMD build
export default { init };
