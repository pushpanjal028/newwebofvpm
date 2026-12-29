import { adminManagementHelper } from "@/modules/admin/helpers/admin-management.helper";
import { auditHelper } from "@/modules/admin/helpers/audit.helper";
import { cardStorageHelper } from "@/modules/admin/helpers/card-storage.helper";
import { cashbackAdminHelper } from "@/modules/admin/helpers/cashback-admin.helper";
import { memberAdminHelper } from "@/modules/admin/helpers/member-admin.helper";

/**
 * Admin module front-door helper.
 * Controllers must import only `adminHelper` from `helpers/admin.helper`.
 */
export const adminHelper = {
  // Dashboard & Analytics
  getAdminStats: adminManagementHelper.getAdminStats.bind(
    adminManagementHelper,
  ),
  getAnalytics: adminManagementHelper.getAnalytics.bind(adminManagementHelper),
  getAuditLogs: auditHelper.getAuditLogs.bind(auditHelper),

  // Admin Management
  getAdmins: adminManagementHelper.getAdmins.bind(adminManagementHelper),
  createAdmin: adminManagementHelper.createAdmin.bind(adminManagementHelper),
  updateAdminRole: adminManagementHelper.updateAdminRole.bind(
    adminManagementHelper,
  ),
  deleteAdmin: adminManagementHelper.deleteAdmin.bind(adminManagementHelper),

  // Member Management & Verification
  getMembers: memberAdminHelper.getMembers.bind(memberAdminHelper),
  updateMemberDetails:
    memberAdminHelper.updateMemberDetails.bind(memberAdminHelper),
  deleteMemberApplication:
    memberAdminHelper.deleteMemberApplication.bind(memberAdminHelper),
  verifyPayment: memberAdminHelper.verifyPayment.bind(memberAdminHelper),
  verifyMembership: memberAdminHelper.verifyMembership.bind(memberAdminHelper),
  resetMemberPassword:
    memberAdminHelper.resetMemberPassword.bind(memberAdminHelper),
  forceEmailVerification:
    memberAdminHelper.forceEmailVerification.bind(memberAdminHelper),
  updateAccountStatus:
    memberAdminHelper.updateAccountStatus.bind(memberAdminHelper),

  // Cashback Management
  getCashbacks: cashbackAdminHelper.getCashbacks.bind(cashbackAdminHelper),
  updateCashbackStatus:
    cashbackAdminHelper.updateCashbackStatus.bind(cashbackAdminHelper),

  // Cards
  bulkPrintCards: cardStorageHelper.bulkPrintCards.bind(cardStorageHelper),
};
