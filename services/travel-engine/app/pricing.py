from datetime import date, timedelta
from decimal import Decimal, ROUND_HALF_UP
from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator

D = Decimal
Money = Annotated[Decimal, Field(ge=0, max_digits=12, decimal_places=2)]
Percent = Annotated[Decimal, Field(ge=0, le=100, max_digits=5, decimal_places=2)]
MAX_TOTAL = D('9999999999.99')

def money(value: Decimal) -> Decimal:
    return value.quantize(D('0.01'), rounding=ROUND_HALF_UP)

class Rules(BaseModel):
    model_config = ConfigDict(extra='forbid', frozen=True)
    peak_months: list[Annotated[int, Field(ge=1, le=12)]] = Field(default_factory=lambda: [12, 1], max_length=12)
    seasonal_percent: Percent = D('15')
    demand_threshold: Percent = D('75')
    demand_percent: Percent = D('10')
    discount_min_nights: int = Field(default=5, ge=1, le=30)
    discount_percent: Percent = D('5')
    tax_percent: Percent = D('12')
    free_before_hours: int = Field(default=24, ge=0, le=720)
    cancellation_percent: Percent = D('50')

class Stay(BaseModel):
    model_config = ConfigDict(extra='forbid')
    check_in: date
    check_out: date
    base_rate: Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=2)]
    currency: Literal['INR'] = 'INR'
    demand_percent: Percent = D('0')

    @model_validator(mode='after')
    def validate_dates(self):
        if not 1 <= (self.check_out - self.check_in).days <= 30:
            raise ValueError('Stay must contain 1 to 30 nights')
        return self

class Quote(BaseModel):
    currency: Literal['INR'] = 'INR'
    nights: int
    room_subtotal: Decimal
    seasonal_surcharge: Decimal
    demand_surcharge: Decimal
    discount: Decimal
    tax: Decimal
    total: Decimal
    policy_version: str = 'phase4-v1'


def calculate(stay: Stay, rules: Rules) -> Quote:
    nights = (stay.check_out - stay.check_in).days
    base = money(stay.base_rate * nights)
    peak = sum((stay.check_in + timedelta(days=i)).month in rules.peak_months for i in range(nights))
    seasonal = money(stay.base_rate * peak * rules.seasonal_percent / 100)
    demand = money((base + seasonal) * rules.demand_percent / 100) if stay.demand_percent >= rules.demand_threshold else D('0.00')
    subtotal = base + seasonal + demand
    discount = money(subtotal * rules.discount_percent / 100) if nights >= rules.discount_min_nights else D('0.00')
    tax = money((subtotal - discount) * rules.tax_percent / 100)
    total = subtotal - discount + tax
    if total > MAX_TOTAL:
        raise ValueError('Quote exceeds supported currency precision')
    return Quote(nights=nights, room_subtotal=base, seasonal_surcharge=seasonal,
                 demand_surcharge=demand, discount=discount, tax=tax, total=total)

class Cancellation(BaseModel):
    model_config = ConfigDict(extra='forbid')
    total: Money
    hours_before_check_in: Annotated[int, Field(ge=0, le=87600)]
    free_before_hours: Annotated[int, Field(ge=0, le=720)] | None = None
    fee_percent: Percent | None = None


def cancellation(value: Cancellation, rules: Rules) -> dict:
    threshold = rules.free_before_hours if value.free_before_hours is None else value.free_before_hours
    percent = rules.cancellation_percent if value.fee_percent is None else value.fee_percent
    fee = D('0.00') if value.hours_before_check_in >= threshold else money(value.total * percent / 100)
    return {'currency': 'INR', 'fee': str(fee), 'refund': str(money(value.total - fee))}
