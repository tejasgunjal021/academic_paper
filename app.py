
import os
import pandas as pd
import numpy as np
from flask import Flask, request, jsonify
from sklearn.metrics.pairwise import cosine_similarity
import scipy.sparse
import pickle

app = Flask(__name__)

from flask_cors import CORS
CORS(app)


# Load data and models on startup
print("Loading data and models...")
df = pd.read_csv('final_df.csv', usecols=['id', 'title', 'abstract'], low_memory=False)
df['id'] = df['id'].astype(str)
df['arxiv_url'] = 'https://arxiv.org/abs/' + df['id']

tfidf_matrix = scipy.sparse.load_npz('tfidf_matrix.npz')
with open('tfidf_vectorizer.pkl', 'rb') as f:
    tfidf_vectorizer = pickle.load(f)

print("Data and models loaded.")

def search_by_query(query, tfidf_vectorizer, tfidf_matrix, df, num_results=10):
    query_vec = tfidf_vectorizer.transform([query])
    sim = cosine_similarity(query_vec, tfidf_matrix).flatten()
    top_n_idx = sim.argsort()[-num_results:][::-1]
    return pd.DataFrame({
        'id': df['id'].iloc[top_n_idx].tolist(),
        'title': df['title'].iloc[top_n_idx].tolist(),
        'abstract': df['abstract'].iloc[top_n_idx].tolist(),
        'url': df['arxiv_url'].iloc[top_n_idx].tolist(),
        'similarity_score': sim[top_n_idx]
    })

@app.route('/search', methods=['GET'])
def search():
    query = request.args.get('query', '')
    if not query:
        return jsonify({'error': 'Query parameter is required'}), 400
    results_df = search_by_query(query, tfidf_vectorizer, tfidf_matrix, df)
    results = results_df.to_dict(orient='records')
    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True)
