// Popup script that handles the extraction and clipboard operations

// Function to extract paragraphs from HTML string
function extractParagraphsFromHTML(htmlString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  
  const elements = doc.querySelectorAll('p, span');
  const paragraphTexts = [];
  
  elements.forEach(p => {
    const text = p.textContent.trim();
    if (text.length > 0 && !paragraphTexts.includes(text)) {
      paragraphTexts.push(text);
    }
  });
  
  return {
    text: paragraphTexts.join('\n\n'),
    count: paragraphTexts.length
  };
}

// Function to show status message
function showStatus(type, message, duration = 3000) {
  const statusDiv = document.getElementById('status');
  statusDiv.className = type;
  statusDiv.textContent = message;
  
  if (duration > 0) {
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, duration);
  }
}

// Extract from current page
document.getElementById('extractPageBtn').addEventListener('click', async () => {
  try {
    // Get the active tab
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    const activeTab = tabs[0];
    
    // Send message to content script to extract paragraphs
    const response = await browser.tabs.sendMessage(activeTab.id, {
      action: "extractParagraphs"
    });
    
    if (response && response.text) {
      // Copy to clipboard
      await navigator.clipboard.writeText(response.text);
      
      // Show success message
      showStatus('success', `✓ Copied ${response.count} paragraph${response.count !== 1 ? 's' : ''} from page to clipboard!`);
    } else {
      throw new Error('No paragraphs found on this page');
    }
  } catch (error) {
    showStatus('error', `Error: ${error.message}`, 5000);
    console.error('Error extracting paragraphs:', error);
  }
});

// Extract from pasted HTML
document.getElementById('extractHtmlBtn').addEventListener('click', async () => {
  const htmlInput = document.getElementById('htmlInput');
  const htmlString = htmlInput.value.trim();
  
  if (!htmlString) {
    showStatus('error', 'Please paste some HTML first!', 3000);
    return;
  }
  
  try {
    const result = extractParagraphsFromHTML(htmlString);
    
    if (result.count === 0) {
      showStatus('error', 'No paragraphs found in the HTML!', 3000);
      return;
    }
    
    // Copy to clipboard
    await navigator.clipboard.writeText(result.text);
    
    // Show success message
    showStatus('success', `✓ Copied ${result.count} paragraph${result.count !== 1 ? 's' : ''} from HTML to clipboard!`);
    
    // Optionally clear the textarea
    // htmlInput.value = '';
  } catch (error) {
    showStatus('error', `Error: ${error.message}`, 5000);
    console.error('Error extracting paragraphs from HTML:', error);
  }
});
