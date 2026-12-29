import { attemptHelper } from "@/modules/upload/helpers/attempt.helper";
import { documentHelper } from "@/modules/upload/helpers/document.helper";

/**
 * Upload module front-door helper.
 * Controllers must import only `uploadHelper` from `helpers/upload.helper`.
 */
export const uploadHelper = {
  initRegistration: attemptHelper.initRegistration.bind(attemptHelper),
  initPayment: attemptHelper.initPayment.bind(attemptHelper),
  generatePresignedUrl: attemptHelper.generatePresignedUrl.bind(attemptHelper),
  cleanupRegistrationAttempt:
    attemptHelper.cleanupRegistrationAttempt.bind(attemptHelper),
  cleanupPaymentAttempt:
    attemptHelper.cleanupPaymentAttempt.bind(attemptHelper),
  getDocumentSignedUrl:
    documentHelper.getDocumentSignedUrl.bind(documentHelper),
  resolveViewTarget: documentHelper.resolveViewTarget.bind(documentHelper),
};
