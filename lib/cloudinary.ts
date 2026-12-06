import { v2 as cloudinary } from 'cloudinary';

interface CloudinaryCredentials {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

function parseCloudinaryEnv(): CloudinaryCredentials {
  const explicitCloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const explicitKey = process.env.CLOUDINARY_API_KEY?.trim();
  const explicitSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (explicitCloud && explicitKey && explicitSecret) {
    return {
      cloudName: explicitCloud,
      apiKey: explicitKey,
      apiSecret: explicitSecret,
    };
  }

  const rawUrl = process.env.CLOUDINARY_URL?.trim();
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'cloudinary:' && parsed.hostname && parsed.username && parsed.password) {
        return {
          cloudName: decodeURIComponent(parsed.hostname),
          apiKey: decodeURIComponent(parsed.username),
          apiSecret: decodeURIComponent(parsed.password),
        };
      }
    } catch {
      // Fallback below
    }
  }

  throw new Error(
    'Cloudinary configuration is missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET (or CLOUDINARY_URL).'
  );
}

export function getCloudinaryCredentials(): CloudinaryCredentials {
  const creds = parseCloudinaryEnv();
  cloudinary.config({
    cloud_name: creds.cloudName,
    api_key: creds.apiKey,
    api_secret: creds.apiSecret,
    secure: true,
  });
  return creds;
}

export function createSignedUploadParams(options?: {
  folder?: string;
  resourceType?: 'image' | 'video' | 'auto';
}) {
  const creds = getCloudinaryCredentials();
  const timestamp = Math.round(Date.now() / 1000);
  const folder = options?.folder?.trim() || 'infinity-studio';
  const resourceType = options?.resourceType || 'auto';

  const paramsToSign: Record<string, string | number> = {
    folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, creds.apiSecret);

  return {
    signature,
    timestamp,
    cloudName: creds.cloudName,
    apiKey: creds.apiKey,
    folder,
    resourceType,
  };
}
