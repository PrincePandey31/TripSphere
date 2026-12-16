import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const spec=read('docs/api/openapi.json'),postman=read('docs/api/TripSphere.postman_collection.json');
const operations=Object.entries(spec.paths).flatMap(([path,verbs])=>Object.entries(verbs).map(([verb,op])=>({path,verb,op})));
assert.equal(operations.length,postman.item.length);
assert.equal(new Set(operations.map(x=>x.op.operationId)).size,operations.length);
for(const {path,op} of operations){for(const m of path.matchAll(/\{(\w+)\}/g))assert.ok(op.parameters?.some(x=>x.name===m[1]&&x.in==='path'&&x.required));assert.ok(Object.keys(op.responses).some(x=>x.startsWith('2')));}
for(const key of ['demoPassword','accessToken','refreshToken','signedPayload','signature'])assert.equal(postman.variable.find(v=>v.key===key).value,'');
console.log(`PASS ${operations.length} OpenAPI operations and Postman request metadata; no embedded credentials.`);
