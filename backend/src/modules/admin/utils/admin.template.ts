export interface AdminEmailContent {
  subject: string;
  text: string;
}

export const buildCashbackEarnedEmail = (params: {
  amount: number;
  threshold: number;
  processingFee: number;
  netAmount: number;
}): AdminEmailContent => ({
  subject: `Congratulations! You Are Eligible for ₹${params.amount} Cashback`,
  text: `You have successfully reached ${params.threshold} eligible referrals! \n\nGross Amount: ₹${params.amount}\nProcessing Fee: ₹${params.processingFee}\nNet Payable: ₹${params.netAmount}\nStatus: Eligible\n\nThe administration team will review and process your cashback soon.`,
});

export const buildReferralCountedEmail = (params: {
  coordinatorCode?: string;
  eligibleCount: number;
  threshold: number;
  grossAmount: number;
}): AdminEmailContent => {
  const remaining = Math.max(0, params.threshold - params.eligibleCount);
  return {
    subject: "Your VPMH Referral Has Been Counted",
    text: `Great news! A member you referred (${params.coordinatorCode ?? ""}) has successfully completed their payment and your referral is now eligible.\n\nCurrent Eligible Referrals: ${params.eligibleCount}\nRemaining to reach ₹${params.grossAmount} cashback: ${remaining}`,
  };
};

export const buildAdminPasswordResetEmail = (params: {
  name: string;
  newPassword: string;
}): AdminEmailContent => ({
  subject: "Your VPMH Password Has Been Reset",
  text: `Hello ${params.name},\n\nYour password has been reset by an administrator.\n\nYour new temporary password is: ${params.newPassword}\n\nPlease login and change it immediately.`,
});
