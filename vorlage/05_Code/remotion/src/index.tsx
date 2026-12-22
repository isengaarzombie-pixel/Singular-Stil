import React from 'react';
import { AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '../../figur/data.js';
import '../../figur/kern.js';
import '../../figur/formen.js';
import '../../figur/buehne.js';
import '../../figur/folge.js';
import './schrift.css';

type Bild = { bg: string; strich: number; paths: string[]; fein: string[]; eye: { x: number; y: number; rx: number; ry: number }; caption: string };
const { Singular, SINGULAR_DATA } = globalThis as unknown as { Singular: { frame: (t: number, format: string) => Bild; F: Record<string, { w: number; h: number }> }; SINGULAR_DATA: { frames: number; fps: number; duration: number } };

const Zeichnung: React.FC<{ t: number; format: string; breite?: number }> = ({ t, format, breite }) => {
  const { w, h } = Singular.F[format], f = Singular.frame(t, format), b = breite || w;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={b} height={(b * h) / w} style={{ backgroundColor: f.bg, display: 'block' }}>
      <g fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round">
        {f.paths.map((d, i) => <path key={i} strokeWidth={f.strich} d={d} />)}
        {f.fein.map((d, i) => <path key={`f${i}`} strokeWidth={f.strich * 0.68} d={d} />)}
      </g>
      <ellipse cx={f.eye.x} cy={f.eye.y} rx={f.eye.rx} ry={f.eye.ry} fill="#FFFFFF" />
      {f.caption ? <text x={w / 2} y={h * (h > w ? 0.79 : 0.9)} textAnchor="middle" fill="#FFFFFF" style={{ fontFamily: 'Nunito', fontWeight: 700, fontSize: Math.min(w, h) * 0.046 }}>{f.caption}</text> : null}
    </svg>
  );
};

const Film: React.FC<{ format: string }> = ({ format }) => (
  <AbsoluteFill>
    <Zeichnung t={useCurrentFrame() / useVideoConfig().fps} format={format} />
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);

// Kontaktbogen: mehrere Zeitpunkte in einem Standbild (python singular.py bogen)
type BogenProps = { zeiten: number[]; spalten: number; format: string };
const HOEHE = 360;
const Bogen: React.FC<BogenProps> = ({ zeiten, spalten, format }) => {
  const { w, h } = Singular.F[format], b = Math.round((HOEHE * w) / h);
  return (
    <AbsoluteFill style={{ display: 'grid', gridTemplateColumns: `repeat(${spalten}, ${b}px)`, gap: 4, backgroundColor: 'black', alignContent: 'start' }}>
      {zeiten.map((t, i) => (
        <div key={i} style={{ position: 'relative' }}>
          <Zeichnung t={t} format={format} breite={b} />
          <div style={{ position: 'absolute', left: 10, top: 6, color: 'white', fontFamily: 'Nunito', fontSize: 20 }}>{t.toFixed(2)} s</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

registerRoot(() => (
  <>
    {Object.entries(Singular.F).map(([k, { w, h }]) => (
      <Composition key={k} id={`Folge-${k}`} component={Film} defaultProps={{ format: k }} durationInFrames={SINGULAR_DATA.frames} fps={SINGULAR_DATA.fps} width={w} height={h} />
    ))}
    <Composition id="Bogen" component={Bogen} defaultProps={{ zeiten: [2, 4, 6], spalten: 3, format: '16x9' } as BogenProps} durationInFrames={1} fps={30} width={1920} height={1080}
      calculateMetadata={({ props }) => { const { w, h } = Singular.F[props.format]; return { width: props.spalten * (Math.round((HOEHE * w) / h) + 4), height: Math.ceil(props.zeiten.length / props.spalten) * (HOEHE + 4) }; }} />
  </>
));
