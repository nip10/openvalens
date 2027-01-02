/** @jsxImportSource react */
// TODO(#15): migrate to React Email if/when the react-email dep family is
// adopted. Plain functions keep the `{ subject, html, text }` contract stable.
import { msg, plural } from "@lingui/core/macro";

import {
  emailI18n,
  renderCodeBlock,
  renderLayout,
  renderParagraphs,
  type EmailRenderOptions,
} from "./layout";

const APP_NAME = "OpenValens";

export type MagicLinkEmailInput = {
  url: string;
  /**
   * The app asked for a code too (Apple Guideline 4: sign in without the
   * browser): shown big above the button. A credential, so it never goes in
   * the subject.
   */
  code?: string;
  correlationId?: string;
  expiresInMinutes?: number;
};

export type RenderedMagicLinkEmail = {
  subject: string;
  html: string;
  text: string;
};

/** The subject in `options.locale` (English by default). */
export function magicLinkEmailSubject(options: EmailRenderOptions = {}): string {
  const appName = APP_NAME;
  return emailI18n(options)._(msg`Sign in to ${appName}`);
}

/** Text in the recipient's language (#231); `options.locale` defaults to English. */
export async function renderMagicLinkEmail(
  input: MagicLinkEmailInput,
  options: EmailRenderOptions = {},
): Promise<RenderedMagicLinkEmail> {
  const i18n = emailI18n(options);
  const appName = APP_NAME;
  const minutes = input.expiresInMinutes;
  const code = input.code;
  const expiresLine = code
    ? minutes
      ? i18n._(
          msg`${plural(minutes, {
            one: "For your security, the code and the link expire in # minute.",
            other: "For your security, the code and the link expire in # minutes.",
          })}`,
        )
      : i18n._(msg`For your security, the code and the link expire soon.`)
    : minutes
      ? i18n._(
          msg`${plural(minutes, {
            one: "For your security, this link expires in # minute.",
            other: "For your security, this link expires in # minutes.",
          })}`,
        )
      : i18n._(msg`For your security, this link expires soon.`);

  const subject = magicLinkEmailSubject(options);
  const intro = i18n._(msg`You requested a secure sign-in link for ${appName}.`);
  const ignore = i18n._(msg`If you did not request this email, you can safely ignore it.`);
  const codeLabel = i18n._(msg`Your sign-in code`);
  const codeHint = i18n._(
    msg`Enter this code in the app or on the sign-in page, or use the button below.`,
  );
  const bodyLines = code
    ? [intro, `${codeLabel}: ${code}`, codeHint, expiresLine, ignore]
    : [intro, i18n._(msg`Use the button below to continue.`), expiresLine, ignore];
  const url = input.url;

  // The URL is server-built, so only HTML-escaping is applied — the query
  // string (which carries the token) is never re-encoded.
  const layout = await renderLayout(
    {
      title: i18n._(msg`Secure sign-in link`),
      preheader: code
        ? i18n._(msg`Your sign-in code is ${code}.`)
        : i18n._(msg`Use this link to securely sign in to ${appName}.`),
      bodyHtml: code ? (
        <>
          {renderParagraphs([intro])}
          {renderCodeBlock(codeLabel, code)}
          {renderParagraphs([codeHint, expiresLine, ignore])}
        </>
      ) : (
        renderParagraphs(bodyLines)
      ),
      bodyText: [
        ...bodyLines,
        i18n._(msg`If the button does not work, paste this link into your browser: ${url}`),
      ].join("\n\n"),
      ctaLabel: i18n._(msg`Sign in`),
      ctaUrl: url,
      footerText: i18n._(msg`This is an automated security message from ${appName}.`),
    },
    options,
  );

  return { subject, html: layout.html, text: layout.text };
}
