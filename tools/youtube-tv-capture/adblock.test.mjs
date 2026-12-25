import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../../app/src/main/res/raw/userscripts.js', import.meta.url), 'utf8');

function client({ enabled = true, overlays = [] } = {}) {
  const timers = [];
  const video = { paused: false, currentTime: 2, duration: 120 };
  class TestResponse {
    constructor(value) { this.value = value; }
    async json() { return this.value; }
  }
  class TestXHR {
    constructor(value) { this.value = value; this.responseType = 'json'; }
    get response() { return this.value; }
  }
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
    Response: TestResponse,
    XMLHttpRequest: TestXHR,
  });
  vm.runInContext('window = globalThis', context);
  vm.runInContext(source, context);
  return {
    parse(value) {
      context.payload = JSON.stringify(value);
      return JSON.parse(vm.runInContext('JSON.stringify(JSON.parse(payload))', context));
    },
    video,
    responseJson(value) { return new TestResponse(value).json(); },
    xhrJson(value) { return new TestXHR(value).response; },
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

// Current TV player supports both wrapped streaming responses and batches.
for (const [label, wrap] of [
  ['player response envelope', playerResponse => ({ playerResponse })],
  ['batched player response', playerResponse => [{ playerResponse }]],
  ['batched direct response', playerResponse => [playerResponse]],
]) {
  test(`JSON hook filters ${label} and captures its ad ranges`, () => {
    const app = client({ overlays: [overlay(100, 30)] });
    const player = {
      videoDetails: { videoId: 'test-video' },
      adPlacements: [{ adTimeOffset: { offsetStartMilliseconds: 0, offsetEndMilliseconds: 10000 } }],
      adSlots: [ad],
      playerAds: [ad],
      adBreakHeartbeatParams: 'keep',
      streamingData: { formats: [{ itag: 18 }] },
    };
    assert.deepEqual(app.parse(wrap(player)), wrap({ ...player, adPlacements: [], adSlots: [], playerAds: false }));
    app.tick();
    assert.equal(app.video.currentTime, 10.05);
  });
}

test('wrapped next responses are filtered without dropping batch metadata', () => {
  const response = [{ watchNextResponse: continuation }, { responseContext: { frameworkOnly: true } }];
  const result = client().parse(response);
  assert.deepEqual(result[0].watchNextResponse.continuationContents.horizontalListContinuation.items, [tile, nextTile]);
  assert.deepEqual(result[1], response[1]);
});

test('disabled ad blocking preserves wrapped player responses', () => {
  const response = [{ playerResponse: { adPlacements: [ad], adSlots: [ad] } }];
  assert.deepEqual(client({ enabled: false }).parse(response), response);
});

for (const path of ['responseJson', 'xhrJson']) {
  test(`${path} filters wrapped midroll responses without videoDetails`, async () => {
    const app = client();
    const value = [{ playerResponse: { playerAds: [ad], adSlots: [ad], adBreakHeartbeatParams: 'keep' } }];
    const result = await app[path](value);
    assert.equal(result, value);
    assert.deepEqual(JSON.parse(JSON.stringify(result)), [{ playerResponse: { playerAds: false, adSlots: [], adBreakHeartbeatParams: 'keep' } }]);
  });
}

test('shared envelopes are filtered once without losing captured ranges', async () => {
  const app = client({ overlays: [overlay(100, 30)] });
  const player = {
    videoDetails: { videoId: 'test-video' },
    adPlacements: [{ adTimeOffset: { offsetStartMilliseconds: 0, offsetEndMilliseconds: 10000 } }],
  };
  const batch = [{ playerResponse: player }, { playerResponse: player }];
  await app.responseJson(batch);
  assert.equal(player.adPlacements.length, 0);
  app.tick();
  assert.equal(app.video.currentTime, 10.05);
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
