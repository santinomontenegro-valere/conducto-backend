import { HelmetOptions } from 'helmet';

export function getHelmetOptions(isDev: boolean): Readonly<HelmetOptions> {
  const devContentSecurityPolicy = {
    directives: {
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
      imgSrc: ["'self'", 'data:', 'https://cdn.jsdelivr.net'],
    },
  };
  return {
    contentSecurityPolicy: isDev ? devContentSecurityPolicy : undefined,
  };
}
