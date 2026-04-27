/**
 * Citation and data formatting utilities
 */

/**
 * Format item as citation string (APA-like style)
 * @param {Object} item - Bibliography item
 * @returns {string}
 */
export function formatCitation(item) {
  const parts = [];

  // Authors
  if (item.authors && item.authors.length > 0) {
    parts.push(formatAuthors(item.authors));
  }

  // Date
  if (item.date) {
    const year = extractYear(item.date);
    parts.push(`(${year})`);
  }

  // Title - make it a link to the DRUM item
  if (item.title) {
    if (item.url) {
      parts.push(`<em><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a></em>`);
    } else {
      parts.push(`<em>${escapeHtml(item.title)}</em>`);
    }
  }

  // Publisher
  if (item.publisher) {
    parts.push(escapeHtml(item.publisher));
  }

  return parts.join('. ') + '.';
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string}
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Format list of authors
 * @param {Array<string>} authors
 * @returns {string}
 */
export function formatAuthors(authors) {
  if (!authors || authors.length === 0) return '';

  if (authors.length === 1) {
    return authors[0];
  } else if (authors.length === 2) {
    return `${authors[0]} & ${authors[1]}`;
  } else {
    // More than 2 authors: "First, Second, & Third"
    const lastAuthor = authors[authors.length - 1];
    const otherAuthors = authors.slice(0, -1).join(', ');
    return `${otherAuthors}, & ${lastAuthor}`;
  }
}

/**
 * Format date for display
 * @param {string} dateString
 * @returns {string}
 */
export function formatDate(dateString) {
  if (!dateString) return '';

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString; // Return original if invalid
    }
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (e) {
    return dateString;
  }
}

/**
 * Extract year from date string
 * @param {string} dateString
 * @returns {string}
 */
export function extractYear(dateString) {
  if (!dateString) return 'n.d.';

  // Try to extract 4-digit year
  const yearMatch = dateString.match(/\d{4}/);
  return yearMatch ? yearMatch[0] : dateString;
}
