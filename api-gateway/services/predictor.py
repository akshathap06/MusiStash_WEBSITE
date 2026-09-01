"""Learning-enhanced prediction service.

Combines the raw C++ engine score with historical pattern matching
from the learning database to produce confidence-adjusted predictions.
"""

from typing import Optional
from services import learning_db


async def adjust_market_fit(
    raw_score: float,
    feature_vector: list[float],
    k: int = 10,
) -> dict:
    """Produce a confidence-adjusted market fit score using historical data.

    Returns a dict with:
      - adjusted_score: blended score (raw engine + historical pattern)
      - confidence: how much historical data supports this prediction
      - similar_count: number of similar past analyses found
      - historical_avg: average market fit of similar analyses
      - raw_score: the original C++ engine score
    """
    similar = await learning_db.find_similar_analyses(feature_vector, k=k)

    if not similar:
        return {
            "adjusted_score": raw_score,
            "confidence": 0.0,
            "similar_count": 0,
            "historical_avg": None,
            "raw_score": raw_score,
        }

    # Weight similar analyses by similarity (closer = more influence)
    weighted_sum = 0.0
    weight_total = 0.0
    for s in similar:
        sim = max(s.get("similarity", 0), 0.01)
        mf = s.get("market_fit_score")
        if mf is not None:
            weighted_sum += mf * sim
            weight_total += sim

    if weight_total < 0.01:
        return {
            "adjusted_score": raw_score,
            "confidence": 0.0,
            "similar_count": len(similar),
            "historical_avg": None,
            "raw_score": raw_score,
        }

    historical_avg = weighted_sum / weight_total

    # Confidence increases with more similar analyses and higher similarity
    avg_similarity = sum(s.get("similarity", 0) for s in similar) / len(similar)
    confidence = min(1.0, (len(similar) / k) * avg_similarity)

    # Blend: more confidence in history = more weight on historical average
    blend_weight = confidence * 0.4  # Max 40% from history
    adjusted = raw_score * (1.0 - blend_weight) + historical_avg * blend_weight

    return {
        "adjusted_score": round(adjusted, 2),
        "confidence": round(confidence, 3),
        "similar_count": len(similar),
        "historical_avg": round(historical_avg, 2),
        "raw_score": raw_score,
    }


async def should_add_to_catalog(
    market_fit_score: float,
    feedback_value: Optional[float] = None,
) -> bool:
    """Decide if a track is good enough to add to the comparison catalog.

    Tracks with high market fit OR positive feedback become reference points.
    """
    if feedback_value is not None and feedback_value > 0.7:
        return True
    return market_fit_score >= 70.0
