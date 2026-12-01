import preset from "../vendor/house-style/knip.json" with { type: "json" };

export default {
  ...preset,
  ignore: [],
  entry: ["eslint.config.js"],
  ignoreBinaries: ["eslint", "prettier", "knip"],
};
