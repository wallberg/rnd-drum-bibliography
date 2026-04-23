# DRUM Bibliography Widget

A JavaScript embed widget for displaying paginated bibliographies of DRUM (Digital Repository at the University of Maryland) items using the DSpace REST API.

## Features

- **Pagination**: Navigate through large collections with page controls
- **Search**: Filter bibliography entries with real-time search
- **Sorting**: Sort by title, date, or author in ascending/descending order
- **Responsive**: Mobile-friendly design that adapts to any screen size
- **Embeddable**: Easy to integrate into any website with minimal setup
- **Lightweight**: Vanilla JavaScript with no framework dependencies
- **Scoped Styles**: CSS won't conflict with your existing site styles

## Installation

### Option 1: Direct Script Include (UMD)

Download the built files from the `dist/` folder and include them in your HTML:

```html
<script src="drum-bibliography.umd.cjs"></script>
<script>
  DrumBibliography.init('#bibliography', {
    apiUrl: 'https://drum.lib.umd.edu/server',
    collectionId: 'YOUR-COLLECTION-UUID'
  });
</script>
```

### Option 2: ES Module

```javascript
import { init } from './drum-bibliography.js';

init('#bibliography', {
  apiUrl: 'https://drum.lib.umd.edu/server',
  collectionId: 'YOUR-COLLECTION-UUID'
});
```

## Usage

### Basic Example

```html
<!DOCTYPE html>
<html>
<head>
    <title>My Bibliography</title>
</head>
<body>
    <div id="bibliography"></div>

    <script src="drum-bibliography.umd.cjs"></script>
    <script>
        DrumBibliography.init('#bibliography', {
            apiUrl: 'https://drum.lib.umd.edu/server',
            collectionId: 'YOUR-COLLECTION-UUID',
            itemsPerPage: 10
        });
    </script>
</body>
</html>
```

### Configuration Options

| Option | Type | Required | Default | Description |
|--------|------|----------|---------|-------------|
| `apiUrl` | string | Yes | - | DSpace REST API base URL |
| `collectionId` | string | Yes | - | UUID of the DSpace collection |
| `itemsPerPage` | number | No | 10 | Number of items per page |
| `defaultSort` | string | No | 'dc.title,ASC' | Initial sort order |
| `enableSearch` | boolean | No | true | Show search functionality |
| `enableSort` | boolean | No | true | Show sort controls |

### Sort Options

Available sort values for `defaultSort`:
- `dc.title,ASC` - Title A-Z
- `dc.title,DESC` - Title Z-A
- `dc.date.issued,DESC` - Newest first
- `dc.date.issued,ASC` - Oldest first
- `dc.contributor.author,ASC` - Author A-Z
- `dc.contributor.author,DESC` - Author Z-A

## DSpace API Setup

### Requirements

1. **DSpace 7.x or higher** with REST API enabled
2. **CORS configured** to allow requests from your domain
3. **Collection UUID** for the items you want to display

### Finding Your Collection UUID

1. Navigate to your collection in DSpace
2. The UUID is in the URL: `https://drum.lib.umd.edu/collections/{UUID}`
3. Use this UUID in the `collectionId` option

### CORS Configuration

The widget makes cross-origin requests to the DSpace API. Ensure your DSpace server has CORS configured to allow requests from your domain.

For more information, see the [DSpace REST API documentation](https://github.com/DSpace/RestContract).

## Development

### Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/rnd-drum-bibliography.git
cd rnd-drum-bibliography

# Install dependencies
npm install
```

### Development Server

```bash
npm run dev
```

Opens a development server at `http://localhost:5173`. Edit files in `src/` and changes will hot-reload.

### Build

```bash
npm run build
```

Creates production-ready files in the `dist/` folder:
- `drum-bibliography.js` - ES module
- `drum-bibliography.umd.cjs` - UMD bundle for direct script inclusion

### Preview Production Build

```bash
npm run preview
```

Test the production build locally before deployment.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

The widget uses modern JavaScript (ES6+) and requires browsers with native ES module support.

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## Support

For questions or issues:
1. Check the demo page at `public/demo.html`
2. Review the [DSpace REST API documentation](https://github.com/DSpace/RestContract)
3. Open an issue on GitHub
