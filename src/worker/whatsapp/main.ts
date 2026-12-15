import { Env } from '../../infrastructure/configurations/environment';
import { rabbitMqConfig } from '../../infrastructure/services/rabbimq/configuration';
import { rabbitmqConnection } from '../../infrastructure/services/rabbimq/connection';
import { RabbitMqWhatsappConsumer } from '../../infrastructure/services/rabbimq/whatsapp/rabbitmq-whatsapp-consumer';
import { WhatsappEvolutionApi } from '../../infrastructure/services/whatsapp/evolution-api';

const bootstrap = async () => {
  const evolutionApiWhatsapp = new WhatsappEvolutionApi(Env.EVOLUTION_API_KEY);
  const rabbitWhatsappConsumer = new RabbitMqWhatsappConsumer(
    rabbitmqConnection.consumerChannel,
    rabbitMqConfig.queues.whatsapp.name,
    evolutionApiWhatsapp,
  );
  await rabbitWhatsappConsumer.consume();

  console.log('Whatsapp worker is running...');
};
bootstrap();
