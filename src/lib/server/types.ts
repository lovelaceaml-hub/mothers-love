export type RecognitionInput = {
  submittedName: string;
  recipient: string;
  message: string;
  expressionIds: number[];
  requestKey: string;
};

export type EditableRecognitionFields = {
  submittedName: string;
  recipient: string;
  message: string;
  expressionIds: number[];
};

export type ApiResult = {
  ok?: boolean;
  status?: number;
  code?: string;
  error?: string;
  [key: string]: unknown;
};

export type VerifiedActor = {
  userId: string;
  email: string | null;
  role: "owner" | "moderator";
  aal2: boolean;
};

export type MutationAction =
  | "edit"
  | "publish"
  | "hide"
  | "restore"
  | "invalidate"
  | "feature"
  | "unfeature"
  | "delete";
