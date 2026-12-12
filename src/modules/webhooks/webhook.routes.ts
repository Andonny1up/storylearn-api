import { Router } from 'express';
import gumroadWebhookController from './gumroad.controller';

const router = Router();

// Endpoint público de webhooks de Gumroad (validado por firma HMAC + seller_id)
router.post('/gumroad', gumroadWebhookController.handleGumroadPing as any);

export default router;
