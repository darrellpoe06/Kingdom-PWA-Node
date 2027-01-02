// A reaction's own round picture and color, for the button, the row of them and the names (DR-2379, DR-2670).
import React from 'react';
import UiIcon from './UiIcon.jsx';
import ReactionIcon from './ReactionIcon.jsx';
import { reactionDef } from '../lib/reactions.js';

const HEART = 'love';
// Each its own color. True red is the Blood's (DR-0099): only the Lamb wears it.
export const COLOR = {
  love: '#d9486e',
  like: '#2f6fde',
  'thumbs-up': '#a8700f',
  'thumbs-down': '#6b6560',
  lamb: '#a3121a',
  lion: '#b8650f',
  crown: '#9a7410',
  fire: '#c94f0e',
  dove: '#3578b0',
  bread: '#96632d',
  vine: '#4f7a3a',
  water: '#1f7796',
  star: '#5a55a8',
  sun: '#b8650f',
  sword: '#55606b',
  shepherd: '#4f7a3a',
  wind: '#4b7f8c',
  oil: '#8a6d1a',
  light: '#9a7410',
};
export const colorOf = (k) => ({ '--rx': COLOR[k] || '#5a55a8' });

export function Bubble({ k, label = false }) {
  const def = reactionDef(k);
  return (
    <span className="rx-bubble" style={colorOf(k)}>
      {k === HEART ? <UiIcon name="heartFilled" /> : <ReactionIcon name={(def && def.icon) || 'like'} title={label && def ? def.label : undefined} />}
    </span>
  );
}
