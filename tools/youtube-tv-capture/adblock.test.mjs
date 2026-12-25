import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../../app/src/main/res/raw/userscripts.js', import.meta.url), 'utf8');

function client({ enabled = true, overlays = [] } = {}) {
  const timers = [];
  const video = { paused: false, currentTime: 2, duration: 120 };
  const context = vm.createContext({
    console: { info() {}, error(...args) { throw new Error(args.join(' ')); } },
    localStorage: { 'ytaf-configuration': JSON.stringify({ enableAdBlock: enabled, enableShorts: true }) },
    location: { hash: '#/watch?v=test-video' },
    document: {
      readyState: 'loading',
      addEventListener() {},
      querySelector(selector) { return selector === 'video' ? video : overlays[0] ?? null; },
      querySelectorAll(selector) { return selector.includes('ytlr-ad-attribution') ? overlays : []; },
    },
    addEventListener() {},
    setInterval(fn, delay) { timers.push({ fn, delay }); return timers.length; },
    clearInterval() {},
  });
  vm.runInContext('window = globalThis', context);
  vm.runInContext(source, context);
  return {
    parse(value) {
      context.payload = JSON.stringify(value);
      return JSON.parse(vm.runInContext('JSON.stringify(JSON.parse(payload))', context));
    },
    video,
    tick() { timers.find(timer => timer.delay === 500).fn(); },
  };
}

const tile = { tileRenderer: { title: 'ordinary video' } };
const nextTile = { tileRenderer: { title: 'next ordinary video' } };
const ad = { adSlotRenderer: { slotId: 'ad' } };
const continuation = { continuationContents: { horizontalListContinuation: { items: [tile, ad, nextTile] } } };
const overlay = (width, height) => ({ getBoundingClientRect: () => ({ width, height }) });

test('JSON hook removes ads from a paginated row, preserving content and order', () => {
  const result = client().parse(continuation);
  assert.deepEqual(result.continuationContents.horizontalListContinuation.items, [tile, nextTile]);
});

test('disabled ad blocking preserves paginated ads', () => {
  assert.deepEqual(client({ enabled: false }).parse(continuation), continuation);
});

test('player scrub preserves content and ad telemetry', () => {
  const result = client().parse({ adPlacements: [ad], adSlots: [ad], playerAds: [ad], videoDetails: { videoId: 'test-video' }, adBreakHeartbeatParams: 'keep' });
  assert.deepEqual(result, { adPlacements: [], adSlots: [], playerAds: false, videoDetails: { videoId: 'test-video' }, adBreakHeartbeatParams: 'keep' });
});

for (const [label, overlays, expected] of [
  ['hidden first overlay followed by visible ad', [overlay(0, 0), overlay(100, 30)], 10.05],
  ['all overlays hidden', [overlay(0, 0), overlay(0, 0)], 2],
  ['no overlays', [], 2],
]) {
  test(`watchdog handles ${label}`, () => {
    const app = client({ overlays });
    app.parse({ videoDetails: { videoId: 'test-video' }, adPlacements: [{ adTimeOffset: { offsetStartMilliseconds: 0, offsetEndMilliseconds: 10000 } }] });
    app.tick();
    assert.equal(app.video.currentTime, expected);
  });
}
