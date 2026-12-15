import { SendWhatsappToUsersUseCase } from '../../../../application/use-case/implementations/notificaton/send-whatsapp-to-users-use-case';
import { prismaOrderRepositories } from '../../../repositories/prisma/prisma-order-repositories';
import { rabbitmqWhatsappPublisher } from '../../../services/rabbimq/whatsapp/rabbitmq-whatsapp-publisher';
import { SendWhatsAppToUsersController } from '../../controllers/notification/send-whatsapp-to-users-controller.ts';
import { NotificationRouter } from './notification-router';

const sendWhatsappToUserUseCase = new SendWhatsappToUsersUseCase(
  rabbitmqWhatsappPublisher,
  prismaOrderRepositories,
);
const sendWhatsappToUSersController = new SendWhatsAppToUsersController(
  sendWhatsappToUserUseCase,
);

export const notificationRouter = new NotificationRouter(
  sendWhatsappToUSersController,
);
