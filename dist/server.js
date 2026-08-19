"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const env_1 = __importDefault(require("./config/env"));
const app_1 = __importDefault(require("./app"));
const PORT = Number(process.env.PORT || env_1.default.PORT || 3000);
app_1.default.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});
//# sourceMappingURL=server.js.map