import { Request, Response, NextFunction } from 'express';
import gumroadWebhookService from './gumroad.service';

interface RawBodyRequest extends Request {
    rawBody?: string;
}

class GumroadWebhookController {
    async handleGumroadPing(req: RawBodyRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const signatureHeader =
                (req.headers['x-gumroad-signature'] as string | undefined) ||
                (req.headers['X-Gumroad-Signature'] as string | undefined);

            const result = await gumroadWebhookService.handlePing(
                req.body || {},
                req.rawBody,
                signatureHeader
            );

            res.status(200).json({
                status: 'ok',
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new GumroadWebhookController();
