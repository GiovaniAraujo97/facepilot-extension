/**
 * FacePilot Content Script (Manifest V3)
 * Injected into all web pages to provide face tracking and voice command capabilities
 */

console.log('[FacePilot] Content script loaded');

// Store tracking state
let isTracking = false;
let recognitionActive = false;

/**
 * Start face tracking on the page
 */
function startTracking() {
  if (isTracking) {
    console.log('[FacePilot] Face tracking already active');
    return;
  }

  isTracking = true;
  console.log('[FacePilot] Face tracking started');
  
  // TODO: Integrate MediaPipe FaceMesh for actual tracking
  // For now, just log the start
}

/**
 * Stop face tracking
 */
function stopTracking() {
  if (!isTracking) {
    console.log('[FacePilot] Face tracking not active');
    return;
  }

  isTracking = false;
  console.log('[FacePilot] Face tracking stopped');
  
  // TODO: Clean up MediaPipe resources
}

/**
 * Start voice recognition
 */
function startVoiceRecognition() {
  if (recognitionActive) {
    console.log('[FacePilot] Voice recognition already active');
    return;
  }

  recognitionActive = true;
  console.log('[FacePilot] Voice recognition started');
  
  // TODO: Integrate Web Speech API for actual recognition
}

/**
 * Stop voice recognition
 */
function stopVoiceRecognition() {
  if (!recognitionActive) {
    console.log('[FacePilot] Voice recognition not active');
    return;
  }

  recognitionActive = false;
  console.log('[FacePilot] Voice recognition stopped');
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[FacePilot] Content script received message:', message);

  switch (message.type) {
    case 'START_TRACKING':
      startTracking();
      sendResponse({ success: true });
      break;

    case 'STOP_TRACKING':
      stopTracking();
      sendResponse({ success: true });
      break;

    case 'START_VOICE':
      startVoiceRecognition();
      sendResponse({ success: true });
      break;

    case 'STOP_VOICE':
      stopVoiceRecognition();
      sendResponse({ success: true });
      break;

    case 'GET_STATUS':
      sendResponse({
        success: true,
        tracking: isTracking,
        voiceRecognition: recognitionActive
      });
      break;

    case 'FACE_MOVE': {
      if (message.payload && typeof message.payload.x === 'number' && typeof message.payload.y === 'number') {
        const { x, y } = message.payload;
        const clientX = x <= 1 && y <= 1 ? Math.round(window.innerWidth * x) : x;
        const clientY = x <= 1 && y <= 1 ? Math.round(window.innerHeight * y) : y;
        const eventInit = {
          bubbles: true,
          cancelable: true,
          clientX,
          clientY,
          button: 0
        };

        const target = document.elementFromPoint(clientX, clientY);
        if (target) {
          target.dispatchEvent(new MouseEvent('mousemove', eventInit));
          sendResponse({ success: true, message: 'Face move dispatched' });
        } else {
          sendResponse({ success: false, error: 'No element at face move position' });
        }
      } else {
        sendResponse({ success: false, error: 'Invalid FACE_MOVE payload' });
      }
      break;
    }

    case 'FACE_CLICK': {
      if (message.payload && typeof message.payload.x === 'number' && typeof message.payload.y === 'number') {
        const { x, y, button } = message.payload;
        const clientX = x <= 1 && y <= 1 ? Math.round(window.innerWidth * x) : x;
        const clientY = x <= 1 && y <= 1 ? Math.round(window.innerHeight * y) : y;
        const target = document.elementFromPoint(clientX, clientY);
        const eventInit = {
          bubbles: true,
          cancelable: true,
          clientX,
          clientY,
          button
        };

        if (target) {
          target.dispatchEvent(new MouseEvent('mousemove', eventInit));
          target.dispatchEvent(new MouseEvent('mousedown', eventInit));
          target.dispatchEvent(new MouseEvent('mouseup', eventInit));
          target.dispatchEvent(new MouseEvent('click', eventInit));
          sendResponse({ success: true, message: 'Face click dispatched' });
        } else {
          sendResponse({ success: false, error: 'No element at click position' });
        }
      } else {
        sendResponse({ success: false, error: 'Invalid FACE_CLICK payload' });
      }
      break;
    }

    default:
      console.warn('[FacePilot] Unknown message in content script:', message.type);
      sendResponse({ success: false, error: 'Unknown message type' });
  }
});

// Announce to the page that FacePilot is loaded
console.log('[FacePilot] Content script ready. Window context available for face tracking.');
