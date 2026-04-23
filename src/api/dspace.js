/**
 * DSpace API Client
 * Handles communication with the DSpace REST API for fetching bibliography items
 */

export class DSpaceClient {
  constructor(apiUrl) {
    this.apiUrl = apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
  }

  /**
   * Fetch items from a collection with pagination and sorting
   * @param {string} collectionId - DSpace collection UUID
   * @param {number} page - Page number (0-indexed)
   * @param {number} size - Items per page
   * @param {string} sort - Sort field and direction (e.g., 'dc.title,ASC')
   * @param {string} query - Search query (optional)
   * @returns {Promise<{items: Array, totalElements: number}>}
   */
  async fetchItems(collectionId, page = 0, size = 10, sort = 'dc.title,ASC', query = null) {
    try {
      let url;

      if (query && query.trim()) {
        // Use search endpoint if query provided
        url = `${this.apiUrl}/api/discover/search/objects?` +
          `scope=${collectionId}&` +
          `query=${encodeURIComponent(query)}&` +
          `page=${page}&` +
          `size=${size}&` +
          `sort=${sort}`;
      } else {
        // Use collection items endpoint
        url = `${this.apiUrl}/api/core/collections/${collectionId}/items?` +
          `page=${page}&` +
          `size=${size}&` +
          `sort=${sort}`;
      }

      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`DSpace API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // Extract items from response
      const items = query ? this.extractSearchResults(data) : this.extractItems(data);
      const totalElements = data.page?.totalElements || 0;

      return {
        items: items.map(item => this.normalizeItem(item)),
        totalElements,
        totalPages: Math.ceil(totalElements / size)
      };
    } catch (error) {
      console.error('Error fetching items from DSpace:', error);
      throw error;
    }
  }

  /**
   * Extract items from collection response
   * @private
   */
  extractItems(data) {
    return data._embedded?.items || [];
  }

  /**
   * Extract items from search response
   * @private
   */
  extractSearchResults(data) {
    const searchResults = data._embedded?.searchResult?._embedded?.objects || [];
    return searchResults.map(result => result._embedded?.indexableObject).filter(Boolean);
  }

  /**
   * Normalize DSpace item to standardized format
   * @private
   */
  normalizeItem(item) {
    const metadata = item.metadata || {};

    return {
      id: item.id || item.uuid,
      title: this.getFirstMetadataValue(metadata['dc.title']),
      authors: this.getMetadataValues(metadata['dc.contributor.author'] || metadata['dc.creator']),
      date: this.getFirstMetadataValue(metadata['dc.date.issued']),
      abstract: this.getFirstMetadataValue(metadata['dc.description.abstract']),
      url: item._links?.self?.href || '',
      type: this.getFirstMetadataValue(metadata['dc.type']),
      publisher: this.getFirstMetadataValue(metadata['dc.publisher']),
      metadata: metadata
    };
  }

  /**
   * Get first value from metadata array
   * @private
   */
  getFirstMetadataValue(metadataArray) {
    if (!metadataArray || !Array.isArray(metadataArray) || metadataArray.length === 0) {
      return '';
    }
    return metadataArray[0].value || '';
  }

  /**
   * Get all values from metadata array
   * @private
   */
  getMetadataValues(metadataArray) {
    if (!metadataArray || !Array.isArray(metadataArray)) {
      return [];
    }
    return metadataArray.map(item => item.value).filter(Boolean);
  }
}
