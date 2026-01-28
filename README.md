# Paragraph Extractor - Firefox Extension

A simple Firefox extension that extracts all paragraphs from any webpage and copies them to your clipboard.

## Features

- Extracts all paragraph elements from the current webpage
- Automatically copies the extracted text to your clipboard
- Clean, simple interface with one-click operation
- Shows the count of extracted paragraphs

## Installation

1. Open Firefox and navigate to `about:debugging`
2. Click "This Firefox" in the left sidebar
3. Click "Load Temporary Add-on"
4. Navigate to the extension folder and select the `manifest.json` file

## Usage

1. Navigate to any webpage with paragraphs
2. Click the extension icon in your Firefox toolbar
3. Click the "Extract Paragraphs" button
4. The paragraphs will be copied to your clipboard!
5. Paste the text wherever you need it (Ctrl+V or Cmd+V)

## Files Structure

```
paragraph-extractor/
├── manifest.json       # Extension configuration
├── content.js          # Content script for extracting paragraphs
├── popup.html          # Extension popup interface
├── popup.js            # Popup logic and clipboard handling
├── icons/              # Extension icons
│   ├── icon-48.png
│   └── icon-96.png
└── README.md           # This file
```

## How It Works

1. **Content Script** (`content.js`): Runs on all webpages and listens for extraction requests. When triggered, it finds all `<p>` tags and extracts their text content.

2. **Popup Interface** (`popup.html` & `popup.js`): Provides the user interface. When you click the button, it sends a message to the content script and then copies the extracted text to your clipboard.

3. **Manifest** (`manifest.json`): Configures the extension with necessary permissions (activeTab for accessing page content, clipboardWrite for copying text).

## Permissions

- `activeTab`: Access the content of the currently active tab
- `clipboardWrite`: Write extracted text to the clipboard

## Future Enhancements

- Filter options (minimum paragraph length, exclude certain classes)
- Multiple format options (plain text, markdown, JSON)
- Save to file option
- Extract other elements (headings, lists, etc.)

## License

Free to use and modify as needed.
