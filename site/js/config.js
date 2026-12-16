// Public settings for the static site. The Stripe value is a publishable key
// (pk_), which is meant to be in the browser. Secret keys stay on the server.
// On localhost the quiz talks to the same origin. Everywhere else it uses apiBase.
window.MINDMETRIC = {
  apiBase: "https://mindmetric.up.railway.app",
  stripePublishableKey: "pk_live_51T9PxCDam4KrIGG2QZIRzc6CWjshNjJzURpjsJC9QPSBRcSunhrgvm6YWFUgK86QSk0KVaxyOiEbj2d4vhN0PJWC00MUeZJXsP",
};
