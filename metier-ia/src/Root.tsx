import React from 'react';
import { Composition } from 'remotion';
import { Short } from './Short';
import type { Plan } from './types';

const vide: Plan = {
  total: 60, audio: null, mots: [], scenes: [],
  perso: { peau: '#c68642', cheveux: '#2b1d14', haut: '#3a86ff', bas: '#2d3142', coiffure: 'court' },
};

export const Racine: React.FC = () => (
  <Composition
    id="Short"
    component={Short as unknown as React.FC<Record<string, unknown>>}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={60}
    defaultProps={vide as unknown as Record<string, unknown>}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.max(30, (props as unknown as Plan).total) })}
  />
);
