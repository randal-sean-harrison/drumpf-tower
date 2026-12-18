// DRUMPF TOWER — password gate for the Netlify site.
// The username and password are NOT stored here (this file is in the GitHub repo).
// Set them in Netlify: Site configuration > Environment variables:
//   SITE_USER      the username
//   SITE_PASSWORD  the password
// Then redeploy. If either is missing, the site stays locked.
import type { Context } from "@netlify/edge-functions";

const challenge = () =>
   new Response("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Drumpf Tower", charset="UTF-8"' },
   });

export default async (request: Request, context: Context) => {
   const url = new URL(request.url);

   // Don’t interfere with Netlify internal routes
   if (url.pathname.startsWith("/.netlify/")) return context.next();

   const USER = Netlify.env.get("SITE_USER");
   const PASS = Netlify.env.get("SITE_PASSWORD");

   if (!USER || !PASS) {
      return new Response("Site password is not configured.", { status: 503 });
   }

   const auth = request.headers.get("authorization") || "";
   if (!auth.startsWith("Basic ")) return challenge();

   let decoded = "";
   try {
      decoded = atob(auth.slice(6));
   } catch {
      return challenge();
   }

   if (decoded !== `${USER}:${PASS}`) return challenge();

   return context.next();
};
