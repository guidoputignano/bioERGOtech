"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import {
  AUDIENCES,
  AUDIENCE_FIELD_PHOTOS,
  type AudienceKey,
  type AudiencePhotoSlot,
} from "./home-data";
import s from "@/app/home.module.css";

const SLOT_CLASS: Record<AudiencePhotoSlot, string> = {
  tl: s.slotTL,
  bl: s.slotBL,
  tr: s.slotTR,
  br: s.slotBR,
  ambTop: s.slotAmbTop,
  ambBottom: s.slotAmbBottom,
  ambLeft: s.slotAmbLeft,
  ambRight: s.slotAmbRight,
};

export function AudienceSwitcher() {
  const [active, setActive] = useState<AudienceKey>("researchers");

  const current = AUDIENCES.find((a) => a.key === active) ?? AUDIENCES[1];
  const mobilePhotos = AUDIENCE_FIELD_PHOTOS.filter((p) => p.group === active);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = AUDIENCES[(index + 1) % AUDIENCES.length];
      setActive(next.key);
      document.getElementById(`aud-tab-${next.key}`)?.focus();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = AUDIENCES[(index - 1 + AUDIENCES.length) % AUDIENCES.length];
      setActive(prev.key);
      document.getElementById(`aud-tab-${prev.key}`)?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(AUDIENCES[0].key);
      document.getElementById(`aud-tab-${AUDIENCES[0].key}`)?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = AUDIENCES[AUDIENCES.length - 1];
      setActive(last.key);
      document.getElementById(`aud-tab-${last.key}`)?.focus();
    }
  };

  return (
    <section className={s.audienceSection} id="who-we-serve" aria-label="Who bioERGOtech serves">
      {/* Desktop & tablet spatial photo field */}
      <div className={s.audienceField} aria-hidden="true">
        {AUDIENCE_FIELD_PHOTOS.map((photo) => {
          const isAmbient = photo.group === "ambient";
          const isActive = photo.group === active;
          return (
            <div
              key={photo.id}
              data-audience-tile={photo.group}
              data-active={isActive ? "true" : "false"}
              className={`${s.fieldTile} ${SLOT_CLASS[photo.slot]} ${
                isActive ? s.fieldTileActive : isAmbient ? s.fieldTileAmbient : s.fieldTileReceded
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt="" loading="lazy" />
            </div>
          );
        })}
      </div>

      {/* Centered interactive statement & copy */}
      <div className={s.audienceMid}>
        <div className={s.audienceList} role="tablist" aria-label="Choose an audience">
          {AUDIENCES.map((item, idx) => {
            const isSelected = item.key === active;
            return (
              <button
                key={item.key}
                id={`aud-tab-${item.key}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="audience-panel"
                tabIndex={isSelected ? 0 : -1}
                className={`${s.audienceLine} ${isSelected ? s.audienceLineOn : ""}`}
                onClick={() => setActive(item.key)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                <span className={s.audienceNoun}>{item.noun}</span>{" "}
                <span className={s.audiencePred}>{item.predicate}</span>
              </button>
            );
          })}
        </div>

        <div
          id="audience-panel"
          role="tabpanel"
          aria-labelledby={`aud-tab-${current.key}`}
          className={s.audiencePanel}
        >
          <p className={s.audienceDesc}>{current.description}</p>
          <div className={s.audienceActions}>
            <Link href={current.ctaHref} className={`${s.cta} ${s.ctaOnDark}`}>
              <span>{current.ctaLabel}</span>
              <span className={s.ctaArrow} aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
            </Link>
            <Link href={current.secondaryHref} className={s.altOnDark}>
              {current.secondaryLabel}
            </Link>
          </div>
        </div>

        {/* Dedicated mobile tactile photo cluster that swaps smoothly on tap */}
        <div className={s.audienceMobilePhotos} aria-hidden="true">
          {mobilePhotos.slice(0, 3).map((photo, idx) => (
            <div
              key={`${active}-${photo.id}`}
              className={`${s.mobilePhotoCard} ${idx === 0 ? s.mobilePhotoLead : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt="" loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
