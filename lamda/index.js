import dotenv from "dotenv";
dotenv.config();

import Brevo from "@getbrevo/brevo";

export const handler = async (event) => {
    try {
        console.log("EVENT RECEIVED:", event);

        // --- Manejo seguro del body ---
        let body = event.Records[0].body;

        if (!body) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: "No se envió body en el evento" }),
            };
        }

        // Si viene como string (API Gateway) lo parseamos
        if (typeof body === "string") {
            body = JSON.parse(body);
        }

        const { username, email } = body;

        if (!username || !email) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: "Falta username o email" }),
            };
        }

        // --- Inicializar Brevo ---
        const apiInstance = new Brevo.TransactionalEmailsApi();
        apiInstance.setApiKey(
            Brevo.TransactionalEmailsApiApiKeys.apiKey,
            process.env.BREVO_API_KEY
        );

        const html = `
            <!DOCTYPE html>
            <html>
            <body style="font-family: Arial;">
                <h1>¡Hola ${username}!</h1>
                <p>Bienvenido al sistema, tu cuenta ha sido creada con éxito.</p>
                <br>
                <p>Saludos,<br><b>Equipo del sistema</b></p>
            </body>
            </html>
        `;

        const sendSmtpEmail = {
            sender: {
                email: process.env.FROM_EMAIL,
                name: process.env.FROM_NAME || "Sistema",
            },
            to: [{ email, name: username }],
            subject: "Bienvenido al sistema",
            htmlContent: html,
        };

        // --- Enviar email ---
        await apiInstance.sendTransacEmail(sendSmtpEmail);

        return {
            statusCode: 200,
            body: JSON.stringify({ message: "Correo enviado correctamente" }),
        };

    } catch (error) {
        console.error("ERROR BREVO:", error);

        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message }),
        };
    }
};
