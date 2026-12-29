import type { CSSProperties } from "react";
import { today } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { formatShortDate } from "@/shared/lib/localDate";
import { CAT_GLYPHS, CAT_GLYPH_BOX, CAT_POP_NUMBERS } from "./catPopNumbers";
import { useCatEasterEgg } from "./useCatEasterEgg";
import styles from "./PlannerArt.module.css";

/** A study buddy at a desk. The little flip calendar shows the local date. */
export function PlannerArt({ size }: { size: "small" | "large" }) {
  const { language } = useLanguage();
  const { burst, onCatClick } = useCatEasterEgg();
  return (
    <svg
      className={styles.scene}
      data-size={size}
      aria-hidden="true"
      viewBox="0 0 510 306"
      fill="none"
      stroke="#202638"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Window, clouds and afternoon sun */}
      <path fill="#a5d9fc" d="M89 267V153a166 137 0 0 1 332 0v114Z" />
      <circle cx="323" cy="91" r="42" fill="#ffcc39" />
      <path fill="#fffdf4" d="M83 133c-32 0-28-29-3-29 1-31 45-36 53-6 29-6 36 35 11 35Z
        M369 122c-25 0-22-24-4-25 5-26 39-26 45 0 25-2 26 25 8 25Z" />
      <path stroke="#fffdf4" d="M171 61h36m-16 10h31m123 82h28" />
      <path fill="#74bc8b" d="M89 201q69-55 163 4 98-73 169-27v89H89Z" />
      {/* Cat */}
      <g className={styles.cat} onClick={onCatClick}>
        {/* Tail */}
        <path strokeWidth="27" d="M329 246c80 5 18-85 75-85 30 0 30 43 6 43" />
        <path stroke="#fffdf4" strokeWidth="4" d="m387 151 10 20m-20-11 15 13" />
        <path fill="#202638" d="M202 268q-15-69 14-94c-51-12-43-54-41-93 1-20 7-26 19-16l30 23q23-5 50 0l31-25q11-10 15 6c6 29 20 93-24 105q52 17 56 94Z" />
        <path fill="#ff9f90" stroke="none" d="m185 80 4 29 18-12Zm125-2-20 18 24 10Z" />
        <g className={styles.eyes} stroke="none" fill="#fffdf4">
          <ellipse cx="219" cy="134" rx="18" ry="21" />
          <ellipse cx="278" cy="134" rx="18" ry="21" />
          <g fill="#202638">
            <ellipse cx="214" cy="139" rx="8" ry="13" />
            <ellipse cx="273" cy="139" rx="8" ry="13" />
          </g>
          <circle cx="217" cy="134" r="3" />
          <circle cx="276" cy="134" r="3" />
        </g>
        <path fill="#ff9f90" stroke="none" d="M243 146q6-3 12 0l-6 6Z" />
        <path stroke="#fffdf4" strokeWidth="2.5" d="M239 155q5 6 10-2 5 8 10 2" />
        <path d="m181 144-23-6m24 14-24 4m164-12 24-8m-23 17 24 3" />
        <path fill="#ff754d" d="M210 174q41 18 87-1l3 13q-46 20-93 2Z" />
        <circle cx="267" cy="198" r="10" fill="#ffd244" />
      </g>
      {/* Laptop and paw */}
      <path fill="#627bed" d="M131 178h136q9 0 11 9l17 72h37v10H140l-17-80q-2-11 8-11Z" />
      <path d="M140 259h155" />
      <path fill="#fffdf4" d="m204 202 7 12 14 1-10 10 3 13-13-7-12 7 3-14-10-9 14-2Z" />
      <path className={styles.cat} onClick={onCatClick} fill="#202638" stroke="#fffdf4" d="M305 252c-1-24 40-25 42 1q-1 9-19 6-23 3-23-7Z" />
      <path stroke="#fffdf4" strokeWidth="2" d="m317 259 1-7m11 7 2-7" />
      {/* Books and live desk calendar */}
      <path fill="#ff875f" d="M28 248h124v20H28q-11-10 0-20Z" />
      <path fill="#fffdf4" d="M150 253H33q-6 5 0 10h117" />
      <path fill="#57b78c" d="M44 229h95v19H44Z" />
      <path stroke="#fffdf4" d="M56 234v9m8-9v9m55-9v9" />
      <g transform="rotate(-6 89 229)">
        <rect x="49" y="170" width="83" height="59" rx="6" fill="#fffdf4" />
        <path fill="#ff754d" d="M49 187v-12q0-5 6-5h71q6 0 6 5v12Z" />
        <path d="M66 164v12m49-12v12" />
        <text x="90" y="215" textAnchor="middle" fontSize="18" fontWeight="700" fill="#202638" stroke="none">
          {formatShortDate(today(), language)}
        </text>
      </g>
      {/* A sprig in a striped pot */}
      <path fill="#54af82" d="M417 224c-44 3-56-30-56-48q39-5 56 48Zm9-4q0-65 55-70-2 56-55 70Zm-2-16q-27-39 5-69 21 33-5 69Z" />
      <path d="M418 235q1-39 42-65m-40 62-39-39m43 27 4-62" />
      <path fill="#fc7858" d="M387 215h73l-10 53h-54Z" />
      <path stroke="#ffde85" strokeWidth="7" d="m402 221 6 40m14-40v40m20-40-5 40" />
      <path fill="#ff9360" d="M383 214h81v12h-81Z" />
      <path strokeWidth="4" d="M13 269h474m-85 12h59m-395 0h86m12 0h7" />
      <g className={styles.sparkles} fill="#ffe35a">
        <path d="M65 38q3 19 20 21-17 3-20 22-3-19-20-22 17-2 20-21Zm381 12q2 14 15 16-13 2-15 16-3-14-16-16 13-2 16-16Z" />
        <path d="M34 137h14m-7-7v14m424-36h14m-7-7v14" />
      </g>
      {burst > 0 && (
        <g key={burst} className={styles.burst} aria-hidden="true">
          {CAT_POP_NUMBERS.map((pop) => (
            <g key={`${pop.digit}-${pop.delay}`} transform={`translate(${pop.x} ${pop.y}) rotate(${pop.rotate})`}>
              <g className={styles.popNumber} style={{ "--pop-delay": `${pop.delay}ms` } as CSSProperties}>
                <g transform={`scale(${pop.size / CAT_GLYPH_BOX.baseSize}) translate(-${CAT_GLYPH_BOX.centerX} -${CAT_GLYPH_BOX.centerY})`}>
                  <path className={styles.popOutline} d={CAT_GLYPHS[pop.digit]} />
                  <path className={styles.popFill} d={CAT_GLYPHS[pop.digit]} style={{ stroke: pop.color }} />
                </g>
              </g>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
