import Link from "next/link";

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header>
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function SavedNote({ flag, text }: { flag: string; text: string }) {
  if (flag !== "1") return null;
  return <p className="note-ok">{text}</p>;
}

export function ErrorNote({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className="note-bad" role="alert">
      {text}
    </p>
  );
}

export function Empty({ text, href, label }: { text: string; href?: string; label?: string }) {
  return (
    <div className="panel">
      <p>{text}</p>
      {href && label ? (
        <Link className="btn" href={href}>
          {label}
        </Link>
      ) : null}
    </div>
  );
}

export function EnergyPips({ value }: { value: number }) {
  return (
    <span className="pips" aria-label={`Energy ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((pip) => (
        <span key={pip} className={pip <= value ? "pip on" : "pip"} />
      ))}
    </span>
  );
}

export function ArticleBody({ content }: { content: string }) {
  return (
    <div className="prose">
      {content.split(/\n\n+/).map((paragraph) => (
        <p key={paragraph.slice(0, 48)}>{paragraph}</p>
      ))}
    </div>
  );
}
