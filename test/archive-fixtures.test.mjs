import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = file => JSON.parse(readFileSync(new URL('../src/' + file, import.meta.url)));
const { matches, teams } = json('app/data/archivedFixtures.json');
const { winners } = json('results.json');

test('Public fixtures follow the Merch prize order and contain only completed matches', () => {
  assert.deepEqual(matches.map(m => [m.id, m.roundId]), winners.map(w => [w.matchId, w.roundId]));
  assert.equal(new Set(matches.map(m => m.id)).size, 15);
  for (const match of matches) {
    assert.equal(match.status, 'official_final');
    assert.equal(new Set(match.teams).size, 2);
    for (const id of match.teams) assert(teams.some(team => team.id === id));
    const scores = match.penalties ?? match.score.split('-').map(Number);
    assert.notEqual(scores[0], scores[1]);
    assert.equal(match.advancingTeamId, match.teams[scores[0] > scores[1] ? 0 : 1]);
  }
});
