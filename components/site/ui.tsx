"use client";

// Building blocks for the Children Week site, following the Children Week 2026 design.
import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";
import { isSafeLink } from "@/lib/siteContent";

/** True when there is nothing to show (empty text from the CMS). */
function blank(children: React.ReactNode): boolean {
  return children === null || children === undefined || children === false || (typeof children === "string" && children.trim() === "");
}

export function Wrap({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={`mx-auto max-w-[1200px] px-[23px] py-[45px] md:px-8 md:py-[70px] ${className}`}>
      {children}
    </div>
  );
}

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  if (blank(children)) return null;
  return <div className={`text-[13px] font-bold uppercase tracking-[2px] text-cw-red ${className}`}>{children}</div>;
}

export function H1({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  if (blank(children)) return null;
  return (
    <h1
      className={`mb-[25px] mt-5 max-w-[650px] text-[clamp(40px,4.3vw,65px)] font-bold leading-[1.12] tracking-[-1px] md:tracking-[-2px] km:text-[clamp(32px,3.3vw,49px)] km:leading-[1.55] ${className}`}
    >
      {children}
    </h1>
  );
}

export function H2({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  if (blank(children)) return null;
  return (
    <h2
      id={id}
      className={`mb-5 mt-2.5 text-[clamp(28px,3vw,40px)] font-bold leading-[1.25] tracking-[-1px] km:leading-[1.65] ${className}`}
    >
      {children}
    </h2>
  );
}

export function H3({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  if (blank(children)) return null;
  return <h3 className={`my-3 text-[21px] font-bold leading-[1.4] ${className}`}>{children}</h3>;
}

export function Lead({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  if (blank(children)) return null;
  return <p className={`mb-5 max-w-[750px] text-[18px] text-cw-muted ${className}`}>{children}</p>;
}

export function Subtle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  if (blank(children)) return null;
  return <p className={`mb-5 text-[14px] text-cw-muted ${className}`}>{children}</p>;
}

/** Page header band used at the top of every inner page. */
export function PageTop({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <section className="bg-cw-paper">
      <div className="mx-auto max-w-[1200px] px-[23px] pb-[45px] pt-[55px] md:px-8">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mb-[25px] mt-5 max-w-[1000px] text-[36px] font-bold leading-[1.12] tracking-[-1px] md:text-[48px] km:leading-[1.55]">
          {title}
        </h1>
        <Lead className="mb-0">{lead}</Lead>
      </div>
    </section>
  );
}

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-[5px] border px-[22px] py-3 text-[14px] font-bold no-underline transition-colors";
const btnPrimary = "border-cw-green bg-cw-green text-white hover:bg-cw-deep hover:border-cw-deep";
const btnSecondary = "border-cw-green bg-transparent text-cw-green hover:bg-cw-mint";
const btnDisabled = "cursor-default border-[#d3dcd6] bg-[#eef1ed] text-[#58645e]";

export function btnClass(secondary = false) {
  return `${btnBase} ${secondary ? btnSecondary : btnPrimary}`;
}

/** Internal link styled as a button. */
export function BtnLink({ href, children, secondary = false }: { href: string; children: React.ReactNode; secondary?: boolean }) {
  return (
    <Link href={href} className={btnClass(secondary)}>
      {children}
    </Link>
  );
}

export function Btn({
  children,
  onClick,
  secondary = false,
  className = "",
}: {
  children: React.ReactNode;
  onClick: () => void;
  secondary?: boolean;
  className?: string;
}) {
  return (
    <button type="button" onClick={onClick} className={`${btnClass(secondary)} ${className}`}>
      {children}
    </button>
  );
}

/**
 * A link that may not exist yet: a real (new-tab) button when the URL is set and safe,
 * otherwise a disabled "… · Link to be added" button, as on the reference site.
 */
export function MaybeLink({ url, label, secondary = false }: { url?: string | null; label: string; secondary?: boolean }) {
  const { tx } = useI18n();
  if (isSafeLink(url)) {
    const internal = url.startsWith("/");
    return (
      <a
        href={url}
        className={btnClass(secondary)}
        {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      >
        {label}
      </a>
    );
  }
  return (
    <button type="button" disabled className={`${btnBase} ${btnDisabled}`}>
      {label} · {tx("Link to be added", "នឹងបន្ថែមតំណ")}
    </button>
  );
}

export function Buttons({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`my-[26px] flex flex-wrap gap-3 ${className}`}>{children}</div>;
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <article className={`rounded-[9px] border border-cw-line bg-white p-[22px] md:p-[26px] [&_p]:text-cw-muted ${className}`}>
      {children}
    </article>
  );
}

export function Tag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-block rounded px-2.5 py-1 text-[12px] font-bold tracking-[0.5px] text-cw-green bg-cw-mint ${className}`}>
      {children}
    </span>
  );
}

export const cardLinkClass =
  "inline-block border-0 bg-transparent p-0 text-[14px] font-bold text-cw-green underline underline-offset-[5px] hover:text-cw-deep";

/** Underlined text link; links to other sites open in a new tab. */
export function CardLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  if (!href.startsWith("/")) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${cardLinkClass} ${className}`}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={`${cardLinkClass} ${className}`}>
      {children}
    </Link>
  );
}

export function Notice({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  if (blank(children)) return null;
  return (
    <div className={`my-[25px] border-l-[3px] border-[#c78c22] bg-[#fff8e8] px-[22px] py-[18px] text-[14px] text-[#705222] ${className}`}>
      {children}
    </div>
  );
}

/** List with the red ✳ marker and thin dividers. */
export function StarList({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="m-0 list-none p-0">
      {items.map((item) => (
        <li key={item} className="flex gap-3.5 border-b border-cw-line py-[15px]">
          <span aria-hidden className="text-cw-red">
            ✳
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function Grid3({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`grid gap-6 md:grid-cols-3 ${className}`}>{children}</div>;
}

export function TwoCol({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`grid gap-[25px] md:grid-cols-2 md:gap-[70px] ${className}`}>{children}</div>;
}

export function SectionHead({ eyebrow, title, aside }: { eyebrow: string; title: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-7 md:flex md:items-end md:justify-between md:gap-5">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <H2>{title}</H2>
      </div>
      {aside ? <div className="mt-[15px] max-w-[520px] text-cw-muted md:mt-0 [&_p]:m-0">{aside}</div> : null}
    </div>
  );
}

/** Multi-paragraph text from the CMS: blank lines separate paragraphs, single newlines break lines. */
export function Paras({ text, className = "mb-5" }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {paragraphs.map((paragraph, i) => (
        <p key={i} className={`whitespace-pre-line ${className}`}>
          {paragraph}
        </p>
      ))}
    </>
  );
}

export function Loading() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Loading">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-cw-green border-t-transparent" />
    </div>
  );
}
