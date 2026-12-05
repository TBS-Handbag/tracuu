import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Source } from './config.ts';
import { activeSources, search, splitMatch, statusOf } from './search.ts';
import type { Sheet } from './sheets';

const sheet = (headers: string[], rows: string[][], p: Omit<Partial<Sheet>, 'src'> & { src?: Partial<Source> } = {}): Sheet => ({
  gid: '0', at: 0, headers, rows, keyIdx: [0], metaIdx: [], statusIdx: [], pinIdx: [], ...p,
  src: { key: 'x', group: 'coach', name: 'x', id: 'x', gid: '0', keys: [headers[0]], ...p.src },
});

test('statusOf: shortfall column', () => {
  const s = sheet(['Sales Order', 'THIẾU MH'], [], { shortIdx: 1 });
  for (const v of ['-', '0', '(0,00)', '12', ''])
    assert.equal(statusOf(s, ['1', v])[0], 'pass', `"${v}" means nothing missing`);
  for (const v of ['(5)', '-3,5', '(0,25)'])
    assert.deepEqual(statusOf(s, ['1', v]), ['fail', `THIẾU MH ${v}`]);
});

test('statusOf: status columns', () => {
  const s = sheet(['Style', 'NOTE', 'DUYỆT PA', 'Ontime'], [], { statusIdx: [1, 2], lateIdx: 3 });
  assert.equal(statusOf(s, ['A', 'Approved', '', ''])[0], 'pass');
  assert.equal(statusOf(s, ['A', 'Không đạt', '', ''])[0], 'fail');
  assert.equal(statusOf(s, ['A', 'Đang chờ', '', ''])[0], 'wait');
  assert.deepEqual(statusOf(s, ['A', 'a long free-text note, not a status', 'OK', '']), ['pass', 'OK']);
  assert.deepEqual(statusOf(s, ['A', 'OK', '', 'Late']), ['pass', 'OK, trễ']);
  assert.deepEqual(statusOf(s, ['A', '', '-', 'Late']), ['wait', 'Trễ']);
  assert.deepEqual(statusOf(s, ['A', '', '', '']), ['', '']);
});

test('search: prefix keys match from the start, others anywhere', () => {
  const so = sheet(['Sales Order', 'CM#'], [['3220082980', 'H-VB30373']], { keyIdx: [0, 1], src: { prefix: ['Sales Order'] } });
  assert.equal(search([so], '322008').length, 1);
  assert.equal(search([so], '008298').length, 0);
  assert.equal(search([so], 'VB303').length, 1);
});

test('search: exact hits first, approved tabs first, attached tabs skipped', () => {
  const a = sheet(['Style'], [['CDT65X'], ['CDT65']], { src: { key: 'a' } });
  const b = sheet(['Style', 'NOTE'], [['CDT65', 'OK']], { statusIdx: [1], src: { key: 'b' } });
  const t = sheet(['Style'], [['CDT65']], { src: { key: 't', attach: { to: 'a', on: ['Style'] } } });
  const r = search([a, b, t], 'CDT65');
  assert.deepEqual(r.map(x => x.sheet.src.key), ['b', 'a']);
  assert.deepEqual(r[1].hits.map(h => h.row[0]), ['CDT65', 'CDT65X']);
});

test('search: shortfall rows first in Cân đối', () => {
  const s = sheet(['Sales Order', 'THIẾU MH'], [['3220000001', '-'], ['3220000002', '(4)']], { shortIdx: 1 });
  assert.deepEqual(search([s], '322')[0].hits.map(h => h.row[0]), ['3220000002', '3220000001']);
});

test('activeSources: which tabs a query reads', () => {
  const keys = (q: string) => activeSources(q).map(s => s.key);
  const soOnly = ['candoi', 'tdv', 'candoi-ck', 'tdv-ck'];
  assert.ok(!keys('CDT65').some(k => soOnly.includes(k)), 'a style code skips the SO-only tabs');
  assert.ok(keys('CDT65').includes('chitiet'));
  assert.deepEqual(keys('3220082980').filter(k => soOnly.includes(k)), ['candoi', 'tdv']);
  assert.deepEqual(keys('3210082980').filter(k => soOnly.includes(k)), ['candoi-ck', 'tdv-ck']);
  assert.deepEqual(keys('3230082980').filter(k => soOnly.includes(k)), soOnly, 'unknown prefix reads them all');
  assert.deepEqual(keys('H-VB30373').filter(k => soOnly.includes(k)), soOnly);
  assert.ok(!keys('322008').some(k => soOnly.includes(k)), 'under 7 digits is not an SO');
});

test('splitMatch', () => {
  assert.deepEqual(splitMatch('cdt65-x', 'DT6'), ['c', 'dt6', '5-x']);
  assert.deepEqual(splitMatch('ABC', 'Z'), ['ABC', '', '']);
});
