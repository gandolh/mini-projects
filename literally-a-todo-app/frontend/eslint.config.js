import { houseStyle } from "../vendor/house-style/eslint.config.js";

export default houseStyle({
  root: import.meta.dirname,
  web: "src",
  tailwind: { css: "src/styles/index.css", order: true },
});
