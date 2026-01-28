// Background script for context menu

console.log('Background script loaded!');

// Create context menu on installation
browser.runtime.onInstalled.addListener(() => {
  console.log('Creating context menu...');
  browser.contextMenus.create({
    id: "extract-paragraphs",
    title: "Extract Paragraphs",
    contexts: ["page", "selection"]
  }, () => {
    if (browser.runtime.lastError) {
      console.error('Context menu error:', browser.runtime.lastError);
    } else {
      console.log('Context menu created successfully!');
    }
  });
});

// Also create on startup (in case onInstalled doesn't fire)
browser.contextMenus.create({
  id: "extract-paragraphs",
  title: "Extract Paragraphs",
  contexts: ["page", "selection"]
}, () => {
  if (browser.runtime.lastError) {
    console.log('Context menu already exists or error:', browser.runtime.lastError.message);
  } else {
    console.log('Context menu created on startup!');
  }
});

// Handle context menu click
browser.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "extract-paragraphs") {
    try {
      // First, ensure content script is injected (in case it wasn't loaded yet)
      try {
        await browser.tabs.executeScript(tab.id, {
          file: "content.js",
          runAt: "document_idle"
        });
        console.log('Content script injected');
      } catch (e) {
        // Content script might already be loaded, that's okay
        console.log('Content script may already be loaded:', e.message);
      }
      
      // Small delay to ensure script is ready
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Send message to content script to extract paragraphs
      const response = await browser.tabs.sendMessage(tab.id, {
        action: "extractParagraphs"
      });
      
      if (response && response.text) {
        // Copy to clipboard - we need to use the offscreen API or a content script
        // For Firefox, we'll send it back to the content script to copy
        await browser.tabs.sendMessage(tab.id, {
          action: "copyToClipboard",
          text: response.text
        });
        
        // Show notification
        browser.notifications.create({
          type: "basic",
          iconUrl: browser.runtime.getURL("icons/icon-48.png"),
          title: "Paragraph Extractor",
          message: `✓ Copied ${response.count} paragraph${response.count !== 1 ? 's' : ''} to clipboard!`
        });
      } else {
        throw new Error('No paragraphs found on this page');
      }
    } catch (error) {
      console.error('Error extracting paragraphs:', error);
      
      let errorMsg = error.message;
      if (error.message.includes('Missing host permission')) {
        errorMsg = 'Cannot access this page (restricted by Firefox)';
      }
      
      browser.notifications.create({
        type: "basic",
        iconUrl: browser.runtime.getURL("icons/icon-48.png"),
        title: "Paragraph Extractor - Error",
        message: errorMsg
      });
    }
  }
});
