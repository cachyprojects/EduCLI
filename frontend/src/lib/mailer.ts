import nodemailer from "nodemailer";

// Konfiguracja transportera nodemailer
// Jeśli nie podano SMTP, używa konsoli i (opcjonalnie) tworzy testowe konto Ethereal
const createTransporter = async () => {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true", // true dla 465, false dla innych
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Generowanie testowego konta Ethereal w trybie dev (loguje link do skrzynki w konsoli)
    console.log("Brak SMTP_HOST. Tworzenie testowego konta Ethereal...");
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user, // generated ethereal user
        pass: testAccount.pass, // generated ethereal password
      },
    });
  }
};

let transporter: nodemailer.Transporter | null = null;

const getTransporter = async () => {
  if (!transporter) {
    transporter = await createTransporter();
  }
  return transporter;
}

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    const tp = await getTransporter();
    const info = await tp.sendMail({
      from: `"EduCLI Dziennik" <${process.env.SMTP_USER || "no-reply@educli.local"}>`,
      to,
      subject,
      html,
    });
    
    console.log("Wiadomość wysłana: %s", info.messageId);
    // Jeśli używamy Ethereal, logujemy link do wiadomości
    if (info.messageId && !process.env.SMTP_HOST) {
      console.log("Podgląd wiadomości: %s", nodemailer.getTestMessageUrl(info));
    }
    return true;
  } catch (error) {
    console.error("Błąd wysyłania e-maila:", error);
    return false;
  }
};

export const sendPasswordReset = async (email: string, resetLink: string) => {
  const subject = "Reset hasła - EduCLI";
  const html = `
    <div style="font-family: sans-serif; padding: 20px;">
      <h2>Reset hasła w EduCLI</h2>
      <p>Otrzymaliśmy prośbę o zresetowanie hasła dla Twojego konta.</p>
      <p>Kliknij w poniższy link, aby ustawić nowe hasło:</p>
      <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background: #a855f7; color: #fff; text-decoration: none; border-radius: 5px;">Resetuj Hasło</a>
      <p style="margin-top: 20px; font-size: 0.8em; color: #666;">Jeśli to nie Ty prosiłeś o reset, zignoruj tę wiadomość.</p>
    </div>
  `;
  return sendEmail(email, subject, html);
};

export const sendScheduleChange = async (email: string, date: string, type: string, comment: string) => {
  const subject = "Zmiana w planie lekcji - EduCLI";
  const typeMap: Record<string, string> = {
    "canceled": "Odwołane zajęcia",
    "substitution": "Zastępstwo",
    "room_change": "Zmiana sali"
  };
  const html = `
    <div style="font-family: sans-serif; padding: 20px;">
      <h2>Zmiana w planie lekcji</h2>
      <p>Informujemy o zmianie w planie na dzień: <b>${date}</b>.</p>
      <p>Typ zmiany: <b>${typeMap[type] || type}</b></p>
      ${comment ? `<p>Komentarz: <i>${comment}</i></p>` : ""}
      <p style="margin-top: 20px; font-size: 0.8em; color: #666;">Pozdrawiamy,<br/>Sekretariat EduCLI</p>
    </div>
  `;
  return sendEmail(email, subject, html);
};
