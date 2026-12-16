from decimal import Decimal
from fastapi.testclient import TestClient
from app.main import app
from app.pricing import Rules, Stay, calculate
from time import perf_counter

client = TestClient(app)
BASE = {'check_in':'2027-01-03','check_out':'2027-01-05','base_rate':'2400.00','currency':'INR','demand_percent':'0'}

def test_peak_quote():
    q = client.post('/v1/pricing/quote', json=BASE).json()
    assert q['room_subtotal']=='4800.00' and q['seasonal_surcharge']=='720.00'
    assert q['tax']=='662.40' and q['total']=='6182.40'

def test_demand_discount():
    q = client.post('/v1/pricing/quote', json={**BASE,'check_out':'2027-01-08','demand_percent':'75'}).json()
    assert q['demand_surcharge']=='1380.00' and q['discount']=='759.00' and q['total']=='16151.52'

def test_cross_month_and_rounding():
    q=calculate(Stay(**{**BASE,'check_in':'2027-01-31','check_out':'2027-02-02','base_rate':'10.01'}),Rules())
    assert q.seasonal_surcharge==Decimal('1.50') and q.total==Decimal('24.10')

def test_invalid_inputs():
    for changes in ({'check_out':'2027-01-03'},{'base_rate':'-1'},{'currency':'USD'},{'demand_percent':'101'},{'base_rate':'1.001'},{'check_out':'2027-03-01'}):
        assert client.post('/v1/pricing/quote',json={**BASE,**changes}).status_code==422

def test_cancellation_boundary():
    for hours,fee in [(24,'0.00'),(23,'50.00')]:
        r=client.post('/v1/pricing/cancellation',json={'total':'100.00','hours_before_check_in':hours})
        assert r.json()['fee']==fee

def test_custom_rules():
    q=calculate(Stay(**BASE),Rules(seasonal_percent='0',tax_percent='0'))
    assert q.total==Decimal('4800.00')

def candidate(id,rate,available=2,capacity=2):
    return {'room_type_id':id,'property_id':'p'+id,'property_name':'Hotel '+id,'destination':'Bhopal','room_type_name':'Standard','capacity':capacity,'available_rooms':available,'stay':{**BASE,'base_rate':rate}}

def test_ranking_and_analytics():
    r=client.post('/v1/search/rank',json={'guests':2,'candidates':[candidate('a','2000'),candidate('b','3000'),candidate('c','1',0),candidate('d','1',2,1)]})
    assert r.status_code==200
    q=r.json(); assert [x['room_type_id'] for x in q['results']]==['a','b']
    assert q['destinations'][0]['available_rooms']==4
    assert q['matched_room_types']==2

def test_budget_and_empty():
    q=client.post('/v1/search/rank',json={'guests':2,'budget':'100','candidates':[candidate('a','2000')]}).json()
    assert q['results']==[] and q['destinations']==[]

def test_duplicate_candidates():
    assert client.post('/v1/search/rank',json={'guests':2,'candidates':[candidate('a','2000'),candidate('a','2000')]}).status_code==422

def test_benchmark():
    stay=Stay(**BASE); rules=Rules(); start=perf_counter()
    for _ in range(1000):
        assert calculate(stay,rules).total==Decimal('6182.40')
    print(f'1000 quotes: {perf_counter()-start:.4f}s')
