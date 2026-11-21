import Hls, {
  Loader,
  LoaderCallbacks,
  LoaderConfiguration,
  LoaderContext,
} from 'hls.js';
import { SignedParams } from '../types/watch.types';

export function createCustomHlsLoader(
  mediaAssetId: string,
  signedParams: SignedParams,
  useProxy: boolean = true
) {
  const cdnDomain = 'd31hqr84vlcjuz.cloudfront.net';

  return class CustomHlsLoader extends (Hls.DefaultConfig.loader as unknown as new (
    config: any
  ) => Loader<LoaderContext>) {
    constructor(config: any) {
      super(config);
    }

    load(
      context: LoaderContext,
      config: LoaderConfiguration,
      callbacks: LoaderCallbacks<LoaderContext>
    ) {
      let targetUrl = context.url;

      // 1. Ensure CloudFront signed query parameters are attached
      const hasSignature =
        targetUrl.includes('Policy=') ||
        targetUrl.includes('Signature=') ||
        targetUrl.includes('Key-Pair-Id=');

      if (!hasSignature && signedParams.policy) {
        const sep = targetUrl.includes('?') ? '&' : '?';
        const query = new URLSearchParams({
          Policy: signedParams.policy,
          Signature: signedParams.signature,
          'Key-Pair-Id': signedParams.keyPairId,
        }).toString();
        targetUrl = `${targetUrl}${sep}${query}`;
      }

      // 2. Route selection: proxy vs direct CloudFront
      if (useProxy) {
        if (targetUrl.includes(cdnDomain)) {
          targetUrl = targetUrl.replace(`https://${cdnDomain}/`, '/api/stream/');
        }
      } else {
        if (targetUrl.includes('/api/stream/')) {
          targetUrl = targetUrl.replace('/api/stream/', `https://${cdnDomain}/`);
        }
      }

      context.url = targetUrl;
      super.load(context, config, callbacks);
    }
  };
}
