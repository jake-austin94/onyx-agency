"use client";
import { MotionArt } from "./motion-art";
import { useState } from "react";
import {
  divisions,
  divisionPath,
  services,
  servicePath,
} from "@/content/catalogue";
import { industries, steps } from "@/content/editorial";
import { symbols, Label } from "./shared";
import { Plus, Minus, Search, Check } from "lucide-react";
import { measure } from "./workflows";
export function Explore() {
  const [selected, select] = useState(1);
  const d = divisions[selected];
  return (
    <section className="section light" id="solutions">
      <div className="wrap">
        <div className="sectionHead">
          <div>
            <Label>Our solutions</Label>
            <h2>Where can AI help?</h2>
          </div>
          <a className="btn outline" href="/solutions">
            View all services
          </a>
        </div>
        <div className="explore">
          <div className="exploreList">
            {divisions.map((item, i) => {
              const I = symbols[i];
              return (
                <div key={i} className={i === selected ? "selected" : ""}>
                  <button
                    aria-expanded={selected === i}
                    onClick={() => {
                      select(i);
                      measure("division_" + item.id);
                    }}
                  >
                    <I />
                    <span>{item.name}</span>
                    {i === selected ? <Minus /> : <Plus />}
                  </button>
                  {i === selected && (
                    <div className="expBody">
                      <p>{item.intro}</p>
                      <a href={divisionPath(i)} className="underline">
                        Explore {item.name}
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <a key={selected} href={divisionPath(selected)} className="artPanel">
            <MotionArt art={d.art} />
            <div>
              <span className="mini">{d.name}</span>
              <h3>{d.question}</h3>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
export function Directory() {
  const [value, set] = useState(""),
    [group, choose] = useState(-1);
  const result = services.filter(
    (s) =>
      (group === -1 || s.group === group) &&
      [s.name, s.intro, s.title, s.example, divisions[s.group].name, s.id]
        .join(" ")
        .toLowerCase()
        .includes(value.trim().toLowerCase()),
  );
  return (
    <section className="section light">
      <div className="wrap">
        <div className="filters">
          <label className="search">
            <Search size={20} />
            <input
              aria-label="Search services"
              type="search"
              placeholder="Search services"
              value={value}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <select
            aria-label="Filter by solution"
            value={group}
            onChange={(e) => choose(+e.target.value)}
          >
            <option value="-1">All divisions</option>
            {divisions.map((d, i) => (
              <option key={i} value={i}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <p aria-live="polite">
          {result.length} {result.length === 1 ? "service" : "services"}{" "}
          {value || group !== -1 ? (
            <button
              onClick={() => {
                set("");
                choose(-1);
              }}
              className="underline"
            >
              Clear filters
            </button>
          ) : null}
        </p>
        {divisions.map((d, i) => {
          const items = result.filter((s) => s.group === i);
          return items.length ? (
            <div className="group" key={i}>
              <a href={divisionPath(i)}>
                <h3>{d.name}</h3>
                <span className="underline">Division overview</span>
              </a>
              <div>
                {items.map((s) => (
                  <a key={s.id} href={servicePath(s.id)}>
                    <strong>{s.name}</strong>
                    <p>{s.title}</p>
                  </a>
                ))}
              </div>
            </div>
          ) : null;
        })}
      </div>
    </section>
  );
}
export function Process() {
  const [index, select] = useState(0);
  return (
    <section className="section light" id="process">
      <div className="wrap">
        <div className="sectionHead">
          <div>
            <Label>Our approach</Label>
            <h2>From first test to daily use.</h2>
          </div>
          <a href="/approach" className="underline">
            How we work
          </a>
        </div>
        <div className="processTabs">
          {steps.map(([name], i) => (
            <button
              aria-pressed={index === i}
              key={i}
              onClick={() => select(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="processCopy" key={index}>
          <h3>{steps[index][1]}</h3>
          <div>
            <p>{steps[index][2]}</p>
            <strong>
              <Check size={18} />
              {steps[index][3]}
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}
