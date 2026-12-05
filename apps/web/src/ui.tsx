import type { JSX } from "solid-js";
import { balanceDirection, formatBdt } from "./residents";

export function Brand() {
	return <span class="brand"><span class="brand-mark" aria-hidden="true" />Mess management</span>;
}

export function Button(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
	return <button {...props} class={`button ${props.class ?? ""}`} />;
}

export function Alert(props: { children: JSX.Element }) {
	return <p class="alert" role="alert">{props.children}</p>;
}

export function AccommodationFields(props: { accommodationLabel?: string; rentPoisha?: number }) {
	return (
		<>
			<label>Room or Seat label
				<input name="accommodation" value={props.accommodationLabel} placeholder="e.g. Room 2 or Seat 2B" required maxLength={100} />
			</label>
			<label>Agreed Rent (BDT)
				<input name="rent" inputmode="decimal" placeholder="0.00" required
					value={props.rentPoisha === undefined ? undefined : (props.rentPoisha / 100).toFixed(2)} />
			</label>
		</>
	);
}

export function OpeningBalance(props: { poisha: number }) {
	return (
		<span class="opening-balance">
			<span class="amount">{formatBdt(Math.abs(props.poisha))}</span>
			<span class="balance-label" classList={{ credit: props.poisha < 0, owed: props.poisha > 0 }}>
				{balanceDirection(props.poisha)}
			</span>
		</span>
	);
}
