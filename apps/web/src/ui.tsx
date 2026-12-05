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
