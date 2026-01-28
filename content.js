// Content script that extracts paragraphs from the current page
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "extractParagraphs") {
    console.log('Extracting paragraphs from:', window.location.href);
    
    const paragraphTexts = [];
    
    // Function to extract paragraphs from a document or shadow root
    function extractFromNode(node) {
      const paragraphs = node.querySelectorAll('p, span');
      console.log(`Found ${paragraphs.length} <p> and <span> elements in ${node === document ? 'main document' : 'shadow DOM/iframe'}`);
      
      paragraphs.forEach(p => {
        const text = p.textContent.trim();
        if (text.length > 0 && !paragraphTexts.includes(text)) {
          paragraphTexts.push(text);
          console.log(`Extracted: "${text.substring(0, 50)}..."`);
        }
      });
      
      // Also check inside shadow DOM
      const allElements = node.querySelectorAll('*');
      allElements.forEach(el => {
        if (el.shadowRoot) {
          console.log('Found shadow root in:', el.tagName);
          extractFromNode(el.shadowRoot);
        }
      });
    }
    
    // Extract from main document
    extractFromNode(document);
    
    // Also check for paragraphs in iframes (only same-origin iframes accessible)
    const iframes = document.querySelectorAll('iframe');
    if (iframes.length > 0) {
      console.log(`Found ${iframes.length} iframe(s)`);
      
      let accessibleIframes = 0;
      iframes.forEach((iframe, index) => {
        try {
          const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
          console.log(`✓ Accessed iframe ${index + 1}`);
          extractFromNode(iframeDoc);
          accessibleIframes++;
        } catch (e) {
          // Cross-origin iframes are blocked by browser security - this is normal
          console.log(`✗ Iframe ${index + 1} is cross-origin (skipped)`);
        }
      });
      
      if (accessibleIframes === 0 && iframes.length > 0) {
        console.log('Note: All iframes are cross-origin and cannot be accessed due to browser security');
      }
    }
    
    console.log(`Total unique paragraphs extracted: ${paragraphTexts.length}`);
    
    // Join all paragraphs with double line breaks
    const extractedText = paragraphTexts.join('\n\n');
    
    // Send the extracted text back to popup
    sendResponse({ text: extractedText, count: paragraphTexts.length });
  }
  
  // Handle clipboard copy request from background script (for context menu)
  if (message.action === "copyToClipboard") {
    navigator.clipboard.writeText(message.text).then(() => {
      console.log('Text copied to clipboard via context menu');
    }).catch(err => {
      console.error('Failed to copy to clipboard:', err);
    });
  }
  
  return true; // Keep the message channel open for async response
});
