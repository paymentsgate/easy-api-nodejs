import { createHash, createPrivateKey, sign, constants } from 'crypto';
import { JsonObject, JsonValue } from './types.js';

const flatten = (
  value: JsonValue,
  counter: { value: number },
): Array<{ key: string; value: string }> => {
  const result: Array<{ key: string; value: string }> = [];

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      if (item !== null && typeof item === 'object') {
        result.push(...flatten(item, counter));
      } else {
        counter.value += 1;
        result.push({
          key: `${String(index).toLowerCase()}_${counter.value}`,
          value: stringify(item),
        });
      }
    });
    return result;
  }

  Object.entries(value as JsonObject).forEach(([key, item]) => {
    if (item !== null && typeof item === 'object') {
      result.push(...flatten(item, counter));
    } else {
      counter.value += 1;
      result.push({
        key: `${key.toLowerCase()}_${counter.value}`,
        value: stringify(item),
      });
    }
  });

  return result;
};

const stringify = (value: JsonValue): string => {
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  if (value === null) {
    return 'null';
  }
  return String(value);
};

const naturalCompare = (left: string, right: string): number => {
  return left.localeCompare(right, undefined, {
    numeric: true,
    sensitivity: 'base',
  });
};

export const makeDigest = (body: JsonObject): string => {
  const flattened = flatten(body, { value: 0 });
  const payload = flattened
    .sort((a, b) => naturalCompare(a.key, b.key))
    .map((item) => item.value)
    .join('');

  return createHash('sha256').update(payload).digest('hex');
};

const decodePrivateKey = (value: string): string | Buffer => {
  if (value.includes('BEGIN')) {
    return value;
  }
  return Buffer.from(value, 'base64');
};

export const makeSignatureHeaders = (
  body: JsonObject,
  privateKey: string,
): Record<string, string> => {
  const digest = makeDigest(body);
  const key = createPrivateKey(decodePrivateKey(privateKey));
  const signature = sign('sha256', Buffer.from(digest, 'utf-8'), {
    key,
    padding: constants.RSA_PKCS1_PSS_PADDING,
    saltLength: constants.RSA_PSS_SALTLEN_MAX_SIGN,
  }).toString('base64');

  return {
    'x-digest': digest,
    'x-signature': signature,
  };
};
