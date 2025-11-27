document.addEventListener('DOMContentLoaded', function () {
  const searchForm = document.getElementById('searchForm');
  const queryInput = document.getElementById('query');
  const submitBtn = document.getElementById('submitBtn');
  
  const resultsDiv = document.getElementById('results');
  const bestMatchText = document.getElementById('bestMatchText');
  const scoreSpan = document.getElementById('score');
  const sourceSpan = document.getElementById('source');
  const tracePanelPre = document.getElementById('tracePanel');

  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const query = queryInput.value;
    const mode = document.querySelector('input[name="mode"]:checked').value;

    if (!query) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';
    resultsDiv.style.display = 'none';

    chrome.runtime.sendMessage({ query, mode }, function (response) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Search';

      if (response.error) {
        resultsDiv.style.display = 'block';
        bestMatchText.textContent = `Error: ${response.error}`;
        scoreSpan.textContent = 'N/A';
        sourceSpan.textContent = 'N/A';
        document.querySelector('details').style.display = 'none';
      } else {
        resultsDiv.style.display = 'block';
        document.querySelector('details').style.display = 'block';

        bestMatchText.textContent = `"${response.best_match.text}"`;
        scoreSpan.textContent = response.best_match.score.toFixed(2);
        sourceSpan.textContent = response.best_match.source;
        
        const trace = {
            planner_decision: response.planner_decision,
            used_fallback_tool: response.used_fallback_tool,
            reasoning: response.trace.reasoning,
            semantic_top_k_scores: response.trace.semantic_top_k_scores,
            keyword_top_k_scores: response.trace.keyword_top_k_scores,
            latency_ms: response.trace.latency_ms
        }
        tracePanelPre.textContent = JSON.stringify(trace, null, 2);
      }
    });
  });
});
