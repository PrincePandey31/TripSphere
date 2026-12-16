import { afterEach, describe, expect, it, vi } from 'vitest';
import { quoteStay, EngineUnavailable } from '../src/travel-engine.js';
const input={check_in:'2027-01-03',check_out:'2027-01-05',base_rate:'2400.00',currency:'INR',demand_percent:'0.00'};
const q={currency:'INR',nights:2,room_subtotal:'4800.00',seasonal_surcharge:'720.00',demand_surcharge:'0.00',discount:'0.00',tax:'662.40',total:'6182.40',policy_version:'phase4-v1'};
afterEach(()=>vi.unstubAllGlobals());
describe('Phase 4 engine boundary',()=>{
  it('accepts a consistent quote',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify(q))));expect((await quoteStay(input)).total).toBe('6182.40');});
  it('rejects an inconsistent total',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({...q,total:'1.00'}))));await expect(quoteStay(input)).rejects.toBeInstanceOf(EngineUnavailable);});
  it('rejects wrong stay data',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({...q,nights:1}))));await expect(quoteStay(input)).rejects.toBeInstanceOf(EngineUnavailable);});
  it('fails safely on dependency outage',async()=>{vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new Error('network')));await expect(quoteStay(input)).rejects.toBeInstanceOf(EngineUnavailable);});
});
