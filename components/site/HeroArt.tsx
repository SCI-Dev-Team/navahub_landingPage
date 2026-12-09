"use client";

import { useI18n } from "@/components/I18nProvider";

/** Flat illustration of a climate-resilient school with two children (from the Children Week 2026 design). */
export default function HeroArt() {
  const { tx } = useI18n();
  return (
    <svg
      viewBox="0 0 600 560"
      role="img"
      aria-label={tx(
        "Illustration of a resilient school, children and nature",
        "គំនូរតំណាងសាលារៀនដែលធន់នឹងអាកាសធាតុ កុមារ និងធម្មជាតិ",
      )}
      className="h-auto w-full max-w-[410px] md:max-w-[580px]"
    >
      <circle cx="300" cy="270" r="235" fill="#d2dfcc" />
      <circle cx="448" cy="110" r="39" fill="#e9b94d" />
      <path d="M40 441Q185 345 315 421T590 405V560H40" fill="#7b9d77" />
      <path d="M0 492Q250 420 600 491V560H0" fill="#547d5f" />
      <path d="M138 239L304 122L470 239" fill="#b83a31" />
      <path d="M160 239H448V403H160Z" fill="#faf9ec" />
      <path d="M137 239H470" stroke="#174b40" strokeWidth="9" />
      <path d="M272 300H333V403H272Z" fill="#366f62" />
      <path d="M184 266H237V315H184ZM367 266H420V315H367Z" fill="#92b9b0" />
      <path d="M210 266V315M184 291H237M393 266V315M367 291H420" stroke="#f5f7ee" strokeWidth="5" />
      <rect x="267" y="209" width="73" height="30" rx="3" fill="#e9b94d" />
      <path d="M283 218H324M283 229H315" stroke="#174b40" strokeWidth="3" />
      <path d="M80 245V430" stroke="#365b3b" strokeWidth="13" />
      <ellipse cx="76" cy="220" rx="52" ry="76" fill="#467a50" />
      <path d="M514 309V444" stroke="#365b3b" strokeWidth="11" />
      <ellipse cx="517" cy="282" rx="43" ry="65" fill="#639363" />
      <circle cx="235" cy="402" r="22" fill="#b8774c" />
      <path d="M214 393Q235 365 256 396" fill="#253b30" />
      <path d="M210 433Q234 416 258 433L271 491H199Z" fill="#e9b94d" />
      <path d="M220 490L215 535M250 490L254 535" stroke="#263e34" strokeWidth="12" strokeLinecap="round" />
      <path d="M211 438L180 470M257 438L291 461" stroke="#b8774c" strokeWidth="12" strokeLinecap="round" />
      <circle cx="359" cy="403" r="23" fill="#d99e6d" />
      <path d="M336 399Q335 368 359 373Q386 370 384 410L372 400V391H346Z" fill="#253b30" />
      <path d="M337 436Q358 421 381 435L392 492H326Z" fill="#d95547" />
      <path d="M344 491L340 537M372 491L377 537" stroke="#263e34" strokeWidth="12" strokeLinecap="round" />
      <path d="M338 441L303 461M381 439L410 416" stroke="#d99e6d" strokeWidth="12" strokeLinecap="round" />
      <path d="M410 416L430 384" stroke="#d99e6d" strokeWidth="11" strokeLinecap="round" />
      <path d="M75 98Q92 80 108 98M110 120Q126 102 142 120" fill="none" stroke="#55735c" strokeWidth="4" />
      <path d="M445 497Q459 458 476 490M455 510Q485 477 490 505" fill="#c3d5b8" />
    </svg>
  );
}
