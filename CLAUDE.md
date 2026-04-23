# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DRUM Bibliography Widget is a JavaScript embed widget that displays paginated bibliographies of DRUM (Digital Repository at the University of Maryland) items using the DSpace REST API. Built with vanilla JavaScript, Vite build tooling, and scoped CSS for easy embedding on any website.

## Build Commands

```bash
# Development
npm run dev          # Start Vite dev server at http://localhost:5173
                     # Open public/demo.html to test the widget

# Production
npm run build        # Build for production (output to dist/)
npm run preview      # Preview production build

# Dependencies
npm install          # Install all dependencies
```

## Testing the Widget

1. Run `npm run dev` to start the development server
2. Open http://localhost:5173/public/demo.html in your browser
3. Update `public/demo.html` with a valid DSpace API URL and collection UUID
4. Test pagination, search, and sort features
5. Check browser console for any errors

## Architecture

### Widget Initialization Flow

1. **Entry Point** (`src/index.js`): Exports `init(container, options)` function
2. **Bibliography Component** (`src/components/bibliography.js`): Main orchestrator
   - Creates UI structure (header, items container, pagination)
   - Manages state (current page, filters, sort order, items)
   - Initializes sub-components (Search, SortControls, Pagination)
   - Handles API communication via DSpaceClient
3. **Sub-components**:
   - `Pagination`: Page navigation controls
   - `Search`: Debounced search input (300ms delay)
   - `SortControls`: Sort dropdown menu

### State Management

State is managed in the Bibliography component:
```javascript
{
  items: [],              // Current page items
  totalElements: 0,       // Total items in collection
  totalPages: 0,          // Calculated total pages
  currentPage: 0,         // Current page (0-indexed)
  sortBy: string,         // Sort field and direction
  searchQuery: string     // Current search query
}
```

State changes trigger `loadItems()`, which fetches new data and re-renders the UI.

### DSpace API Integration

**DSpaceClient** (`src/api/dspace.js`) handles all API communication:

- **Base URL**: `https://api.drum.lib.umd.edu/server/api`
- **Discover Endpoint**: `/api/discover/search/objects` - Used for ALL searching and browsing
  - The `scope` parameter accepts both collection and community UUIDs
  - For browsing (no search query), use `query=*` to match all items
  - For searching, use `query={searchText}` to filter results
  - Examples from DRUM:
    - Collection: `a96d44b7-57d2-46ed-80e9-98f316a82a19`
    - Community: `14dd3089-86f9-4bac-949f-347e0c637984`
  - Example URLs:
    - Browse all: `/api/discover/search/objects?scope={uuid}&query=*&page=0&size=10`
    - Search: `/api/discover/search/objects?scope={uuid}&query=test&page=0&size=10`
- **Response Normalization**: Transforms DSpace metadata format to simplified structure

**Item Format**:
```javascript
{
  id: string,
  title: string,
  authors: string[],
  date: string,
  abstract: string,
  url: string,
  type: string,
  publisher: string,
  metadata: object        // Raw DSpace metadata
}
```

**Metadata Fields Used**:
- `dc.title` - Item title
- `dc.contributor.author` / `dc.creator` - Authors
- `dc.date.issued` - Publication date
- `dc.description.abstract` - Abstract
- `dc.identifier.uri` - DRUM handle/URI for the item
- `dc.type` - Item type
- `dc.publisher` - Publisher

### Build Configuration

**Vite Library Mode** (`vite.config.js`):
- Output formats: ES module and UMD
- CSS is inlined into JS bundle via `vite-plugin-css-injected-by-js`
- Single-file distribution for easy embedding
- Global name: `DrumBibliography` (UMD)

## Code Style

- **ES6+ syntax**: Use `const`/`let`, arrow functions, async/await
- **Functional patterns**: Prefer pure functions and composition
- **No dependencies**: Vanilla JavaScript only (runtime)
- **Scoped CSS**: All styles prefixed with `.drum-bibliography`
- **Error handling**: Always wrap API calls in try/catch
- **Event handling**: Use addEventListener, not inline handlers

## Project Structure

```
src/
  index.js              - Widget entry point and public API
  api/
    dspace.js           - DSpace REST API client
  components/
    bibliography.js     - Main component (state & orchestration)
    pagination.js       - Page navigation UI
    search.js           - Search input with debouncing
    sortControls.js     - Sort dropdown
  utils/
    dom.js              - DOM manipulation helpers
    formatter.js        - Citation and date formatting
  styles/
    widget.css          - All widget styles (scoped)
public/
  demo.html             - Demo page and integration examples
```

## Key Implementation Details

### Pagination
- Server-side pagination (items fetched per page)
- Shows ellipsis for large page counts
- Always displays first and last page numbers

### Search
- 300ms debounce to avoid excessive API calls
- Resets to page 0 on new search
- Uses DSpace search endpoint when query provided

### Citation Formatting
- APA-like style by default
- Formats: Authors (Year). *Title*. Publisher.
- Handles multiple authors with proper punctuation

### CSS Scoping
- All styles prefixed with `.drum-bibliography`
- Responsive breakpoint at 768px
- Print-friendly (hides controls, prevents page breaks in items)

## Common Tasks

### Adding a New Component
1. Create file in `src/components/`
2. Import and use DOM utilities from `src/utils/dom.js`
3. Accept container and callbacks in constructor
4. Implement `render()` method
5. Import and initialize in `bibliography.js`

### Modifying Citation Format
Edit `formatCitation()` in `src/utils/formatter.js`

### Changing API Endpoints
Update `fetchItems()` in `src/api/dspace.js`

### Styling Changes
Edit `src/styles/widget.css` - all styles must use `.drum-bibliography` prefix

## DSpace API Notes

- **Always use discover endpoint**: All requests use `/api/discover/search/objects` with `scope` parameter
- **Browse vs Search**: Use `query=*` for browsing all items, `query={text}` for searching
- API uses `page` parameter (0-indexed)
- Sort format: `{field},{direction}` (e.g., `dc.title,ASC`)
- Search/discover returns items wrapped in `_embedded.searchResult._embedded.objects`
- Each result object has the item in `_embedded.indexableObject`
- Metadata is array-based: `[{value: "..."}]`
- CORS must be configured on DSpace server for cross-origin requests
