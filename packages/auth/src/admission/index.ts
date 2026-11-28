/**
 * Public surface of the admission core (Issue #63).
 *
 * Consumers construct one service per server with their own database handle
 * and email-delivery callbacks. Delivery callbacks receive the raw email code
 * or invitation bearer exactly once and must not log or persist it.
 */
export { canonicalizeEmail } from "./email";
export { deriveEmailCodeKey } from "./crypto";
export { AdmissionError, isAdmissionError } from "./errors";
export type { AdmissionErrorCode } from "./errors";
export { createAdmissionService } from "./service";
export {
  createPublicSignUpService,
  SIGN_UP_CODE_MAX_FAILURES,
  SIGN_UP_LINK_TTL_MS,
} from "./sign-up";
export { createSocialSignUpService } from "./social-sign-up";
export type {
  SocialSignUpDeps,
  SocialSignUpInput,
  SocialSignUpLegal,
  SocialSignUpProviderId,
  SocialSignUpResult,
  SocialSignUpService,
} from "./social-sign-up";
export type {
  CompletePublicSignUpResult,
  DeliverSignUp,
  OnPublicAccountCreated,
  PublicSignUpDeps,
  PublicSignUpService,
  SignUpPublicInput,
} from "./sign-up";
export type {
  AdmissionBeginInput,
  AdmissionCompleteInput,
  AdmissionDeps,
  AdmissionInvitationSummary,
  AdmissionKind,
  AdmissionService,
  DeliverInvitation,
  DeliverVerification,
} from "./service";
