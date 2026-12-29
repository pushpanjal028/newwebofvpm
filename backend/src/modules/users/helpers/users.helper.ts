import { accountHelper } from "@/modules/auth/helpers/account.helper";
import { passwordHelper } from "@/modules/auth/helpers/password.helper";

/**
 * Users module front-door helper.
 */
export const usersHelper = {
  getProfile: accountHelper.getCurrentProfile.bind(accountHelper),
  updateProfile: accountHelper.updateProfile.bind(accountHelper),
  deleteProfile: accountHelper.deleteProfile.bind(accountHelper),
  changePassword: passwordHelper.changePassword.bind(passwordHelper),
};
