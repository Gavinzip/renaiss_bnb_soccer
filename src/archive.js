// Merch public release. The historical sourceUrl is metadata only.
import { winners, roundSnapshots, sourceStatus, generatedAt } from './results.json';
export const media = path => 'https://pub-fd5fa8e098d94c8ead196fd300540428.r2.dev/event-experiences/rcf46f71ce3488f0343c1/' + path;
export const results = {
  sourceStatus, generatedAt,
  videoUrl: 'https://pub-7230fa99c50e44e9b241e47cac526165.r2.dev/draw/winner-reveal-2026-06-17-hq.mp4',
  winners: winners.map(winner => ({
    ...winner, profile: { ...winner.profile,
      avatarUrl: winner.profile.avatarAsset && media(winner.profile.avatarAsset) }
  })),
  roundSnapshots: roundSnapshots.map(round => ({
    ...round, proof: { ...round.proof, ledgerDownloadUrl: media(round.ledgerAsset) }
  }))
};
