import { Router } from 'express';
import type { SendWhatsAppToUsersController } from '../../controllers/notification/send-whatsapp-to-users-controller.ts';
import { asyncRouteHandler } from '../async-route.js';
import {
  allowRoles,
  authMiddleware,
} from '../../middlewares/authentication.js';
import { UserRole } from '../../../../domain/enums/user-role.js';

export class NotificationRouter {
  readonly router = Router();

  constructor(
    private readonly sendWhatsappToUsersController: SendWhatsAppToUsersController,
  ) {
    this.run();
  }

  private run() {
    this.router.post(
      '/',
      authMiddleware,
      allowRoles(UserRole.ADMIN),
      asyncRouteHandler(async (request, response) => {
        await this.sendWhatsappToUsersController.handle(request, response);
      }),
    );
  }
}
