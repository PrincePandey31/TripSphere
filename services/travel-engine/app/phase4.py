import os
from pathlib import Path
from fastapi import APIRouter, HTTPException
from .pricing import Rules, Stay, Cancellation, Quote, calculate, cancellation
from .recommendations import Search, rank

# Controlled server-side configuration; never taken from the public request.
path = Path(os.environ.get('TRIPSPHERE_PRICING_RULES', Path(__file__).with_name('pricing-rules.json')))
rules = Rules.model_validate_json(path.read_text(encoding='utf-8'))
router = APIRouter(prefix='/v1')

@router.post('/pricing/quote', response_model=Quote)
def quote(stay: Stay):
    try:
        return calculate(stay, rules)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc

@router.post('/pricing/cancellation')
def cancel(value: Cancellation):
    return cancellation(value, rules)

@router.post('/search/rank')
def search(value: Search):
    try:
        return rank(value, rules)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
