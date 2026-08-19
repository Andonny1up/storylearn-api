"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const story_controller_1 = __importDefault(require("./story.controller"));
const router = (0, express_1.Router)();
router.get('/categories', story_controller_1.default.listCategories);
router.get('/categories/:slug', story_controller_1.default.getCategory);
router.get('/avatars', story_controller_1.default.listAvatars);
router.get('/', story_controller_1.default.listStories);
router.get('/:id', story_controller_1.default.getStory);
exports.default = router;
//# sourceMappingURL=story.routes.js.map