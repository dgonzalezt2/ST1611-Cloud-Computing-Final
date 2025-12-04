import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import bookRoutes from "./routes/bookRoutes.js";

dotenv.config();

const app = express();

// Configurar cliente SQS
const sqsClient = new SQSClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.AWS_SESSION_TOKEN
  },
});

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "Ok", service: "books-api" });
});

// Endpoint para registrar usuario
app.post("/api/user", async (req, res) => {
  const { username, email, password } = req.body ?? {};

  const errors = [];

  if (!username || typeof username !== "string" || !username.trim()) {
    errors.push({ field: "username", message: "El nombre de usuario es requerido" });
  }

  if (!email || typeof email !== "string" || !email.trim()) {
    errors.push({ field: "email", message: "El correo es requerido" });
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push({ field: "email", message: "El correo no tiene un formato válido" });
    }
  }

  if (!password || typeof password !== "string" || !password.trim()) {
    errors.push({ field: "password", message: "La contraseña es requerida" });
  }

  if (errors.length) {
    console.log("Validación de registro fallida:", errors);
    return res.status(400).json({ message: "Datos inválidos", errors });
  }

  try {
    // Enviar email a la cola SQS
    const params = {
      QueueUrl: process.env.SQS_QUEUE_URL,
      MessageBody: JSON.stringify({ email, username }),
    };

    await sqsClient.send(new SendMessageCommand(params));

    console.log("Registro de usuario recibido:", { username, email });
    console.log("Mensaje enviado a SQS para procesar email");

    return res.status(201).json({ message: "Usuario registrado correctamente", user: { username, email } });
  } catch (error) {
    console.error("Error al enviar mensaje a SQS:", error);
    return res.status(500).json({ message: "Error al procesar el registro" });
  }
});

app.use("/api/books", bookRoutes);

app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
