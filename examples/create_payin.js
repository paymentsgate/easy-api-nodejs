const {
  ApiError,
  Currencies,
  DealLanguages,
  DealSubtypes,
  EasyApiClient,
  createDealPayInRequest,
} = require('../lib/cjs');
const config = require('./config');

const client = new EasyApiClient({
  endpoint: config.endpoint,
  credentialsPath: config.credentialsPath,
});

async function main() {
  try {
    const result = await client.createPayIn({
      ...createDealPayInRequest({
        amount: 1500,
        currency: Currencies.KZT,
        invoiceId: `INV-${Date.now()}`,
        clientId: `CLIENT-${Date.now()}`,
        type: DealSubtypes.P2P,
        lang: DealLanguages.RU,
        successUrl: 'https://example.com/success',
        failUrl: 'https://example.com/fail',
        backUrl: 'https://example.com/back',
      }),
    });

    console.log(result);
  } catch (error) {
    if (error instanceof ApiError) {
      console.error('API error:', error.message);
      console.error('HTTP status:', error.statusCode);
      if (error.details) {
        console.error(error.details);
      }
      return;
    }

    console.error('System error:', error);
  }
}

void main();
