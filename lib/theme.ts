export type Theme = "light" | "dark";

/** The page colour in each theme, also used to tint the browser bar on phones. */
export const PAPER: Record<Theme, string> = { light: "#fdfdfc", dark: "#121211" };

/** Runs before the first paint, so a dark page never flashes white. Light until someone picks dark. */
export const themeScript = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;
