import sys
import json
import matplotlib.pyplot as plt
import seaborn as sns
import os
import pandas as pd
import numpy as np

# Set style
sns.set_theme(style="whitegrid")

def generate_analytics(exam_id):
    # Path to db.json
    db_path = os.path.join(os.path.dirname(__file__), 'db.json')
    
    with open(db_path, 'r') as f:
        data = json.load(f)
    
    results = [r for r in data.get('results', []) if r.get('examId') == exam_id]
    
    if not results:
        print(json.dumps({"error": "No results found for this exam"}))
        return

    df = pd.DataFrame(results)
    scores = df['score']

    # --- Group Analysis Charts ---
    fig = plt.figure(figsize=(14, 8))
    fig.suptitle(f'Exam Performance Analytics', fontsize=16, weight='bold')

    # 1. Score Distribution (Histogram + KDE)
    ax1 = plt.subplot(2, 2, 1)
    sns.histplot(scores, kde=True, color='skyblue', ax=ax1, bins=10)
    ax1.set_title('Score Distribution')
    ax1.set_xlabel('Score')
    

    # 2. Box Plot (Summary Stats)
    ax2 = plt.subplot(2, 2, 2)
    sns.boxplot(x=scores, color='lightgreen', ax=ax2)
    ax2.set_title('Score Spread (Box Plot)')
    ax2.set_xlabel('Score')

    # 3. Key Metrics Text
    ax3 = plt.subplot(2, 2, 3)
    ax3.axis('off')
    stats_text = (
        f"Total Students: {len(scores)}\n"
        f"Average Score: {scores.mean():.2f}\n"
        f"Median Score: {scores.median():.2f}\n"
        f"Highest Score: {scores.max()}\n"
        f"Lowest Score: {scores.min()}\n"
        f"Standard Deviation: {scores.std():.2f}"
    )
    ax3.text(0.1, 0.5, stats_text, fontsize=12, bbox=dict(facecolor='white', alpha=0.8, pad=10))
    ax3.set_title("Key Statistics")

    # 4. Top Performers (Bar Chart)
    ax4 = plt.subplot(2, 2, 4)
    top_students = df.nlargest(5, 'score')
    # If studentId is generic (e.g. 'student'), append index to distinguish if needed, 
    # but here we assume unique studentIds or valid demo names
    sns.barplot(x='score', y='studentId', data=top_students, palette='viridis', ax=ax4, hue='studentId', legend=False)
    ax4.set_title('Top 5 Performers')
    ax4.set_xlabel('Score')
    ax4.set_ylabel('Student')

    plt.tight_layout(rect=[0, 0.03, 1, 0.95])

    # Save Chart
    output_filename = f'dashboard_{exam_id}_{len(results)}.png'
    output_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '../client/public/charts'))
    output_path = os.path.join(output_dir, output_filename)
    os.makedirs(output_dir, exist_ok=True)
    plt.savefig(output_path, dpi=100)
    plt.close()

    # --- Individual Analysis Data ---
    # Calculate Rank and Percentile
    df['rank'] = df['score'].rank(ascending=False, method='min')
    df['percentile'] = df['score'].rank(pct=True, method='min') * 100
    
    # Prepare JSON response
    individual_data = df[['studentId', 'score', 'rank', 'percentile']].to_dict(orient='records')
    
    # Sort by rank
    individual_data.sort(key=lambda x: x['rank'])

    response = {
        "success": True,
        "imageUrl": f"/charts/{output_filename}",
        "groupStats": {
            "mean": round(scores.mean(), 2),
            "median": round(scores.median(), 2),
            "max": int(scores.max()),
            "min": int(scores.min())
        },
        "individualData": individual_data
    }

    print(json.dumps(response))

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Exam ID required"}))
    else:
        generate_analytics(sys.argv[1])
