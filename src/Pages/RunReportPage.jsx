import { useEffect, useRef, useState } from "react";
import { FaCheck, FaChevronDown } from "react-icons/fa";
import CommonListLayout from "../Components/CommonListLayout";
import CommonPageHeader from "../Components/CommonPageHeader";
import RunReport from "../Components/RunReport";
import FormSwitch from "../Components/FormSwitch";
import useClickOutside from "../hooks/useClickOutside";
import { getRunEventsApi } from "../services/runRegistrationService";

// Sidebar -> "Run Report": the entries of ONE run at a time (pick the run in the
// select: "Let's Run 10.0 - 06 Dec 2026", "Let's Run 9.0 - 29 Nov 2026", ...),
// or "All runs" together. Opens on the run that is open now.
// Three views inside: Registered | Scanned | Registered, Not Scanned
import "../assets/CSS/CompanyCategory.css";
import "../assets/CSS/RunReportPage.css";

const prettyDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
};

const optionLabel = (opt) => {
  if (opt.label) return opt.label;
  const date = opt.date ? prettyDate(opt.date) : "";
  return `${opt.title || "Let's Run"}${date ? ` - ${date}` : ""}${opt.expired ? " (Expired)" : ""}`;
};

// Custom dropdown (the browser's own select list cannot be styled).
function RunPicker({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  useClickOutside(rootRef, () => setOpen(false));

  const items = [{ value: "", label: "All runs", expired: false }, ...options];
  const current = items.find((i) => i.value === value) || items[0];

  const openList = () => {
    setActive(Math.max(0, items.findIndex((i) => i.value === value)));
    setOpen(true);
  };
  const pick = (item) => {
    onChange(item.value);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return openList();
      const step = e.key === "ArrowDown" ? 1 : -1;
      return setActive((i) => (i + step + items.length) % items.length);
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) return openList();
      pick(items[active]);
    }
  };

  return (
    <div className="runPicker" ref={rootRef}>
      <button
        type="button"
        className={`runPicker__button${open ? " runPicker__button--open" : ""}`}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select run"
      >
        <span className="runPicker__label">Run</span>
        <span className="runPicker__value">{current.label}</span>
        {current.expired && <span className="runPicker__tag">Expired</span>}
        <FaChevronDown className="runPicker__chevron" aria-hidden="true" />
      </button>

      {open && (
        <ul className="runPicker__list" role="listbox" aria-label="Runs">
          {items.map((item, index) => {
            const selected = item.value === value;
            return (
              <li
                key={item.value || "all"}
                role="option"
                aria-selected={selected}
                className={`runPicker__item${selected ? " runPicker__item--selected" : ""}${
                  index === active ? " runPicker__item--active" : ""
                }`}
                onMouseEnter={() => setActive(index)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(item);
                }}
              >
                <span className="runPicker__itemText">{item.label}</span>
                {item.expired && <span className="runPicker__tag">Expired</span>}
                {selected && <FaCheck className="runPicker__check" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function RunReportPage() {
  const [runs, setRuns] = useState([]);
  const [eventId, setEventId] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getRunEventsApi()
      .then((res) => {
        if (cancelled) return;
        const data = res?.data || {};
        setRuns(Array.isArray(data.options) ? data.options : []);
        setEventId(data.defaultValue || "");
      })
      .catch(() => {
        // select unavailable -> show every run together, like before
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const options = runs.map((opt) => ({
    value: opt.value,
    label: optionLabel(opt).replace(/\s*\(Expired\)\s*$/i, ""),
    expired: Boolean(opt.expired) || /\(Expired\)\s*$/i.test(optionLabel(opt)),
  }));

  return (
    <CommonListLayout
      pageClassName="companyCategoryPage__page"
      mainAreaClassName="companyCategoryPage__mainArea"
      contentClassName="companyCategoryPage__content"
      headerTitle="Run Report"
    >
      <CommonPageHeader
        containerClassName="companyCategoryPage__topRow"
        title="Run Report"
        titleClassName="companyCategoryPage__pageTitle"
        titleStyle={{ textAlign: "start", display: "block" }}
        actions={
          <div className="runReportPage__actions">
            {options.length > 0 && (
              <RunPicker value={eventId} options={options} onChange={setEventId} />
            )}
            {/* Open / Close the public Let's Run form (/lets-run) - no code change needed */}
            <FormSwitch name="letsRun" label="Registration (/lets-run)" />
          </div>
        }
      />

      <div className="companyCategoryPage__tableCard appCard">
        {ready ? <RunReport eventId={eventId} /> : null}
      </div>
    </CommonListLayout>
  );
}