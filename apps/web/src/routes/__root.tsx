import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/solid-router";
import { Suspense, type JSX } from "solid-js";
import { HydrationScript } from "solid-js/web";
import styles from "../styles.css?url";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ name: "theme-color", content: "#f6f7f2" },
			{ title: "Mess management" },
		],
		links: [{ rel: "stylesheet", href: styles }],
	}),
	component: Outlet,
	shellComponent: Document,
});

function Document(props: { children: JSX.Element }) {
	return (
		<html lang="en">
			<head><HydrationScript /></head>
			<body>
				<HeadContent />
				<Suspense>{props.children}</Suspense>
				<Scripts />
			</body>
		</html>
	);
}
