/**
 * @file background.js
 * @description Chrome Extension Service Worker managing WebSocket lifecycle and tab messaging.
 */

'use strict';

const WS_URL = 'ws://localhost:8765';
const HEALTH_URL = 'http://localhost:8765/health';

let ws = null;
let activeTabId = null;
let isConnecting = false;

async function checkServerAlive() {
  try {
    const res = await fetch(HEALTH_URL, {
      method: 'GET',
      cache: 'no-cache',
      signal: AbortSignal.timeout(1500)
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function connectBridge() {
  if (isConnecting) return;
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
    return;
  }

  isConnecting = true;

  try {
    const alive = await checkServerAlive();
    if (!alive) {
      notifyTab({ type: 'STATUS', status: 'disconnected' });
      isConnecting = false;
      setTimeout(connectBridge, 2500);
      return;
    }

    ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      isConnecting = false;
      console.log('[A2G Background] Connected to local Bridge on port 8765');
      ws.send(JSON.stringify({ type: 'IDENTIFY', client: 'gemini-web' }));
      notifyTab({ type: 'STATUS', status: 'connected' });
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        notifyTab(data);
      } catch (err) {
        console.error('[A2G Background] JSON parse error:', err);
      }
    };

    ws.onclose = () => {
      console.warn('[A2G Background] Connection closed. Reconnecting in 2.5s...');
      notifyTab({ type: 'STATUS', status: 'disconnected' });
      ws = null;
      isConnecting = false;
      setTimeout(connectBridge, 2500);
    };

    ws.onerror = () => {
      if (ws) {
        try { ws.close(); } catch {}
      }
      ws = null;
      isConnecting = false;
    };
  } catch {
    ws = null;
    isConnecting = false;
    setTimeout(connectBridge, 2500);
  }
}

function notifyTab(message) {
  if (activeTabId) {
    chrome.tabs.sendMessage(activeTabId, message).catch(() => {});
  }
  chrome.tabs.query({ url: '*://gemini.google.com/*' }, (tabs) => {
    tabs.forEach((tab) => {
      chrome.tabs.sendMessage(tab.id, message).catch(() => {});
    });
  });
}

// Keep-alive ping loop for Manifest V3 Service Worker
setInterval(() => {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    connectBridge();
  }
}, 5000);

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (sender.tab) {
    activeTabId = sender.tab.id;
  }

  if (request.type === 'GET_STATUS') {
    const isConnected = ws && ws.readyState === WebSocket.OPEN;
    sendResponse({ status: isConnected ? 'connected' : 'disconnected' });
    if (!isConnected) connectBridge();
    return true;
  }

  if (request.type === 'NOTIFY') {
    if (chrome.notifications) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: request.title || 'A2G Bridge',
        message: request.message || '',
        priority: 2
      });
    }
    sendResponse({ success: true });
    return true;
  }

  if (request.type === 'SEND_TO_BRIDGE') {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(request.payload));
      sendResponse({ success: true });
    } else {
      connectBridge();
      sendResponse({ success: false, error: 'Reconnecting to Bridge server...' });
    }
    return true;
  }
});

connectBridge();
