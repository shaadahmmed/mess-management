export const maxAmountPoisha = 2_147_483_647;
export const invalidBdtAmount = "Enter BDT amounts up to 21,474,836.47 with at most two decimal places.";

export type NewResident = {
	name: string;
	accommodationLabel: string;
	rentPoisha: number;
	openingBalancePoisha: number;
};

export type Resident = NewResident & { id: string; movedOutAt: string | null };

const bdt = new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" });

export function formatBdt(poisha: number) {
	return bdt.format(poisha / 100);
}

export function balanceDirection(poisha: number) {
	if (poisha === 0) return "Settled";
	return poisha > 0 ? "Amount owed" : "Opening credit";
}

export function parseBdt(amount: string) {
	const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(amount.trim());
	if (!match) return null;
	const poisha = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
	return poisha <= maxAmountPoisha ? poisha : null;
}
