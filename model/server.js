import express from "express";
import cors from "cors";
import forecastRoutes from "./src/routes/forecastRoutes.js";
import { loadForecastModel } from "./src/services/forecastService.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", forecastRoutes);

const PORT = process.env.PORT || 3000;
loadForecastModel()
  .then(() => {
    app.listen(PORT, () =>
      console.log(`Server berjalan di http://localhost:${PORT}`),
    );
  })
  .catch((err) => {
    console.error("Gagal memuat model ONNX:", err);
    process.exit(1);
  });
