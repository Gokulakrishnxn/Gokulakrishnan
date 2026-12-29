import Link from "next/link";
import type { ReactNode } from "react";

type Props = { name: string; logo?: string; /** A mark that stands in for the words on phones, in a list with the class "marks". */ icon?: string; desc?: string; href?: string; meta?: ReactNode; child?: boolean; handle?: boolean; isNew?: boolean };

export function Row({ name, logo, icon, desc, href, meta, child, handle, isNew }: Props) {
  const text = <>{/* eslint-disable-next-line @next/next/no-img-element */}{logo && <span className="logo"><img src={logo} alt="" width={18} height={18} /></span>}{icon && <svg className="mark" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={icon} /></svg>}<b>{name}</b>{desc && <><span className="sep">, </span>{/* Handles keep their case on phones, where descriptions start a line. */}<span className={handle ? "desc handle" : "desc"}>{desc}</span></>}</>;
  return (
    <li className={child ? "row child" : logo ? "row has-logo" : "row"}>
      <span>{href ? <Link href={href}>{text}</Link> : text}{isNew && <span className="new">New</span>}</span>
      {meta && <span className="meta">{meta}</span>}
    </li>
  );
}
