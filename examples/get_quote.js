const {
  ApiError,
  Currencies,
  DealSubtypes,
  EasyApiClient,
  createFxCalculationRequest,
} = require('../lib/cjs');
const config = require('./config');

const client = new EasyApiClient({
  endpoint: config.endpoint,
  credentialsPath: config.credentialsPath,
});

async function main() {
  try {
    const result = await client.calculateFxPost(
      createFxCalculationRequest({
        currencyFrom: Currencies.USDT,
        currencyTo: Currencies.KZT,
        amount: 1500,
        subtype: DealSubtypes.P2P,
        currencyOriginal: Currencies.USDT,
        srcAmount: 100,
      }),
    );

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
