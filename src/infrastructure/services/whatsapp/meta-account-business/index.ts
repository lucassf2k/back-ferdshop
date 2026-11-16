import { HttpResponse } from '../../../../application/response';
import { InternalServerErrorApiError } from '../../../../common/api-erros';
import { BaseApiError } from '../../../../common/api-erros/base-api-error';
import {
  eitherUtils,
  type Either,
} from '../../../../common/api-erros/either-error';
import { appStatusCode } from '../../../../common/app-status-code';
import type { WhatsappApiGatewayProtocol } from '../../../../domain/whastapp';

type WhatsappSendMessageResponse = {
  messaging_product: 'whatsapp';
  contacts: {
    input: string;
    wa_id: string;
  }[];
  messages: {
    id: string;
    message_status?: string;
  }[];
};

export class MetaAccountBusinessSendWhatsapp implements WhatsappApiGatewayProtocol {
  private readonly baseUrl = 'https://graph.facebook.com';

  constructor(
    readonly phoneNumberId: number,
    readonly whastsappApiVersion: string,
    readonly whastappAccessToken: string,
  ) {}

  async send(
    to: string,
    message: string,
  ): Promise<Either<BaseApiError, { messageId: string }>> {
    const either = this.getUrl();
    if (either.isLeft()) return either;
    if (!this.whastappAccessToken) {
      return eitherUtils.left(
        new InternalServerErrorApiError(
          HttpResponse.error(
            'ERROR_SEND_WHATSAPP_MESSAGE',
            'failed to send message to whatsapp',
          ),
        ),
      );
    }
    const url = either.value;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.whastappAccessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messagin_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: {
          body: message,
        },
      }),
    });
    const data = (await response.json()) as WhatsappSendMessageResponse;
    if (!response.ok) {
      return eitherUtils.left(
        new BaseApiError(
          HttpResponse.error(
            'ERROR_SEND_WHATSAPP_MESSAGE',
            'failed to send message to whatsapp',
          ),
          appStatusCode.errorSendWhatsappMessage.status,
        ),
      );
    }
    return eitherUtils.right({ messageId: data.messaging_product });
  }

  private getUrl(): Either<BaseApiError, string> {
    if (!this.whastsappApiVersion || !this.phoneNumberId) {
      return eitherUtils.left(
        new InternalServerErrorApiError(
          HttpResponse.error(
            'VALIDATION_ERROR',
            'meta whatsapp api version or phone number id not found',
          ),
        ),
      );
    }
    return eitherUtils.right(
      `${this.baseUrl}/${this.whastsappApiVersion}/${this.phoneNumberId}/messages`,
    );
  }
}
