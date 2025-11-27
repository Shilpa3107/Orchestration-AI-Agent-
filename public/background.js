importScripts('agent.js');

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.query) {
    processQuery(request.query, request.mode)
      .then(sendResponse)
      .catch(error => {
        console.error("Error processing query:", error);
        sendResponse({ error: "An unexpected error occurred in the agent." });
      });
    return true; // Indicates that the response is sent asynchronously
  }
});
