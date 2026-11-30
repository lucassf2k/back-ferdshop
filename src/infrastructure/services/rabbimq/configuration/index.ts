import { MessageTopic } from '../../../../common/constants/message-topic';
import { Env } from '../../../configurations/environment';

const NOTIFICATIONS_EXCHANGE_NAME = 'notifications.exchange';

export const rabbitMqConfig = {
  url: Env.RABBITMQ_URL,
  exchange: {
    notifications: {
      name: NOTIFICATIONS_EXCHANGE_NAME,
      type: 'direct' as const,
      durable: true,
    },
  },
  queues: {
    whatsapp: {
      name: 'whatsapp.queue',
      durable: true,
      exchange: NOTIFICATIONS_EXCHANGE_NAME,
      routingKeys: [MessageTopic.WHATSAPP_SEND_MESSAGE],
    },
  },
} as const;
