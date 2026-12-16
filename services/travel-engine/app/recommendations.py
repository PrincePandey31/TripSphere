from decimal import Decimal
from typing import Annotated
from pydantic import BaseModel, ConfigDict, Field, model_validator
from .pricing import Stay, Rules, Money, calculate, money

class Candidate(BaseModel):
    model_config = ConfigDict(extra='forbid')
    room_type_id: str = Field(min_length=1, max_length=100)
    property_id: str = Field(min_length=1, max_length=100)
    property_name: str = Field(min_length=1, max_length=150)
    destination: str = Field(min_length=1, max_length=100)
    room_type_name: str = Field(min_length=1, max_length=100)
    capacity: int = Field(ge=1, le=100)
    available_rooms: int = Field(ge=0, le=100000)
    stay: Stay

class Search(BaseModel):
    model_config = ConfigDict(extra='forbid')
    guests: int = Field(ge=1, le=12)
    budget: Money | None = None
    candidates: list[Candidate] = Field(max_length=100)
    limit: int = Field(default=20, ge=1, le=50)

    @model_validator(mode='after')
    def unique_candidates(self):
        if len({c.room_type_id for c in self.candidates}) != len(self.candidates):
            raise ValueError('Duplicate room type')
        return self


def rank(data: Search, rules: Rules) -> dict:
    eligible = [(c, calculate(c.stay, rules)) for c in data.candidates
                if c.capacity >= data.guests and c.available_rooms > 0]
    eligible = [(c, q) for c, q in eligible if data.budget is None or q.total <= data.budget]
    cheapest = min((q.total for _, q in eligible), default=Decimal('1'))
    results = []
    analytics = {}
    for c, q in eligible:
        price_score = cheapest / q.total if q.total else Decimal('1')
        fit = Decimal(data.guests) / c.capacity
        availability = Decimal(min(c.available_rooms, 5)) / 5
        score = money(60 * price_score + 25 * fit + 15 * availability)
        results.append({**c.model_dump(exclude={'stay'}), 'quote': q.model_dump(mode='json'), 'score': str(score)})
        row = analytics.setdefault(c.destination, {'properties': set(), 'room_types': 0, 'available_rooms': 0, 'totals': []})
        row['properties'].add(c.property_id)
        row['room_types'] += 1
        row['available_rooms'] += c.available_rooms
        row['totals'].append(q.total)
    results.sort(key=lambda r: (-Decimal(r['score']), Decimal(r['quote']['total']), r['room_type_id']))
    destinations = [{'destination': k, 'properties': len(v['properties']), 'room_types': v['room_types'],
                     'available_rooms': v['available_rooms'], 'average_stay_total': str(money(sum(v['totals']) / len(v['totals'])))}
                    for k, v in sorted(analytics.items())]
    return {'results': results[:data.limit], 'matched_room_types': len(results), 'destinations': destinations,
            'ranking': '60% relative price, 25% capacity fit, 15% availability (capped at 5 rooms)'}
