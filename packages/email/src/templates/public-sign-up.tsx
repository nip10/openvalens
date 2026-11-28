/** @jsxImportSource react */
import { msg } from "@lingui/core/macro";
import { Link, Section, Text } from "react-email";
import {
  emailI18n,
  emailStyles,
  renderCodeBlock,
  renderLayout,
  type EmailRenderOptions,
} from "./layout";

/**
 * The Cloud sign-up email. From the web it carries the single-use link; from
 * the app (Apple Guideline 4: sign up without leaving the app) it leads with
 * a six-digit code to type in, and keeps the link as a fallback. The code is
 * a credential: body only, never the subject.
 */
export async function renderPublicSignUpEmail(
  input: { url: string; code?: string },
  options: EmailRenderOptions = {},
) {
  const i18n = emailI18n(options);
  const code = input.code;
  const intro = i18n._(msg`Confirm your email to create your OpenValens account.`);
  const action = i18n._(msg`Create my account`);
  const expiry = code
    ? i18n._(msg`The code and the link expire in 1 hour and work once.`)
    : i18n._(msg`The link expires in 1 hour and works once.`);
  const ignore = code
    ? i18n._(
        msg`If you didn’t ask to create an account, ignore this email. No account is created unless the code or the link is used.`,
      )
    : i18n._(
        msg`If you didn’t ask to create an account, ignore this email. No account is created unless the link is used.`,
      );
  const codeLabel = i18n._(msg`Your sign-up code`);
  const codeHint = i18n._(msg`Enter this code in the app. Or open the link instead:`);
  const subject = i18n._(msg`Create your OpenValens account`);
  const layout = await renderLayout(
    {
      title: subject,
      preheader: code ? i18n._(msg`Your sign-up code is ${code}.`) : intro,
      bodyHtml: (
        <Section>
          <Text style={emailStyles.paragraph}>{intro}</Text>
          {code ? renderCodeBlock(codeLabel, code) : null}
          {code ? <Text style={emailStyles.paragraph}>{codeHint}</Text> : null}
          <Text style={emailStyles.paragraph}>
            <Link href={input.url} style={emailStyles.link}>
              {action}
            </Link>
          </Text>
          <Text style={emailStyles.paragraph}>{expiry}</Text>
          <Text style={emailStyles.paragraph}>{ignore}</Text>
        </Section>
      ),
      bodyText: code
        ? `${intro}\n\n${codeLabel}: ${code}\n\n${codeHint}\n${action}: ${input.url}\n\n${expiry}\n\n${ignore}`
        : `${intro}\n\n${action}: ${input.url}\n\n${expiry}\n\n${ignore}`,
      hideFooter: true,
    },
    options,
  );
  return { subject, ...layout, templateName: "public-sign-up" as const };
}
