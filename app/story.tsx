"use client";

import Image, { type StaticImageData } from "next/image";
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import bow from "./chars/bow.webp";
import calm from "./chars/calm.webp";
import goodbye from "./chars/goodbye.webp";
import hero from "./chars/hero.webp";
import point from "./chars/point.webp";
import scroll from "./chars/scroll.webp";
import wave from "./chars/wave.webp";
import { content } from "./content";
import ReplyBox from "./reply-box";
import { Backdrop, Leaves, Smoke } from "./scene";

const { opening, yesterday, theOne, now, respect, stay, end } = content;

// A beat is one moment of the story: a picture and a few words.
type Beat = { src: StaticImageData; alt: string; text: ReactNode; words: string; tone?: string };
type Screen = { title: string; mood?: string; effect?: string; quiet?: boolean; beats: Beat[] };

// Words appear one after another, like anime dialogue.
function Say({ children }: { children: string }) {
  return (
    <p>
      {children.split(" ").map((word, i) => (
        <span className="word" style={{ animationDelay: `${i * 70}ms` }} key={i}>
          {word}{" "}
        </span>
      ))}
    </p>
  );
}

const beat = (src: StaticImageData, alt: string, words: string): Beat => ({
  src,
  alt,
  words,
  text: <Say>{words}</Say>,
});

const waving = "A young ninja waving, a bit embarrassed";
const bowing = "The ninja bowing deeply";
const pointing = "A kunoichi pointing straight at you";
const standing = "A kunoichi standing calm with arms folded";
const heroic = "The kunoichi in a heroic pose with a golden aura";
const leaving = "The ninja walking away, waving goodbye";

const screens: Screen[] = [
  { title: opening.title, beats: [opening.intro, opening.text].map((line) => beat(wave, waving, line)) },
  {
    title: yesterday.title,
    mood: "night",
    quiet: true,
    beats: [
      ...[...yesterday.lines, yesterday.lead].map((line) => beat(bow, bowing, line)),
      {
        src: bow,
        alt: bowing,
        words: `${yesterday.sorry} ${yesterday.after} and a moment to let it sit`,
        tone: "unroll",
        text: (
          <>
            <p className="sorry">{yesterday.sorry}</p>
            <p>{yesterday.after}</p>
          </>
        ),
      },
    ],
  },
  { title: theOne.title, effect: "dash", beats: theOne.lines.map((line) => beat(point, pointing, line)) },
  { title: now.title, beats: now.lines.map((line) => beat(scroll, "The ninja studying a scroll", line)) },
  {
    title: respect.title,
    beats: [
      beat(calm, standing, respect.intro),
      ...respect.items.map((item) => ({
        src: calm,
        alt: standing,
        words: `${item.title} ${item.text}`,
        text: (
          <>
            <h2>{item.title}</h2>
            <Say>{item.text}</Say>
          </>
        ),
      })),
    ],
  },
  {
    title: stay.title,
    mood: "sunrise",
    effect: "aura",
    beats: [...stay.lines, stay.joke].map((line) => beat(hero, heroic, line)),
  },
  {
    title: end.title,
    mood: "night",
    effect: "leaving",
    beats: [
      ...end.lines.map((line) => beat(goodbye, leaving, line)),
      { ...beat(goodbye, leaving, end.hope), tone: "highlight" },
    ],
  },
];

const respectScreen = screens.findIndex((s) => s.title === respect.title);

// Time to read a beat, in milliseconds.
const readingTime = (words: string) => 2200 + words.split(" ").length * 380;

export default function Story() {
  const [at, setAt] = useState({ screen: 0, beat: 0 });
  const [paused, setPaused] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const down = useRef(0);
  const [replying, setReplying] = useState(false);

  const screen = screens[at.screen];
  const current = screen.beats[at.beat];
  const finished = at.screen === screens.length - 1 && at.beat === screen.beats.length - 1;

  function next() {
    setAt(({ screen, beat }) => {
      if (beat < screens[screen].beats.length - 1) return { screen, beat: beat + 1 };
      if (screen < screens.length - 1) return { screen: screen + 1, beat: 0 };
      return { screen, beat };
    });
  }

  function back() {
    setAt(({ screen, beat }) => {
      if (beat > 0) return { screen, beat: beat - 1 };
      if (screen > 0) return { screen: screen - 1, beat: 0 };
      return { screen, beat };
    });
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.target as Element).closest("dialog")) return;
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") back();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Tap to go on, swipe to go either way. Every tap throws a few sparks.
  function onPointerUp(event: PointerEvent) {
    if ((event.target as Element).closest("button, dialog")) return;
    const moved = event.clientX - down.current;
    if (moved > 50) return back();
    setBursts((all) => [...all.slice(-3), { id: event.timeStamp, x: event.clientX, y: event.clientY }]);
    next();
  }

  return (
    <main
      className={`screen ${screen.mood ?? "sunset"}`}
      onPointerDown={(event) => (down.current = event.clientX)}
      onPointerUp={onPointerUp}
    >
      <Backdrop />
      {!screen.quiet && <Leaves />}
      <Smoke key={at.screen} />

      {/* One bar per screen. The filling piece is also the timer that moves the story on. */}
      <div className="progress" aria-hidden="true">
        {screens.map((s, i) => (
          <span key={s.title}>
            {s.beats.map((b, j) => {
              const active = i === at.screen && j === at.beat;
              const done = i < at.screen || (i === at.screen && j < at.beat);
              return (
                <span key={j}>
                  {(done || active) && (
                    <i
                      key={`${active}`}
                      className={active ? "timer" : undefined}
                      style={
                        active
                          ? {
                              animationDuration: `${readingTime(b.words)}ms`,
                              animationPlayState: paused ? "paused" : "running",
                            }
                          : undefined
                      }
                      onAnimationEnd={active ? next : undefined}
                    />
                  )}
                </span>
              );
            })}
          </span>
        ))}
      </div>

      <h1 key={screen.title}>{screen.title}</h1>

      <div className={`stage ${screen.effect ?? ""}`}>
        <div className="figure" key={current.src.src}>
          <Image src={current.src} alt={current.alt} unoptimized loading="eager" draggable={false} />
          <i aria-hidden="true" />
        </div>
      </div>

      <div className="talk">
        {at.screen === respectScreen && (
          <div className="seals">
            {respect.items.map((item, i) => (
              <button
                key={item.title}
                type="button"
                className={i < at.beat ? "lit" : undefined}
                aria-label={item.title}
                aria-current={i === at.beat - 1}
                onClick={() => setAt({ screen: respectScreen, beat: i + 1 })}
              >
                ✦
              </button>
            ))}
          </div>
        )}
        <div className="box" aria-live="polite">
          <div className={`words ${current.tone ?? ""}`} key={`${at.screen}-${at.beat}`}>
            {current.text}
          </div>
        </div>
      </div>

      <nav>
        <button type="button" onClick={back} disabled={at.screen === 0 && at.beat === 0}>
          Back
        </button>
        {!finished && (
          <button type="button" onClick={() => setPaused(!paused)}>
            {paused ? "Play" : "Pause"}
          </button>
        )}
        {finished ? (
          <>
            <button type="button" onClick={() => setAt({ screen: 0, beat: 0 })}>
              Replay
            </button>
            <button type="button" className="next" onClick={() => setReplying(true)}>
              Reply
            </button>
          </>
        ) : (
          <button type="button" className="next" onClick={next}>
            Next
          </button>
        )}
      </nav>

      {replying && <ReplyBox onClose={() => setReplying(false)} />}

      {bursts.map((burst) => (
        <div className="burst" style={{ left: burst.x, top: burst.y }} key={burst.id} aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <span style={{ rotate: `${i * 45}deg` }} key={i} />
          ))}
        </div>
      ))}
    </main>
  );
}
