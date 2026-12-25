/**
 * The maze game is checked without a browser. The logic part of app.js is cut out and played here,
 * so these tests run the same code as the game does.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';

const source = await readFile(join(import.meta.dirname, '../templates/maze/app.js'), 'utf8');
const START = '/* --- logic: start --- */';
const END = '/* --- logic: end --- */';
const logic = source.slice(source.indexOf(START), source.indexOf(END));
const names = `LEVELS TEMPERS THEMES PATTERNS HEX WALK_SPEED STEP_LENGTH BODY FLOOR DOOR buildMaze makeRandom newSeed cleanSeed readCode
  distancesFrom pathBetween tileOf isSolid castRay hear relativeTo createGame stepGame keysLeft currentGoal showTrail robotInput
  fitTheme pickDemoTheme contrast sightIn isLookedAt`;
const game = vm.runInThisContext(`(() => { ${logic}\nreturn { ${names.trim().split(/\s+/).join(', ')} }; })()`);
const { LEVELS, TEMPERS, THEMES, buildMaze, createGame, distancesFrom, fitTheme, robotInput, stepGame, tileOf } = game;

const levels = Object.keys(LEVELS);
const FRAME = 1 / 60;
const still = { forward: 0, right: 0, turn: 0 };
const seeds = (count) => Array.from({ length: count }, (_, i) => `SEED${i}`);

/** How many separate loops a maze has: ways between tiles, minus tiles, without counting open 2 x 2 squares. */
function countLoops({ size, grid }) {
  const open = (x, y) => grid[y * size + x] === game.FLOOR;
  let count = 1;
  for (let y = 0; y < size - 1; y += 1) {
    for (let x = 0; x < size - 1; x += 1) {
      if (!open(x, y)) continue;
      count += open(x + 1, y) + open(x, y + 1) - 1 - (open(x + 1, y) && open(x, y + 1) && open(x + 1, y + 1));
    }
  }
  return count;
}

test('the logic part is marked and does not touch the page', () => {
  assert.equal(source.split(START).length, 2);
  assert.equal(source.split(END).length, 2);
  assert.ok(logic.length > 5000);
  assert.doesNotMatch(logic, /\b(document|window|localStorage|canvas|AudioContext|performance)\b\s*[.(]/);
});

test('every key, the exit and every note can be reached, for many seeds and all sizes', () => {
  for (const level of levels) {
    for (const seed of seeds(200)) {
      const maze = buildMaze(seed, level);
      const steps = distancesFrom(maze, maze.start.y * maze.size + maze.start.x);
      const where = `${level} ${seed}`;
      assert.equal(maze.keys.length, LEVELS[level].keys, where);
      assert.equal(new Set(maze.keys.map((key) => `${key.x},${key.y}`)).size, maze.keys.length, `${where}: two keys in one place`);
      for (const thing of [...maze.keys, maze.exit, ...maze.notes]) assert.ok(steps[thing.y * maze.size + thing.x] > 0, where);
      assert.equal(new Set(maze.notes.map((note) => note.face)).size, 5, where);
      // Every open tile is connected. Nothing is cut off by the rooms or the loops.
      assert.ok(maze.grid.every((tile, i) => tile !== game.FLOOR || steps[i] >= 0), where);
      // The door is in the outer wall, beside the exit cell, and there is only one.
      assert.equal(maze.grid.filter((tile) => tile === game.DOOR).length, 1);
      assert.equal(Math.abs(maze.door.x - maze.exit.x) + Math.abs(maze.door.y - maze.exit.y), 1);
      assert.ok([0, maze.size - 1].includes(maze.door.x) || [0, maze.size - 1].includes(maze.door.y));
    }
  }
});

test('the same seed gives the same maze, and another seed another one', () => {
  assert.deepEqual(buildMaze('K7Q2MX', 'normal'), buildMaze('K7Q2MX', 'normal'));
  assert.notDeepEqual(buildMaze('K7Q2MX', 'normal').grid, buildMaze('K7Q2MY', 'normal').grid);
});

test('a maze code survives being shared', () => {
  assert.deepEqual(game.readCode(' hard-k7q2mx ', 'easy'), { level: 'hard', seed: 'K7Q2MX' });
  assert.deepEqual(game.readCode('K7Q2MX', 'normal'), { level: 'normal', seed: 'K7Q2MX' });
  assert.deepEqual(game.readCode('easy-', 'hard'), { level: 'easy', seed: '' });
  assert.deepEqual(game.readCode('__proto__-1', 'easy'), { level: 'easy', seed: 'PROTO1' });
  assert.equal(game.cleanSeed('بيت ١٢'), 'بيت12');
  assert.match(game.newSeed(), /^[A-Z2-9]{6}$/);
});

test('there are loops, so there is always more than one way', () => {
  for (const level of levels) for (const seed of seeds(60)) assert.ok(countLoops(buildMaze(seed, level)) >= 1, `${level} ${seed}`);
});

test('every level is harder than the one before', () => {
  const harder = { cells: 1, keys: 1, loops: -1, hints: -1, chances: -1, speed: 1, gaze: 1, rest: -1 };
  for (let i = 1; i < levels.length; i += 1) {
    const [before, after] = [LEVELS[levels[i - 1]], LEVELS[levels[i]]];
    for (const [name, sign] of Object.entries(harder)) assert.ok((after[name] - before[name]) * sign > 0, `${name} from ${levels[i - 1]} to ${levels[i]}`);
    // The temper comes from the AI. Even the worst one may not turn easy into normal.
    assert.ok(before.speed * Math.max(...Object.values(TEMPERS)) < after.speed * Math.min(...Object.values(TEMPERS)));
  }
  assert.ok(LEVELS.hard.speed * Math.max(...Object.values(TEMPERS)) < game.WALK_SPEED, 'the player can always walk away');

  // The table is a promise. This measures the real mazes: the way through all keys gets longer.
  const lengths = levels.map((level) => {
    let total = 0;
    for (const seed of seeds(40)) {
      const play = createGame({ seed, level, calm: true });
      while (game.keysLeft(play)) {
        const goal = game.currentGoal(play);
        total += game.pathBetween(play.maze, tileOf(play.maze, play.player), goal).length;
        const key = play.keys.find((k) => !k.taken && tileOf(play.maze, k) === goal);
        key.taken = true;
        Object.assign(play.player, { x: key.x, y: key.y });
      }
      total += game.pathBetween(play.maze, tileOf(play.maze, play.player), game.currentGoal(play)).length;
    }
    return total;
  });
  assert.ok(lengths[0] * 1.3 < lengths[1] && lengths[1] * 1.3 < lengths[2], lengths.join(' < '));
});

test('left is left and right is right, for the ears and for the eyes', () => {
  // The y axis points down, so someone who looks along +x has +y on the right.
  const player = { x: 5, y: 5, angle: 0 };
  assert.ok(game.hear(player, { x: 6, y: 7 }).pan > 0.5);
  assert.ok(game.hear(player, { x: 6, y: 3 }).pan < -0.5);
  // Turning right moves the same thing over to the left.
  assert.ok(game.hear({ ...player, angle: Math.PI * 0.75 }, { x: 6, y: 7 }).pan < 0);
  // Walking right goes to where the right ear hears it.
  const play = createGame({ seed: 'EARS', level: 'easy', calm: true });
  const from = { ...play.player };
  for (const [right, sign] of [[1, 1], [-1, -1]]) {
    Object.assign(play.player, from, { angle: from.angle + Math.PI / 2 }); // now the open corridor is on the left
    for (let i = 0; i < 20; i += 1) stepGame(play, { forward: 0, right, turn: 0 }, FRAME);
    const heard = game.hear({ ...from, angle: from.angle + Math.PI / 2 }, play.player).pan;
    assert.ok(heard * sign >= 0);
    if (sign < 0) assert.ok(heard < -0.9, 'the corridor on the left is open');
  }
  assert.equal(game.hear(player, { x: 5, y: 25 }).loudness, 0);
  assert.ok(game.hear(player, { x: 5, y: 6 }).loudness > game.hear(player, { x: 5, y: 8 }).loudness);
});

test('nobody walks into a wall, not even on a slow phone with a wild thumb', () => {
  const random = game.makeRandom('thumbs');
  for (const level of levels) {
    for (const seed of seeds(6)) {
      const play = createGame({ seed, level, calm: true });
      for (let i = 0; i < 1500 && !play.over; i += 1) {
        const input = { forward: random() * 4 - 1, right: random() * 4 - 2, turn: (random() - 0.5) * 2 };
        const before = { ...play.player };
        stepGame(play, input, random() < 0.1 ? 3 : random() * 0.2);
        const { x, y } = play.player;
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          assert.ok(!game.isSolid(play.maze, Math.floor(x + dx * game.BODY), Math.floor(y + dy * game.BODY)), `${level} ${seed} ${x} ${y}`);
        }
        assert.ok(Math.hypot(x - before.x, y - before.y) <= game.WALK_SPEED * 0.1 + 1e-9, 'no jumps and no extra speed on the diagonal');
      }
    }
  }
});

test('distance and footsteps do not depend on the number of pictures per second', () => {
  const walk = (frames) => {
    const play = createGame({ seed: 'STEPS', level: 'easy', calm: true });
    let steps = 0;
    for (let i = 0; i < frames; i += 1) {
      const events = stepGame(play, { forward: 0.6, right: 0, turn: 0 }, 1 / frames);
      steps += events.filter((event) => event.type === 'step').length;
    }
    return { walked: play.walked, steps };
  };
  const slow = walk(20);
  const fast = walk(240);
  assert.ok(Math.abs(slow.walked - fast.walked) < 0.02, `${slow.walked} and ${fast.walked}`);
  assert.equal(slow.steps, fast.steps);
  assert.ok(slow.steps >= 1);
});

/** Plays until the end and returns how it went. Ten minutes of game time is more than enough. */
function playWithRobot(options) {
  const play = createGame(options);
  const happened = {};
  for (let i = 0; i < 30 * 600 && !play.over; i += 1) {
    for (const { type } of stepGame(play, robotInput(play, 1 / 30), 1 / 30)) happened[type] = (happened[type] ?? 0) + 1;
  }
  return { play, happened };
}

test('a robot finishes the game with real steps, in every level', () => {
  for (const level of levels) {
    for (const seed of seeds(5)) {
      const { play, happened } = playWithRobot({ seed, level, calm: true });
      assert.equal(play.over, 'won', `${level} ${seed} after ${play.time} s`);
      assert.equal(happened.key, LEVELS[level].keys);
      assert.ok(!happened.caught && !happened.gone, 'calm mode has no creature');
    }
  }
});

test('with the creature around, looking at it is enough to win', () => {
  let met = 0;
  for (const level of levels) {
    for (const temper of Object.keys(TEMPERS)) {
      for (const seed of seeds(2)) {
        const { play, happened } = playWithRobot({ seed, level, temper });
        assert.equal(play.over, 'won', `${level} ${temper} ${seed}`);
        met += happened.gone ?? 0;
      }
    }
  }
  assert.ok(met > 3, 'the robot should have met it');
});

test('the creature moves only while nobody looks', () => {
  const play = createGame({ seed: 'STARE', level: 'hard' });
  const { player, creature, maze } = play;
  const free = game.castRay(maze, player.x, player.y, Math.cos(player.angle), Math.sin(player.angle)).distance - 0.5;
  const ahead = Math.min(6, free); // farther away it would be hidden by the fog, where it may move
  assert.ok(ahead >= 2, 'the start looks along a corridor');
  Object.assign(creature, { here: true, x: player.x + Math.cos(player.angle) * ahead, y: player.y + Math.sin(player.angle) * ahead });
  const spot = { x: creature.x, y: creature.y };
  for (let i = 0; i < 60; i += 1) stepGame(play, still, FRAME);
  assert.deepEqual({ x: creature.x, y: creature.y }, spot);
  assert.ok(creature.here && creature.gazed > 0.9);
  // With the back to it, it comes closer.
  player.angle += Math.PI;
  for (let i = 0; i < 30; i += 1) stepGame(play, still, FRAME);
  assert.ok(Math.hypot(creature.x - spot.x, creature.y - spot.y) > 0.3);
  // Looking again sends it away.
  player.angle += Math.PI;
  const events = [];
  for (let i = 0; i < 60 * 4 && creature.here; i += 1) events.push(...stepGame(play, still, FRAME));
  assert.ok(events.some((event) => event.type === 'gone'));
  assert.equal(creature.wait, LEVELS.hard.rest);
});

test('someone who never looks is caught, keeps the keys, and loses after the last chance', () => {
  for (const level of levels) {
    const play = createGame({ seed: 'ASLEEP', level });
    play.keys[0].taken = true;
    const events = [];
    for (let i = 0; i < 30 * 400 && !play.over; i += 1) {
      // Always turned away from it.
      const turn = play.creature.here ? Math.atan2(play.player.y - play.creature.y, play.player.x - play.creature.x) - play.player.angle : 0;
      events.push(...stepGame(play, { ...still, turn }, 1 / 30).map((event) => event.type));
    }
    assert.equal(play.over, 'lost', level);
    assert.equal(events.filter((type) => type === 'caught').length, LEVELS[level].chances - 1);
    assert.ok(play.keys[0].taken);
  }
});

test('the hint leads to a key first and to the exit last, and runs out', () => {
  const play = createGame({ seed: 'HINT', level: 'hard', calm: true });
  assert.ok(game.showTrail(play));
  assert.ok(!game.showTrail(play), 'one trail at a time');
  assert.ok(play.keys.some((key) => tileOf(play.maze, key) === play.trail.at(-1)));
  assert.equal(play.trail[0], tileOf(play.maze, play.player));
  for (let i = 0; i < 100; i += 1) stepGame(play, still, 0.1);
  assert.equal(play.trail.length, 0);
  play.keys.forEach((key) => (key.taken = true));
  assert.ok(game.showTrail(play));
  assert.equal(play.trail.at(-1), play.maze.exit.y * play.maze.size + play.maze.exit.x);
  play.trailTime = 0;
  assert.ok(!game.showTrail(play), 'hard gives two hints');
});

function assertPlayable(theme) {
  for (const name of ['wall', 'floor', 'ceiling', 'fog']) assert.match(theme[name], game.HEX);
  assert.ok(game.contrast(theme.wall, theme.floor) >= 1.6, 'the floor can be told from the wall');
  assert.ok(game.contrast(theme.wall, theme.ceiling) >= 1.15);
  assert.ok(game.contrast(theme.wall, '#000000') >= 2.2, 'the wall is not black');
  assert.ok(game.PATTERNS.includes(theme.pattern) && Object.hasOwn(TEMPERS, theme.temper));
  for (const name of ['fogAmount', 'light']) assert.ok(theme[name] >= 0 && theme[name] <= 1);
  assert.ok(theme.hum >= 40 && theme.hum <= 120);
  assert.ok(game.sightIn(theme) >= 6);
  assert.ok(theme.notes.length >= 3 && theme.notes.length <= 5);
  for (const text of [theme.name, ...theme.notes]) {
    if (typeof text === 'object') assert.ok(text.ar && text.en);
    else assert.ok(text.length > 0 && Array.from(text).length <= 140 && !/[\p{Cc}\p{Cf}]/u.test(text));
  }
}

test('whatever the AI sends, the theme can be played', () => {
  const good = { ...THEMES.pool, name: 'Pool', notes: ['one', 'two', 'three'] };
  const fine = fitTheme(good);
  assert.deepEqual(fine.fixes, []);
  assert.deepEqual(fine.theme, good);

  const hostile = [
    null,
    undefined,
    'text',
    [],
    {},
    { ...good, wall: 'red; background: url(//evil)', fogAmount: 99, light: -5, hum: 20000 },
    { ...good, wall: '#000000', floor: '#000000', ceiling: '#000000', fog: '#000000' },
    { ...good, wall: '#ffffff', floor: '#ffffff', ceiling: '#ffffff' },
    { ...good, wall: '#777777', floor: '#777777', ceiling: '#777777' },
    { ...good, fogAmount: NaN, light: Infinity, hum: '60' },
    { ...good, pattern: 'constructor', temper: '__proto__' },
    { ...good, notes: 'not a list' },
    { ...good, notes: Array(50).fill('x'.repeat(9000)) },
    { ...good, name: '\u202e\u0000\n', notes: ['\u202eabc\u0007', 7, null, {}, '  '] },
    { ...good, name: { toString: 'x' }, notes: [{ ar: 'a' }] },
  ];
  for (const raw of hostile) {
    const { theme, fixes } = fitTheme(raw);
    assertPlayable(theme);
    assert.ok(fixes.length > 0, JSON.stringify(raw)?.slice(0, 80));
    // Fixing something that is already fixed changes nothing, so a saved theme stays the same.
    assert.deepEqual(fitTheme(theme).theme, theme);
  }
  assert.deepEqual(fitTheme({ ...good, fogAmount: 99 }).fixes, ['fogAmount']);
  for (const theme of Object.values(THEMES)) {
    assert.deepEqual(fitTheme(theme).fixes, [], theme.name.en);
    assertPlayable(theme);
  }
});

test('demo mode picks a ready theme from the description', () => {
  assert.equal(game.pickDemoTheme('An abandoned swimming pool at night'), 'pool');
  assert.equal(game.pickDemoTheme('<place>\nالمسبح القديم\n</place>'), 'pool');
  assert.equal(game.pickDemoTheme('مكتبة تحت الأرض'), 'archive');
  assert.equal(game.pickDemoTheme('An empty office'), 'rooms');
  assert.equal(game.pickDemoTheme('سماء واسعة'), 'rooms');
  assert.equal(game.pickDemoTheme(undefined), 'rooms');
});
