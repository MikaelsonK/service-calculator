"use client";

import { useState } from "react";

type Duration = {
  years: number;
  months: number;
};

type Result = Duration | null;

type Period = {
  id: string;
  start: string;
  end: string;
  error?: string;
};

type Company = {
  id: string;
  name: string;
  periods: Period[];
};

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const createEmptyPeriod = (): Period => ({
  id: createId(),
  start: "",
  end: "",
  error: "",
});

const createEmptyCompany = (): Company => ({
  id: createId(),
  name: "",
  periods: [createEmptyPeriod()],
});

export default function Home() {
  const [companies, setCompanies] = useState<Company[]>(() => [
    createEmptyCompany(),
  ]);
  const [error, setError] = useState("");
  const [overallResult, setOverallResult] = useState<Result>(null);
  const [companyTotals, setCompanyTotals] = useState<
    Record<string, Duration>
  >({});

  const handleCompanyNameChange = (companyId: string, value: string) => {
    setCompanies((prev) =>
      prev.map((company) =>
        company.id === companyId ? { ...company, name: value } : company
      )
    );
  };

  const handleDateChange = (
    companyId: string,
    periodId: string,
    field: "start" | "end",
    value: string
  ) => {
    setCompanies((prev) =>
      prev.map((company) =>
        company.id !== companyId
          ? company
          : {
            ...company,
            periods: company.periods.map((period) =>
              period.id !== periodId
                ? period
                : { ...period, [field]: value, error: "" }
            ),
          }
      )
    );
    setError("");
    setOverallResult(null);
    setCompanyTotals({});
  };

  const handleAddCompany = () => {
    setCompanies((prev) => [...prev, createEmptyCompany()]);
    setError("");
    setOverallResult(null);
    setCompanyTotals({});
  };

  const handleAddPeriod = (companyId: string) => {
    setCompanies((prev) =>
      prev.map((company) =>
        company.id !== companyId
          ? company
          : {
            ...company,
            periods: [...company.periods, createEmptyPeriod()],
          }
      )
    );
  };

  const handleRemovePeriod = (companyId: string, periodId: string) => {
    setCompanies((prev) =>
      prev.map((company) =>
        company.id !== companyId
          ? company
          : {
            ...company,
            periods:
              company.periods.length === 1
                ? company.periods
                : company.periods.filter((p) => p.id !== periodId),
          }
      )
    );
  };

  const calculateFromDays = (totalDays: number): Duration => {
    const years = Math.floor(totalDays / 365);
    const months = Math.floor((totalDays % 365) / 30);
    return { years, months };
  };

  const handleCalculate = () => {
    let hasError = false;
    let overallDays = 0;
    const newCompanyTotals: Record<string, Duration> = {};
    const updatedCompanies: Company[] = [];

    for (const company of companies) {
      let companyDays = 0;
      const updatedPeriods: Period[] = [];

      for (const period of company.periods) {
        let periodError = "";

        const hasAnyValue = period.start !== "" || period.end !== "";
        const hasBothValues = period.start !== "" && period.end !== "";

        if (!hasAnyValue) {
          // Allow completely empty rows (they just don't count).
          updatedPeriods.push({ ...period, error: "" });
          continue;
        }

        if (!hasBothValues) {
          periodError = "Both start and end dates are required.";
          hasError = true;
        } else {
          const startDate = new Date(period.start);
          const endDate = new Date(period.end);

          if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime())
          ) {
            periodError = "Invalid date.";
            hasError = true;
          } else if (startDate > endDate) {
            periodError = "Start date cannot be after end date.";
            hasError = true;
          } else {
            // Valid period: include in totals
            const diffMs = endDate.getTime() - startDate.getTime();
            // +1 day to make it inclusive; this is a simple approximation.
            const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
            companyDays += days;
            overallDays += days;
          }
        }

        updatedPeriods.push({ ...period, error: periodError });
      }

      updatedCompanies.push({ ...company, periods: updatedPeriods });

      if (companyDays > 0) {
        newCompanyTotals[company.id] = calculateFromDays(companyDays);
      }
    }

    setCompanies(updatedCompanies);

    if (hasError) {
      setError("Please fix the errors above before calculating.");
      setOverallResult(null);
      setCompanyTotals({});
      return;
    }

    if (overallDays === 0) {
      setError("Add at least one valid period to calculate service.");
      setOverallResult(null);
      setCompanyTotals({});
      return;
    }

    const overallDuration = calculateFromDays(overallDays);
    setError("");
    setOverallResult(overallDuration);
    setCompanyTotals(newCompanyTotals);
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#020617",
        color: "#e5e7eb",
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
      }}
    >
      {/* Mobile-first header */}
      <header
        style={{
          padding: "1rem 1.25rem 0.6rem",
          borderBottom: "1px solid rgba(30,64,175,0.5)",
          background:
            "radial-gradient(circle at top, rgba(37,99,235,0.2), transparent)",
        }}
      >
        <h1
          style={{
            fontSize: "1.3rem",
            fontWeight: 700,
            letterSpacing: "0.03em",
          }}
        >
          Service Calculator
        </h1>
        <p
          style={{
            fontSize: "0.85rem",
            color: "#9ca3af",
            marginTop: "0.25rem",
            maxWidth: "26rem",
          }}
        >
          Add your contracts under each company and see your total service
          in years and months.
        </p>
      </header>

      {/* Content container */}
      <div
        style={{
          maxWidth: "640px",
          margin: "0 auto",
          padding: "0.75rem 1rem 1.5rem",
        }}
      >
        {/* Companies & contracts */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {companies.map((company, companyIndex) => (
            <section
              key={company.id}
              style={{
                borderRadius: "0.9rem",
                padding: "0.9rem",
                background: "#020617",
                border: "1px solid rgba(55,65,81,0.9)",
              }}
            >
              {/* Company header */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.4rem",
                  marginBottom: "0.6rem",
                }}
              >
                <label
                  style={{
                    fontSize: "0.85rem",
                    fontWeight: 500,
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.25rem",
                  }}
                >
                  Company name
                  <input
                    type="text"
                    placeholder={`Company ${companyIndex + 1}`}
                    value={company.name}
                    onChange={(e) =>
                      handleCompanyNameChange(company.id, e.target.value)
                    }
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "0.6rem",
                      border: "1px solid #4b5563",
                      background: "#020617",
                      color: "#e5e7eb",
                      fontSize: "0.9rem",
                    }}
                  />
                </label>
                {companyTotals[company.id] && (
                  <p
                    style={{
                      fontSize: "0.8rem",
                      color: "#a5b4fc",
                    }}
                  >
                    Total for this company:{" "}
                    <strong>
                      {companyTotals[company.id].years} year(s)
                      {companyTotals[company.id].months > 0 && (
                        <> and {companyTotals[company.id].months} month(s)</>
                      )}
                    </strong>
                  </p>
                )}
              </div>

              {/* Periods list */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                {company.periods.map((period, idx) => (
                  <div
                    key={period.id}
                    style={{
                      borderRadius: "0.75rem",
                      padding: "0.75rem",
                      background: "#020617",
                      border: period.error
                        ? "1px solid rgba(248,113,113,0.9)"
                        : "1px solid rgba(55,65,81,0.9)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.5rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.78rem",
                          color: "#9ca3af",
                        }}
                      >{`Contract ${idx + 1}`}</span>
                      {company.periods.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            handleRemovePeriod(company.id, period.id)
                          }
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "#fca5a5",
                            fontSize: "0.78rem",
                            padding: "0.15rem 0.3rem",
                            borderRadius: "999px",
                            cursor: "pointer",
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    {/* Mobile-first: stacked date inputs */}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.45rem",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.8rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.2rem",
                        }}
                      >
                        Start date
                        <input
                          type="date"
                          value={period.start}
                          onChange={(e) =>
                            handleDateChange(
                              company.id,
                              period.id,
                              "start",
                              e.target.value
                            )
                          }
                          style={{
                            padding: "0.5rem 0.6rem",
                            borderRadius: "0.6rem",
                            border: "1px solid #4b5563",
                            background: "#020617",
                            color: "#e5e7eb",
                            fontSize: "0.85rem",
                          }}
                        />
                      </label>

                      <label
                        style={{
                          fontSize: "0.8rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.2rem",
                        }}
                      >
                        End date
                        <input
                          type="date"
                          value={period.end}
                          onChange={(e) =>
                            handleDateChange(
                              company.id,
                              period.id,
                              "end",
                              e.target.value
                            )
                          }
                          style={{
                            padding: "0.5rem 0.6rem",
                            borderRadius: "0.6rem",
                            border: "1px solid #4b5563",
                            background: "#020617",
                            color: "#e5e7eb",
                            fontSize: "0.85rem",
                          }}
                        />
                      </label>
                    </div>

                    {period.error && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: "0.78rem",
                          color: "#fecaca",
                        }}
                      >
                        {period.error}
                      </p>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => handleAddPeriod(company.id)}
                  style={{
                    alignSelf: "flex-start",
                    padding: "0.45rem 0.8rem",
                    borderRadius: "999px",
                    border: "1px dashed rgba(148,163,184,0.9)",
                    background: "transparent",
                    color: "#e5e7eb",
                    fontSize: "0.8rem",
                    cursor: "pointer",
                    marginTop: "0.1rem",
                  }}
                >
                  + Add another contract
                </button>
              </div>
            </section>
          ))}
        </div>

        {/* Bottom controls */}
        <div
          style={{
            marginTop: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <button
            type="button"
            onClick={handleAddCompany}
            style={{
              width: "100%",
              padding: "0.6rem 0.9rem",
              borderRadius: "999px",
              border: "1px dashed rgba(148,163,184,0.9)",
              background: "transparent",
              color: "#e5e7eb",
              fontSize: "0.85rem",
              cursor: "pointer",
            }}
          >
            + Add another company
          </button>

          <button
            type="button"
            onClick={handleCalculate}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              borderRadius: "999px",
              border: "none",
              fontWeight: 600,
              cursor: "pointer",
              background:
                "linear-gradient(to right, #38bdf8, #6366f1, #a855f7)",
              color: "#0f172a",
              fontSize: "0.95rem",
            }}
          >
            Calculate total service
          </button>

          {error && (
            <p
              style={{
                margin: 0,
                fontSize: "0.85rem",
                color: "#fecaca",
              }}
            >
              {error}
            </p>
          )}

          {/* Overall total */}
          {overallResult && !error && (
            <div
              style={{
                marginTop: "0.4rem",
                padding: "0.9rem",
                borderRadius: "0.9rem",
                background: "rgba(6,95,70,0.2)",
                border: "1px solid rgba(45,212,191,0.6)",
                fontSize: "0.95rem",
              }}
            >
              <p style={{ margin: 0, marginBottom: "0.25rem" }}>
                Total service (all companies):
              </p>
              <p style={{ margin: 0, fontWeight: 600 }}>
                {overallResult.years} year(s)
                {overallResult.months > 0 && (
                  <> and {overallResult.months} month(s)</>
                )}
              </p>
            </div>
          )}

          {/* Summary by company */}
          {Object.keys(companyTotals).length > 0 && !error && (
            <div
              style={{
                marginTop: "0.4rem",
                padding: "0.9rem",
                borderRadius: "0.9rem",
                background: "#020617",
                border: "1px solid rgba(148,163,184,0.6)",
                fontSize: "0.9rem",
              }}
            >
              <p
                style={{
                  margin: 0,
                  marginBottom: "0.4rem",
                  fontWeight: 500,
                  color: "#cbd5f5",
                }}
              >
                Summary by company
              </p>
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                {companies.map((company, index) => {
                  const total = companyTotals[company.id];
                  if (!total) return null;

                  const label =
                    company.name.trim() === ""
                      ? `Company ${index + 1}`
                      : company.name;

                  return (
                    <li
                      key={company.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "0.75rem",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.85rem",
                          color: "#e5e7eb",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          maxWidth: "60%",
                        }}
                      >
                        {label}
                      </span>
                      <span
                        style={{
                          fontSize: "0.85rem",
                          color: "#a5b4fc",
                          textAlign: "right",
                          flexShrink: 0,
                        }}
                      >
                        {total.years} year(s)
                        {total.months > 0 && <> {total.months} month(s)</>}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {overallResult && (
                <p
                  style={{
                    margin: 0,
                    marginTop: "0.5rem",
                    fontSize: "0.85rem",
                    color: "#e5e7eb",
                    borderTop: "1px solid rgba(75,85,99,0.8)",
                    paddingTop: "0.4rem",
                  }}
                >
                  Total:{" "}
                  <strong>
                    {overallResult.years} year(s)
                    {overallResult.months > 0 && (
                      <> and {overallResult.months} month(s)</>
                    )}
                  </strong>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
