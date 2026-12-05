export const APP_NAME = "Inspect Lane";

export const CHECK_RESULTS = ["pass", "fail", "na"] as const;
export type CheckResult = (typeof CHECK_RESULTS)[number];

export const LOT_STATUSES = ["open", "pass", "fail"] as const;
export type LotStatus = (typeof LOT_STATUSES)[number];

export const DEFAULT_CHECKS = ["Label present", "Seal intact", "Count matches"] as const;

export const RESULT_LABEL: Record<string, string> = {
  pass: "Pass",
  fail: "Fail",
  na: "N/A",
  open: "Open",
};

export const JOB_TYPE = "LOT_DECIDE";
