import type { ProfileData, UpdateProfileRequest } from "@/module/profile/types";

export interface ProfileDetailsFormValues {
	name: string;
	phone: string;
	organization: string;
	state: string;
	city: string;
	designation: string;
}

export interface ProfileAttachmentKeys {
	photo?: string;
	documentProof?: string;
	documentProofBack?: string;
}

export function toProfileEditValues(profile?: ProfileData | null): ProfileDetailsFormValues {
	return {
		name: profile?.name ?? "",
		phone: profile?.phone ?? "",
		organization: profile?.organization ?? "",
		state: profile?.state ?? "",
		city: profile?.city ?? "",
		designation: profile?.designation ?? "",
	};
}

export function toUpdateProfileRequest(
	values: ProfileDetailsFormValues,
	attachments: ProfileAttachmentKeys,
): UpdateProfileRequest {
	return {
		...values,
		photo: attachments.photo,
		documentProof: attachments.documentProof,
		documentProofBack: attachments.documentProofBack,
	};
}

export function formatMembershipDate(dateStr?: string): string {
	if (!dateStr) return "N/A";
	return new Date(dateStr).toLocaleDateString("en-IN", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
}
