import "server-only";

import fs from "fs";
import path from "path";

export type MLEnergyType =
  | "DELIVERY"
  | "CONSUMPTION";

export type MLApprovalDecision =
  | "APPROVED"
  | "REJECTED";

export interface MLModelApproval {
  EnergyType: MLEnergyType;
  ModelName: string;
  ModelVersion: string;
  ApprovedBy: string;
  ApprovedAt: string;
  Status: "APPROVED";
}

export interface MLModelApprovalHistory {
  EnergyType: MLEnergyType;
  ModelName: string;
  ModelVersion: string;
  Decision: MLApprovalDecision;
  DecidedBy: string;
  DecidedAt: string;
  Reason: string;
  PreviousModel: string | null;
}

export interface MLModelApprovalRequest {
  EnergyType: MLEnergyType;
  ModelName: string;
  ModelVersion: string;
  Decision: MLApprovalDecision;
  DecidedBy: string;
  Reason: string;
}

const APPROVAL_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

const APPROVAL_FILE = path.join(
  APPROVAL_DIRECTORY,
  "ml_model_approvals.json"
);

const HISTORY_FILE = path.join(
  APPROVAL_DIRECTORY,
  "ml_model_approval_history.json"
);

const INITIAL_APPROVALS: MLModelApproval[] = [
  {
    EnergyType: "DELIVERY",
    ModelName: "Ridge Linear Regression",
    ModelVersion: "1.0.0",
    ApprovedBy: "SYSTEM_INITIAL_CONFIGURATION",
    ApprovedAt: "",
    Status: "APPROVED",
  },
  {
    EnergyType: "CONSUMPTION",
    ModelName: "Ridge Linear Regression",
    ModelVersion: "1.0.0",
    ApprovedBy: "SYSTEM_INITIAL_CONFIGURATION",
    ApprovedAt: "",
    Status: "APPROVED",
  },
];

// Only models connected to future prediction
// may become active production models.
const SUPPORTED_FORECAST_MODELS = [
  "Ridge Linear Regression",
];

function ensureApprovalFiles(): void {
  if (!fs.existsSync(APPROVAL_DIRECTORY)) {
    fs.mkdirSync(APPROVAL_DIRECTORY, {
      recursive: true,
    });
  }

  if (!fs.existsSync(APPROVAL_FILE)) {
    fs.writeFileSync(
      APPROVAL_FILE,
      JSON.stringify(INITIAL_APPROVALS, null, 2),
      "utf8"
    );
  }

  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(
      HISTORY_FILE,
      JSON.stringify([], null, 2),
      "utf8"
    );
  }
}

function readJSON<T>(filePath: string): T {
  const content = fs.readFileSync(
    filePath,
    "utf8"
  );

  return JSON.parse(content) as T;
}

function writeJSON(
  filePath: string,
  data: unknown
): void {
  fs.writeFileSync(
    filePath,
    JSON.stringify(data, null, 2),
    "utf8"
  );
}

export function getMLModelApprovals(): MLModelApproval[] {
  ensureApprovalFiles();

  const approvals =
    readJSON<MLModelApproval[]>(APPROVAL_FILE);

  if (!Array.isArray(approvals)) {
    throw new Error(
      "Invalid ML model approval configuration."
    );
  }

  return approvals;
}

export function getApprovedMLModel(
  energyType: MLEnergyType
): MLModelApproval {
  const approvals = getMLModelApprovals();

  const matching = approvals.filter(
    (row) =>
      row.EnergyType === energyType &&
      row.Status === "APPROVED"
  );

  if (matching.length !== 1) {
    throw new Error(
      `Exactly one approved model is required for ${energyType}.`
    );
  }

  return matching[0];
}

export function getMLModelApprovalHistory():
  MLModelApprovalHistory[] {
  ensureApprovalFiles();

  const history =
    readJSON<MLModelApprovalHistory[]>(
      HISTORY_FILE
    );

  if (!Array.isArray(history)) {
    throw new Error(
      "Invalid ML model approval history."
    );
  }

  return history;
}

export function decideMLModelApproval(
  request: MLModelApprovalRequest
): {
  approvals: MLModelApproval[];
  history: MLModelApprovalHistory;
} {
  ensureApprovalFiles();

  const {
    EnergyType,
    ModelName,
    ModelVersion,
    Decision,
    DecidedBy,
    Reason,
  } = request;

  if (
    !EnergyType ||
    !ModelName ||
    !ModelVersion ||
    !DecidedBy ||
    !Reason.trim()
  ) {
    throw new Error(
      "All model approval fields are required."
    );
  }

  if (
    EnergyType !== "DELIVERY" &&
    EnergyType !== "CONSUMPTION"
  ) {
    throw new Error(
      "Invalid energy type."
    );
  }

  if (
    Decision !== "APPROVED" &&
    Decision !== "REJECTED"
  ) {
    throw new Error(
      "Invalid approval decision."
    );
  }

  if (
    Decision === "APPROVED" &&
    !SUPPORTED_FORECAST_MODELS.includes(
      ModelName
    )
  ) {
    throw new Error(
      `${ModelName} cannot be approved for production forecasting because its future prediction implementation is not connected.`
    );
  }

  const approvals = getMLModelApprovals();

  const previous = approvals.find(
    (row) =>
      row.EnergyType === EnergyType &&
      row.Status === "APPROVED"
  );

  const historyRecord: MLModelApprovalHistory = {
    EnergyType,
    ModelName,
    ModelVersion,
    Decision,
    DecidedBy,
    DecidedAt: new Date().toISOString(),
    Reason: Reason.trim(),
    PreviousModel: previous?.ModelName ?? null,
  };

  const history = getMLModelApprovalHistory();

  history.push(historyRecord);

  if (Decision === "APPROVED") {
    const updated = approvals.filter(
      (row) =>
        row.EnergyType !== EnergyType
    );

    updated.push({
      EnergyType,
      ModelName,
      ModelVersion,
      ApprovedBy: DecidedBy,
      ApprovedAt: historyRecord.DecidedAt,
      Status: "APPROVED",
    });

    writeJSON(APPROVAL_FILE, updated);
    writeJSON(HISTORY_FILE, history);

    return {
      approvals: updated,
      history: historyRecord,
    };
  }

  // Rejection does not change the active model.
  writeJSON(HISTORY_FILE, history);

  return {
    approvals,
    history: historyRecord,
  };
}