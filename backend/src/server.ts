import http from "node:http";
import { createApp } from "@/app";
import envConfig from "@/config/env";
import { connectDB } from "@/db/index";
import { runAdminBootstrap } from "@/modules/admin/helpers/admin-bootstrap.helper";

async function bootstrap(): Promise<void> {
  try {
    await connectDB();
    await runAdminBootstrap();

    const app = createApp();

    app.set("port", envConfig.PORT);

    // Using separate http module for creating server to have
    // advanced control over behavior of server
    const server = http.createServer(app);

    server.listen(envConfig.PORT, () => {
      console.log(`🚀 Server running on port ${envConfig.PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

bootstrap();
