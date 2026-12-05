const assert = require('node:assert/strict');
const { course, calculate } = require('../liquid-learning.js');

assert.equal(course.id, 'liquid-calculator');
assert.equal(course.lessons.length, 12);
assert.equal(course.questions.length, 15);
assert(course.questions.every(([, options, correct]) => options[correct]));
assert.deepEqual(calculate({ mode: 'percent', total: '62,5', percent: '12' }), { total: 62.5, a: 7.5, b: 55 });
assert.deepEqual(calculate({ mode: 'ratio', total: '50', a: '2', b: '3' }), { total: 50, a: 20, b: 30 });
assert.deepEqual(calculate({ mode: 'percent', total: '0,5', percent: '0' }), { total: 0.5, a: 0, b: 0.5 });
assert.deepEqual(calculate({ mode: 'percent', total: '0.5', percent: '100' }), { total: 0.5, a: 0.5, b: 0 });
assert.deepEqual(calculate({ mode: 'ratio', total: '50', a: '0', b: '1' }), { total: 50, a: 0, b: 50 });
for (const total of ['', '0', '-1', 'Infinity', '1e3', '10000,1', '1,2345', '12xx']) {
  assert(calculate({ mode: 'percent', total, percent: '20' }).error, String(total));
}
for (const percent of ['', '-1', '101', '1e2']) {
  assert(calculate({ mode: 'percent', total: '50', percent }).error, String(percent));
}
assert(calculate({ mode: 'ratio', total: '50', a: '0', b: '0' }).error);
assert(calculate({ mode: 'ratio', total: '50', a: '-1', b: '2' }).error);
assert(calculate({ mode: 'unknown', total: '50' }).error);
console.log('Liquid education content and calculation tests passed.');
