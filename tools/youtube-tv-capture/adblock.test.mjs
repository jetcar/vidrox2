import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../../app/src/main/res/raw/userscripts.js', import.meta.url), 'utf8');

function client({ enabled = true, overlays = [], buttons = [], hasVideo = true } = {}) {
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
      querySelector(selector) { return selector === 'video' ? (hasVideo ? video : null) : overlays[0] ?? null; },
      querySelectorAll(selector) {
        if (selector.includes('ytlr-ad-attribution')) return overlays;
        return buttons.filter(button => !button.contextOnly || selector.includes('ytlr-skip-button'));
      },
    },
    addEventListener() {},
    setInterval(fn, delay) { timers.push({ fn, delay }); return timers.length; },
    clearInterval() {},
    Response: TestResponse,
    XMLHttpRequest: TestXHR,
    MouseEvent: class { constructor(type) { this.type = type; } },
    KeyboardEvent: class { constructor(type) { this.type = type; } },
    getComputedStyle: element => ({ visibility: 'visible', display: 'block', ...element.style }),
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
function skipButton({ disabled = false, hidden = false, contextOnly = false } = {}) {
  return {
    disabled, contextOnly, style: {}, events: [],
    getBoundingClientRect: () => ({ width: hidden ? 0 : 100, height: hidden ? 0 : 30 }),
    getAttribute(name) { return name === 'aria-disabled' ? String(this.disabled) : null; },
    closest() { return this.disabled ? this : null; },
    dispatchEvent(event) { this.events.push(event.type); },
    click() { this.events.push('click'); },
  };
}

test('skip control is clicked while video is paused', () => {
  const button = skipButton();
  const app = client({ buttons: [button] });
  app.video.paused = true;
  app.tick();
  assert.ok(button.events.includes('click'));
});

test('skip control is clicked before a video element is available', () => {
  const button = skipButton();
  client({ buttons: [button], hasVideo: false }).tick();
  assert.ok(button.events.includes('click'));
});

test('disabled countdown control does not mask an enabled skip button', () => {
  const countdown = skipButton({ disabled: true });
  const button = skipButton();
  client({ buttons: [countdown, button] }).tick();
  assert.equal(countdown.events.length, 0);
  assert.ok(button.events.includes('click'));
});

test('countdown is retried and clicked once it becomes enabled', () => {
  const button = skipButton({ disabled: true });
  const app = client({ buttons: [button] });
  app.tick();
  assert.equal(button.events.length, 0);
  button.disabled = false;
  app.tick();
  assert.ok(button.events.includes('click'));
});

test('hidden controls are ignored', () => {
  const zeroSize = skipButton({ hidden: true });
  const invisible = skipButton();
  invisible.style.visibility = 'hidden';
  client({ buttons: [zeroSize, invisible] }).tick();
  assert.equal(zeroSize.events.length + invisible.events.length, 0);
});

test('generic TV skip requires visible ad UI', () => {
  const button = skipButton({ contextOnly: true });
  client({ buttons: [button] }).tick();
  assert.equal(button.events.length, 0);
  client({ buttons: [button], overlays: [overlay(100, 30)] }).tick();
  assert.ok(button.events.includes('click'));
});

test('disabled ad blocking never clicks skip', () => {
  const button = skipButton();
  client({ enabled: false, buttons: [button] }).tick();
  assert.equal(button.events.length, 0);
});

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
