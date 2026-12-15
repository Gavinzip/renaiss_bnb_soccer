import { useState } from 'react';
import { ScheduleRoom } from './components/control-room/ScheduleRoom';
import { VoteRoom } from './components/control-room/VoteRoom';
import { useCampaignCopy } from './i18n/useCampaignCopy';
import fixtures from './data/archivedFixtures.json';

const matches = fixtures.matches;
const teamsById = new Map(fixtures.teams.map(team => [team.id, {
  ...team, flagSrc: 'https://pub-7230fa99c50e44e9b241e47cac526165.r2.dev/archive/2026-v1/' + team.code + '.svg',
}]));
const noAllocations = [];
const closed = { 'zh-Hant': '投票已結束', en: 'Voting closed', ko: '투표 종료' };

export default function ArchiveMatches({ view, rounds }) {
  const { locale, t, roundLabel } = useCampaignCopy();
  const [activeRound, setRound] = useState(rounds[0]);
  const [matchId, setMatch] = useState(null);
  const [teamId, setTeam] = useState(null);
  const selectedMatch = matches.find(match => match.id === matchId);
  const common = {
    roundAllocations: noAllocations, activeRound, activeRoundId: activeRound.id, rounds, matches, teamsById, selectedMatch,
    onSelectMatch(id) { setMatch(id); setTeam(null); },
    onSelectTeam: setTeam,
  };
  return <>
    <nav className="archive-rounds fixture-rounds" aria-label={t('common.round')}>
      {rounds.map(round => (
        <button key={round.id} type="button" aria-pressed={activeRound === round}
          onClick={() => { setRound(round); setMatch(null); setTeam(null); }}>
          {roundLabel(round)}
        </button>
      ))}
    </nav>
    {view === 'schedule' ? <ScheduleRoom {...common} /> :
      <VoteRoom {...common} selectedTeamId={teamId} votePoolReady={false}
        voteActionBlocked voteActionBlockReason={closed[locale]} />}
  </>;
}
