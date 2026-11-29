import { Router } from 'express';
import storyController from './story.controller';

const router = Router();

router.get('/categories', storyController.listCategories);
router.get('/categories/:slug', storyController.getCategory);
router.get('/avatars', storyController.listAvatars);
router.get('/feed', storyController.getFeed);
router.get('/', storyController.listStories);
router.get('/:id', storyController.getStory);

export default router;
