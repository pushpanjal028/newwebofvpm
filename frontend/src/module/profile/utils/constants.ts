import { MEMBER_PROFILE_QUERY_KEY } from "@/lib/constants/query-keys";

export const API_USER_URL = "/user";
export const API_PROFILE_URL = `${API_USER_URL}/me`;
export const API_UPDATE_PROFILE_URL = `${API_USER_URL}/profile`;
export const API_CHANGE_PASSWORD_URL = `${API_USER_URL}/change-password`;
export const API_DELETE_PROFILE_URL = `${API_USER_URL}/profile`;

export const PROFILE_QUERY_KEY = MEMBER_PROFILE_QUERY_KEY;

export const DASHBOARD_TABS = {
	OVERVIEW: "overview",
	SETTINGS: "settings",
	COORDINATOR: "coordinator",
	PAYMENT_DETAILS: "payment_details",
} as const;

export type TDashboardTab = (typeof DASHBOARD_TABS)[keyof typeof DASHBOARD_TABS];

export const PROFILE_COPY = {
	title: "Journalist Dashboard",
	subtitle: "Manage your credential profile, update credentials, and download official ID cards.",
	syncing: "Syncing member workspace...",
	loadErrorTitle: "Failed to load workspace",
	loadErrorFallback: "Session expired or failed to load profile.",
	retry: "Retry",
	signInAgain: "Sign In Again",
	profileUpdatedSuccess: "Profile details and documents updated successfully.",
	profileUpdateErrorFallback: "Failed to update profile details.",
	paymentUploadValidationError: "Please provide both a transaction ID and a receipt image.",
	paymentUploadSuccess: "Payment receipt uploaded successfully. It is now pending verification.",
	paymentUploadErrorFallback: "Failed to upload payment receipt.",
	passwordUpdatedSuccess: "Password updated successfully.",
	passwordUpdateErrorFallback: "Failed to update password.",
	deleteAccountErrorFallback: "Failed to delete user profile account.",
} as const;
