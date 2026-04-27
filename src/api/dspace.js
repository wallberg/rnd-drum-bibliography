/**
 * DSpace API Client
 * Handles communication with the DSpace REST API for fetching bibliography items
 *
 * DRUM API Base URL: https://api.drum.lib.umd.edu/server/api
 * Documentation: https://opendata.lib.umd.edu/services/drum/#dspace-rest-api
 */

export class DSpaceClient {
  constructor(apiUrl) {
    this.apiUrl = apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
  }

  /**
   * Fetch items from a collection or community with pagination and sorting
   * @param {string} collectionId - DSpace collection or community UUID
   * @param {number} page - Page number (0-indexed)
   * @param {number} size - Items per page
   * @param {string} sort - Sort field and direction (e.g., 'dc.title,ASC')
   * @param {string} query - Search query (optional, defaults to '*' for browsing)
   * @returns {Promise<{items: Array, totalElements: number}>}
   */
  async fetchItems(collectionId, page = 0, size = 10, sort = 'dc.title,ASC', query = null) {
    try {
      // Always use the discover endpoint for both searching and browsing
      // For browsing (no search query), use '*' as the query term
      const searchQuery = (query && query.trim()) ? query : '*';

      // Use discover search endpoint with scope parameter
      // The scope parameter accepts both collection and community UUIDs
      // Example: /api/discover/search/objects?scope=a96d44b7-57d2-46ed-80e9-98f316a82a19&query=*
      const url = `${this.apiUrl}/api/discover/search/objects?` +
        `scope=${collectionId}&` +
        `query=${encodeURIComponent(searchQuery)}&` +
        `page=${page}&` +
        `size=${size}&` +
        `sort=${sort}`;

      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`DSpace API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // Extract items from search response
      const items = this.extractSearchResults(data);

      // DSpace discover endpoint returns pagination in _embedded.searchResult.page or top-level page
      const pageInfo = data.page || data._embedded?.searchResult?.page || {};
      const totalElements = pageInfo.totalElements || 0;

      // Debug logging
      console.log('DSpace API Response:', {
        itemsFound: items.length,
        totalElements,
        totalPages: Math.ceil(totalElements / size),
        pageInfo
      });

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

    // Get the DRUM handle/URI for the item
    const drumUri = this.getFirstMetadataValue(metadata['dc.identifier.uri']);

    return {
      id: item.id || item.uuid,
      title: this.getFirstMetadataValue(metadata['dc.title']),
      authors: this.getMetadataValues(metadata['dc.contributor.author'] || metadata['dc.creator']),
      date: this.getFirstMetadataValue(metadata['dc.date.issued']),
      abstract: this.getFirstMetadataValue(metadata['dc.description.abstract']),
      url: drumUri || item._links?.self?.href || '',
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
