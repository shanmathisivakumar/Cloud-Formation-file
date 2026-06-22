import { Injectable } from "@nestjs/common";
import { MailerService } from "./Mailer.service";
import { CommonService } from "./Common.service";

@Injectable()
export class EmailService {
  constructor(
    private readonly _MailerService: MailerService,
    private readonly _CommonService: CommonService
  ) {}

  async ForgotPassword(
    EmailId: string,
    ResetOTP: number,
    EncryptedUserId: string
  ) {
    const Res = await this._MailerService.SendMail({
      to: EmailId,
      subject: "Forgot password request",
      template: "ForgotPassword",
      html: true,
      attachments: [
        {
          filename: "logo.png",
          content: this._CommonService.GetBase64(`dist/Assets/Logo.png`),
          cid: "logo",
          encoding: "base64",
        },
      ],
      context: {
        logo: "cid:logo",
        domain_name:
          process.env.DOMAIN_NAME + "ResetPassword/" + EncryptedUserId,
        otp: ResetOTP,
      },
    });
    return Res;
  }

  // Add this method to your EmailService class

  async SendCustomerWelcomeEmail(
    EmailId: string,
    CustomerName: string,
    Password: string,
    WorkspaceName: string
  ) {
    const Res = await this._MailerService.SendMail({
      to: EmailId,
      subject: "Welcome to Sharyx - Your Account Details",
      template: "CustomerWelcome",
      html: true,
      attachments: [
        {
          filename: "logo.png",
          content: this._CommonService.GetBase64(
            `src/Assets/MailTemplate/Logo.jpg`
          ),
          cid: "logo",
          encoding: "base64",
        },
      ],
      context: {
        logo: "cid:logo",
        customer_name: CustomerName,
        email: EmailId,
        password: Password,
        workspace_name: WorkspaceName,
        login_url: process.env.DOMAIN_NAME,
        domain_name: process.env.DOMAIN_NAME,
      },
    });
    return Res;
  }




  async SendNoFileFoundEmail(
  CustomerName: string,
  WorkspaceName: string,
  DateString: string
) {
  
  const Res = await this._MailerService.SendMail({
    to: process.env.ADMIN_EMAIL, // Admin email from .env
    subject: `⚠️ No File Found for ${CustomerName} (${DateString})`,
    template: "NoFileFound", // new template name
    html: true,
    attachments: [
      {
        filename: "logo.png",
        content: this._CommonService.GetBase64(
          `src/Assets/MailTemplate/Logo.jpg`
        ),
        cid: "logo",
        encoding: "base64",
      },
    ],
    context: {
      logo: "cid:logo",
      customer_name: CustomerName,
      Workspace_Name: WorkspaceName,
      missing_date: DateString,
      domain_name: process.env.DOMAIN_NAME,
    },
  });

  return Res;
}
}



