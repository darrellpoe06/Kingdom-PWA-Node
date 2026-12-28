// The boards that show the build's own records, each opened with them (DR-2461, lib/board-records.js).
import whenOpened from './WhenOpened.jsx';

const board = (load) =>
  whenOpened(load, 'Opening the board…', 'This board is not on this phone yet, and it could not be reached. It opens here when the signal is back.');

export const BuildBoard = board(() => import('./BuildBoard.jsx'));
export const PerpetualReport = board(() => import('./PerpetualReport.jsx'));
export const AriReview = board(() => import('./AriReview.jsx'));
export const GovernanceQueue = board(() => import('./GovernanceQueue.jsx'));
export const OperationsIntelligence = board(() => import('./OperationsIntelligence.jsx'));
export const Discussions = board(() => import('./Discussions.jsx'));
export const ReviewsPeek = board(() => import('./ReviewsPeek.jsx'));
