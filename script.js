// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Search form submission
document.getElementById('search-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const query = document.getElementById('query-input').value.trim();
    if (!query) return;

    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = `
        <div class="text-center py-5">
            <div class="spinner-border text-primary" role="status" style="width: 4rem; height: 4rem;">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-3 text-muted fs-5">Searching for relevant papers...</p>
            <div class="mt-3">
                <div class="progress" style="height: 6px;">
                    <div class="progress-bar bg-primary progress-bar-striped progress-bar-animated" role="progressbar" style="width: 100%"></div>
                </div>
            </div>
        </div>
    `;

    // Scroll to results with offset for fixed header
    const headerHeight = document.querySelector('header').offsetHeight;
    const targetPosition = resultsDiv.offsetTop - headerHeight - 20;
    window.scrollTo({ top: targetPosition, behavior: 'smooth' });

    fetch(`http://localhost:5000/search?query=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                resultsDiv.innerHTML = `<div class="alert alert-danger text-center fs-5"><i class="fas fa-exclamation-triangle me-2"></i>${data.error}</div>`;
                return;
            }
            displayResults(data);
        })
        .catch(error => {
            resultsDiv.innerHTML = '<div class="alert alert-danger text-center fs-5"><i class="fas fa-exclamation-triangle me-2"></i>Error fetching results. Make sure the backend is running on http://localhost:5000.</div>';
            console.error('Error:', error);
        });
});

function displayResults(papers) {
    const resultsDiv = document.getElementById('results');
    if (papers.length === 0) {
        resultsDiv.innerHTML = '<div class="alert alert-info text-center fs-5"><i class="fas fa-info-circle me-2"></i>No papers found for the query.</div>';
        return;
    }

    let html = `<div class="text-center mb-5">
                    <h2 class="text-primary fw-bold"><i class="fas fa-list-ul me-2"></i>Top Recommended Papers</h2>
                    <p class="text-muted fs-5">Found ${papers.length} relevant papers</p>
                </div>`;

    papers.forEach((paper, index) => {
        const truncatedAbstract = paper.abstract.length > 300 ? paper.abstract.substring(0, 300) + '...' : paper.abstract;
        const clusterBadge = paper.cluster !== undefined ? `<span class="badge bg-info me-2 fs-6"><i class="fas fa-layer-group me-1"></i>Cluster ${paper.cluster}</span>` : '';
        const topicKeywords = paper.topic_keywords ? `<div class="mt-2"><small class="text-muted"><i class="fas fa-tags me-1"></i><strong>Topics:</strong> ${paper.topic_keywords.map(k => `<span class="badge bg-light text-dark me-1">${k}</span>`).join('')}</small></div>` : '';
        const scorePercentage = (paper.similarity_score * 100).toFixed(1);

        html += `
            <div class="card mb-4" style="animation: fadeInUp 0.6s ease-out ${index * 0.1}s both;">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <div>
                            <span class="badge bg-primary fs-6 px-3 py-2"><i class="fas fa-trophy me-1"></i>#${index + 1}</span>
                            ${clusterBadge}
                        </div>
                        <div class="text-end">
                            <div class="fw-bold text-success fs-5">${scorePercentage}%</div>
                            <small class="text-muted">Similarity</small>
                        </div>
                    </div>
                    <h5 class="card-title fw-bold">${paper.title}</h5>
                    <p class="card-text">${truncatedAbstract}</p>
                    ${topicKeywords}
                    <div class="mt-3 d-flex justify-content-between align-items-center">
                        <small class="text-muted"><i class="fas fa-calendar me-1"></i>arXiv Paper</small>
                        <a href="${paper.url}" target="_blank" class="btn btn-outline-primary px-4">
                            <i class="fas fa-external-link-alt me-1"></i>View Paper
                        </a>
                    </div>
                </div>
            </div>
        `;
    });

    resultsDiv.innerHTML = `<div class="row justify-content-center">${html}</div>`;

    // Add click animation to cards
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('click', function() {
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
}

// Add some advanced animations on page load
document.addEventListener('DOMContentLoaded', function() {
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.opacity = '0';
        hero.style.transform = 'translateY(30px)';
        setTimeout(() => {
            hero.style.transition = 'opacity 1s ease, transform 1s ease';
            hero.style.opacity = '1';
            hero.style.transform = 'translateY(0)';
        }, 200);
    }

    // Add parallax effect to hero
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        hero.style.transform = `translateY(${rate}px)`;
    });

    // Add typing effect to hero title
    const heroTitle = document.querySelector('.hero h1');
    if (heroTitle) {
        const text = heroTitle.textContent;
        heroTitle.textContent = '';
        let i = 0;
        const timer = setInterval(() => {
            if (i < text.length) {
                heroTitle.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(timer);
            }
        }, 100);
    }
});

// Add CSS animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
