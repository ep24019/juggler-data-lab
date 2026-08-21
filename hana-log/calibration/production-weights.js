(function (root) {
  "use strict";

  const weights = {
    "numeric": {
      "big": 0.582184114624,
      "reg": 1.00228874754432,
      "combined": 0.012444524321279994
    },
    "temperature": 1.2840829873049602
  };
  if (typeof module === "object" && module.exports) module.exports = weights;
  if (root) root.HANA_CALIBRATED_WEIGHTS = weights;
})(typeof globalThis !== "undefined" ? globalThis : this);
