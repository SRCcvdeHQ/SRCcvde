import { useState } from "react";

const deck = [
  {
    id: "nexus",
    name: "Nexus",
    what: "A research storefront with customer accounts",
    href: "https://nexus.sciencebyhugs.com",
    img: "/work/nexus.jpg",
    w: 1600,
    h: 800,
  },
  {
    id: "pearce",
    name: "Benjamin Pearce",
    what: "A filmmaker’s home for their films and channels",
    href: "https://benjaminmpearce.github.io/benpearce-linktree/",
    img: "/work/ben-pearce.jpg",
    w: 1600,
    h: 800,
  },
  {
    id: "stone",
    name: "Stone-Bruckner Group",
    what: "A corporate site with a private employee portal",
    href: "https://stonebrucknergroup.com",
    img: "/work/stone-bruckner.jpg",
    w: 960,
    h: 1200,
  },
];

/** Real client sites, stacked like prints on a desk. Pick one to bring it forward. */
export function WorkDeck() {
  // Back to front; the last id is the site on top.
  const [order, setOrder] = useState(deck.map((d) => d.id));
  const top = deck.find((d) => d.id === order[order.length - 1])!;
  return (
    <div className="deck">
      <div className="deck-pile" role="group" aria-label="Recent projects">
        {deck.map((d) => (
          <button
            key={d.id}
            type="button"
            className={`deck-card deck-${d.id}`}
            style={{ zIndex: order.indexOf(d.id) + 1 }}
            aria-pressed={d.id === top.id}
            aria-label={`Show ${d.name}`}
            onClick={() =>
              setOrder((o) => [...o.filter((id) => id !== d.id), d.id])
            }
          >
            <img src={d.img} alt="" width={d.w} height={d.h} decoding="async" />
          </button>
        ))}
      </div>
      <p className="deck-cap m0" aria-live="polite">
        <span>
          <strong>{top.name}.</strong> {top.what}.
        </span>{" "}
        <a href={top.href}>Visit the site</a>
      </p>
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  accent,
  copy,
  children,
  small = false,
}: {
  small?: boolean;
  eyebrow: string;
  title: string;
  accent?: string;
  copy?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="wrap subhero">
      <p className="t-mono fd c-mute2" style={{ margin: "0 0 28px" }}>
        § {eyebrow}
      </p>
      <h1
        className={small ? "t-h2 fd m0" : "t-dis t-dis-sm fd m0"}
        style={{ animationDelay: ".08s" }}
      >
        {title}
        {accent && (
          <>
            {" "}
            <span>{accent}</span>
          </>
        )}
      </h1>
      {copy && (
        <p
          className="t-lead fd c-cream"
          style={{
            margin: "clamp(32px, 4vw, 56px) 0 0",
            maxWidth: 760,
            fontSize: "clamp(20px, 2vw, 28px)",
            animationDelay: ".16s",
          }}
        >
          {copy}
        </p>
      )}
      {children}
    </section>
  );
}
