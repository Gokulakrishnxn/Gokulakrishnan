"use client";

import { Bento, Key, Stage, Typed, Wave, useBeats } from "../stage";
import "./base.css";
import "./kivo.css";

function Hero() {
  const b = useBeats([800, 350, 2300, 420, 3600, 500], 4);
  const talking = b === 1 || b === 2;
  return (
    <>
      <div className="kv-mail win">
        <div className="kv-bar"><span className="lights"><i /></span><span>New message</span></div>
        <div className="kv-to"><i>To</i> Priya</div>
        <div className="kv-to"><i>Subject</i> Launch plan</div>
        <p data-out={b === 5 || undefined}><Typed on={b === 4} speed={7}>Hi Priya, the beta goes out on Friday. Can you send me the launch notes before then?</Typed><u /></p>
      </div>
      <div className="kv-pill" data-on={(b >= 1 && b <= 3) || undefined}><Wave n={17} on={talking} /></div>
      <Key className="kv-fn" down={talking}>fn</Key>
    </>
  );
}

function Hold() {
  const b = useBeats([900, 1900], 1);
  return <div className="kv-hold" data-on={b === 1 || undefined}><i /><i /><i /><Key down={b === 1}>fn</Key></div>;
}

function Phone() {
  const b = useBeats([900, 2200, 2600, 500], 2);
  return (
    <div className="kv-phone">
      <div className="kv-island" data-on={b === 1 || undefined}><Wave n={11} on={b === 1} /></div>
      <p data-on={b === 2 || undefined}>Running ten minutes late. Start without me.</p>
    </div>
  );
}

function Clean() {
  const b = useBeats([1700, 1200, 2900, 500], 2);
  return (
    <div className="kv-clean" data-b={b}>
      <p><s>so um</s> the beta goes out on <s>uh thursday no wait</s> friday</p>
      <p>The beta goes out on Friday.</p>
    </div>
  );
}

function Race() {
  return <div className="kv-race"><div><b>150</b><span>words a minute, spoken</span><i /></div><div><b>50</b><span>words a minute, typed</span><i /></div></div>;
}

export function KivoDemo() {
  return (
    <Bento layout="b" caption="Hold a key, talk, let go. The Mac app and the iPhone keyboard.">
      <Stage w={550} h={309} className="kv hero" label="A key is held, a waveform listens, and a clean sentence lands in an email."><Hero /></Stage>
      <div className="col">
        <Stage w={172} h={126} className="kv hold" label="The fn key, held down."><Hold /></Stage>
        <Stage w={172} h={226} className="kv phone" label="On iPhone, the Dynamic Island listens and a message appears."><Phone /></Stage>
      </div>
      <div className="col">
        <Stage w={370} h={176} className="kv clean" label="Filler words and a self-correction are removed from a spoken sentence."><Clean /></Stage>
        <Stage w={370} h={176} className="kv race" label="Most people speak about 150 words a minute and type about 50."><Race /></Stage>
      </div>
    </Bento>
  );
}
