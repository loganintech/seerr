import ButtonWithLoader from '@app/components/Common/ButtonWithLoader';
import defineMessages from '@app/utils/defineMessages';
import {
  clearOidcProviderSlug,
  getOidcErrorMessage,
  getOidcProviderSlug,
  initiateOidcLogin,
  processOidcCallback,
} from '@app/utils/oidc';
import type { PublicOidcProvider } from '@server/lib/settings';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

const messages = defineMessages('components.Login', {
  loginwithapp: 'Login with {appName}',
});

type OidcLoginButtonProps = {
  provider: PublicOidcProvider;
  onError?: (message: string) => void;
};

export default function OidcLoginButton({
  provider,
  onError,
}: OidcLoginButtonProps) {
  const intl = useIntl();
  const router = useRouter();
  const { query } = router;

  const [loading, setLoading] = useState(false);

  const redirectToLogin = useCallback(async () => {
    setLoading(true);
    try {
      await initiateOidcLogin(
        provider.slug,
        new URL(window.location.pathname, window.location.origin).toString()
      );
    } catch (e) {
      setLoading(false);
      const errorCode = (e as { response?: { data?: { error?: string } } })
        ?.response?.data?.error;
      onError?.(getOidcErrorMessage(errorCode, provider.name, intl));
    }
  }, [provider, intl, onError]);

  const handleCallback = useCallback(async () => {
    setLoading(true);
    const result = await processOidcCallback(provider.slug);
    if (result.type === 'success') {
      router.push('/');
    } else {
      router.replace('/login');
      setLoading(false);
      onError?.(getOidcErrorMessage(result.errorCode, provider.name, intl));
    }
  }, [provider, intl, onError, router]);

  useEffect(
    () => {
      if (!router.isReady || loading) return;

      // OIDC provider has redirected back with an authorization code or error
      const isCallback = query.code != null || query.error != null;

      if (isCallback && getOidcProviderSlug() === provider.slug) {
        clearOidcProviderSlug();
        handleCallback();
      }
      // Support direct redirect via ?provider=slug query param
      else if (!isCallback && query.provider === provider.slug) {
        redirectToLogin();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router.isReady]
  );

  return (
    <div className="shimmer min-w-0 flex-grow">
      <ButtonWithLoader
        loading={loading}
        onClick={() => redirectToLogin()}
        className="w-full"
      >
        <span className="min-w-0 truncate">
          <FormattedMessage
            {...messages.loginwithapp}
            values={{ appName: provider.name }}
          />
        </span>
      </ButtonWithLoader>
    </div>
  );
}
