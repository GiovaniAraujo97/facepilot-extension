/**
 * FacePilot Background Service Worker (Manifest V3)
 * Handles extension lifecycle, storage, and communication between popup and content scripts
 */

console.log('[FacePilot] Background Service Worker initialized');

// Initialize storage with default settings on install
chrome.runtime.onInstalled.addListener((details) => {
  console.log('[FacePilot] Extension installed/updated:', details.reason);
  
  // Set default settings
  chrome.storage.sync.set({
    visionEnabled: true,
    voiceEnabled: false,
    accessibilityMode: false,
    language: 'pt-BR',
    textSize: 'normal',
    startOnBrowserOpen: false,
    notifications: true
  });
});

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[FacePilot] Message received:', message);
  
  switch (message.type) {
    case 'GET_SETTINGS':
      chrome.storage.sync.get(null, (settings) => {
        sendResponse({ success: true, data: settings });
      });
      return true; // Keep channel open for async response

    case 'UPDATE_SETTINGS':
      chrome.storage.sync.set(message.payload, () => {
        sendResponse({ success: true });
      });
      return true;

    case 'START_TRACKING':
      console.log('[FacePilot] Starting face tracking...');
      sendResponse({ success: true, message: 'Face tracking started' });
      break;

    case 'STOP_TRACKING':
      console.log('[FacePilot] Stopping face tracking...');
      sendResponse({ success: true, message: 'Face tracking stopped' });
      break;

    case 'FACE_CLICK':
      console.log('[FacePilot] FACE_CLICK request:', message.payload);
      sendResponse({ success: true, message: 'Face click forwarded' });
      break;

    case 'CLOSE_TAB':
      if (sender.tab?.id) {
        chrome.tabs.remove(sender.tab.id, () => {
          if (chrome.runtime.lastError) {
            console.error('[FacePilot] Error closing tab:', chrome.runtime.lastError);
            sendResponse({ success: false, error: chrome.runtime.lastError.message });
            return;
          }

          sendResponse({ success: true, message: 'Tab closed' });
        });
      } else {
        sendResponse({ success: false, error: 'Tab ID is not available' });
      }
      return true;

    default:
      console.warn('[FacePilot] Unknown message type:', message.type);
      sendResponse({ success: false, error: 'Unknown message type' });
  }
});

// Handle alarms for periodic tasks
if (chrome.alarms) {
  chrome.alarms.onAlarm.addListener((alarm) => {
    console.log('[FacePilot] Alarm triggered:', alarm.name);
  });
} else {
  console.warn('[FacePilot] chrome.alarms not available');
}
