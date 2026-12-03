export type ReportRange = "1D" | "1W" | "1M" | "1Y" | "Custom";

/** Selected reporting period. `from`/`to` (yyyy-MM-dd) are only used by the Custom range. */
export type ReportPeriod = {
  range: ReportRange;
  from: string;
  to: string;
};

export const DEFAULT_REPORT_PERIOD: ReportPeriod = { range: "1M", from: "", to: "" };
