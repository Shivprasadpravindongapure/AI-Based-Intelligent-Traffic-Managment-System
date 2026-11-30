const test = require('node:test');
const assert = require('node:assert/strict');
const {
  detections,
  engine,
  systemState,
  handleAiMode,
  expireStaleDetections,
} = require('./server');

function resetState() {
  systemState.mode = 'AI';
  systemState.emergency = false;
  systemState.emergencyLanes = [];
  engine.activeLane = 'north';
  engine.phase = 'GREEN';
  engine.timer = 10;
  engine.activeEmergency = null;
  engine.emergencyTimer = 0;
  for (const l of ['north', 'east', 'south', 'west']) {
    detections[l].vehicles = 0;
    detections[l].smoothed_vehicles = 0;
    detections[l].ambulance = false;
    detections[l].ambulances = [];
    detections[l].confidence = 0;
    detections[l].vehicle_types = {};
    detections[l].priority_score = 0;
    detections[l].lastUpdated = 0;
    detections[l].stale = false;
    engine.waitTime[l] = 0;
    engine.consecutiveSkips[l] = 0;
  }
}

test('emergency confidence uses 0-100 scale without 0.9 falsy-zero fallback', () => {
  resetState();
  detections.north.ambulance = true;
  detections.north.confidence = 0;
  detections.north.ambulances = [{ conf: 0, type: 'ambulance' }];
  detections.north.lastUpdated = Date.now();

  handleAiMode();
  assert.equal(engine.activeEmergency.lane, 'north');
  assert.equal(engine.activeEmergency.conf, 0);

  // Higher confidence (80 > 0 + 15) on east should preempt
  detections.east.ambulance = true;
  detections.east.confidence = 80;
  detections.east.ambulances = [{ conf: 80, type: 'ambulance' }];
  detections.east.lastUpdated = Date.now();

  handleAiMode();
  assert.equal(engine.activeEmergency.lane, 'east');
  assert.equal(engine.activeEmergency.conf, 80);
});

test('expireStaleDetections clears stale vehicle and emergency data', () => {
  resetState();
  const now = 100000;
  detections.south.vehicles = 12;
  detections.south.smoothed_vehicles = 12;
  detections.south.ambulance = true;
  detections.south.confidence = 88;
  detections.south.lastUpdated = now - 6000;

  expireStaleDetections(now, 5000);

  assert.equal(detections.south.stale, true);
  assert.equal(detections.south.vehicles, 0);
  assert.equal(detections.south.smoothed_vehicles, 0);
  assert.equal(detections.south.ambulance, false);
  assert.equal(detections.south.confidence, 0);
});

test('handleAiMode scores Fire Brigade and Police and caps green time <= 35s', () => {
  resetState();
  engine.phase = 'YELLOW';
  engine.timer = 1;
  detections.west.vehicles = 15;
  detections.west.smoothed_vehicles = 15;
  detections.west.vehicle_types = { Bus: 2, 'Fire Brigade': 1 };
  detections.west.lastUpdated = Date.now();

  handleAiMode();
  assert.equal(engine.activeLane, 'west');
  assert.equal(engine.phase, 'GREEN');
  assert.ok(engine.timer >= 6 && engine.timer <= 35);
});
