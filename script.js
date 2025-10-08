document.getElementById('search-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const query = document.getElementById('query-input').value.trim();
    if (!query) return;

    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = '<div class="text-center"><div class="spinner-border" role="status"><span class="visually-hidden">Loading...</span></div></div>';

    fetch(`http://localhost:5000/search?query=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                resultsDiv.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
                return;
            }
            displayResults(data);
        })
        .catch(error => {
            resultsDiv.innerHTML = '<div class="alert alert-danger">Error fetching results. Make sure the backend is running.</div>';
            console.error('Error:', error);
        });
});

function displayResults(papers) {
    const resultsDiv = document.getElementById('results');
    if (papers.length === 0) {
        resultsDiv.innerHTML = '<div class="alert alert-info">No papers found for the query.</div>';
        return;
    }

    let html = '<h2 class="mb-3">Top 10 Recommended Papers</h2>';
    papers.forEach(paper => {
        html += `
            <div class="card">
                <div class="card-body">
                    <h5 class="card-title">${paper.title}</h5>
                    <p class="card-text">${paper.abstract.substring(0, 200)}...</p>
                    <p class="card-text"><small class="text-muted">Similarity Score: ${paper.similarity_score.toFixed(4)}</small></p>
                    <a href="${paper.url}" target="_blank" class="btn btn-outline-primary">View Paper</a>
                </div>
            </div>
        `;
    });
    resultsDiv.innerHTML = html;
}
