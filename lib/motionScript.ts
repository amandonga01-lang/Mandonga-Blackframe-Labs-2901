/** Runs before hydration (inline in <head>): restores the footer's "Reduce motion" choice before first paint. */
export const MOTION_SCRIPT = `try{if(localStorage.getItem("bf-motion")==="off")document.documentElement.classList.add("motion-off")}catch(e){}`;
