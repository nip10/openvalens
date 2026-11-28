/** @jsxImportSource react */
import { msg } from "@lingui/core/macro";
import { Link, Section, Text } from "react-email";
import { emailI18n, emailStyles, renderLayout, type EmailRenderOptions } from "./layout";

/**
 * Sign-up for an email that already has an account: no code and no link that
 * could create anything, just a pointer to sign in. `app` (the request came
 * from the mobile app) says where to do that in the app as well.
 */
export async function renderExistingPublicSignUpEmail(
  input: { loginUrl?: string | null; app?: boolean },
  options: EmailRenderOptions = {},
) {
  const i18n = emailI18n(options);
  const intro = i18n._(
    msg`Someone asked to create an OpenValens account with this email address, but it already has one.`,
  );
  const inApp = i18n._(
    msg`In the app, go back and choose Sign in with this email. We'll email you a sign-in code.`,
  );
  const signIn = (url: string) => i18n._(msg`To sign in, open ${url}.`);
  const ignore = i18n._(msg`If that wasn’t you, you can ignore this email.`);
  const subject = i18n._(msg`You already have an OpenValens account`);
  const bodyText = `${intro}${input.app ? `\n\n${inApp}` : ""}${input.loginUrl ? `${input.app ? "\n\n" : " "}${signIn(input.loginUrl)}` : ""}\n\n${ignore}`;
  const layout = await renderLayout(
    {
      title: subject,
      preheader: intro,
      bodyHtml: (
        <Section>
          <Text style={emailStyles.paragraph}>{intro}</Text>
          {input.app ? <Text style={emailStyles.paragraph}>{inApp}</Text> : null}
          {input.loginUrl ? (
            <Text style={emailStyles.paragraph}>
              <Link href={input.loginUrl} style={emailStyles.link}>
                {signIn(input.loginUrl)}
              </Link>
            </Text>
          ) : null}
          <Text style={emailStyles.paragraph}>{ignore}</Text>
        </Section>
      ),
      bodyText,
      hideFooter: true,
    },
    options,
  );
  return { subject, ...layout, templateName: "public-sign-up-existing" as const };
}
